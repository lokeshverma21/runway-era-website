import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import {Product} from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";
import { DELIVERY_CHARGES } from "../constants.js";
import mongoose from "mongoose";
import Stripe from "stripe";

//global variables
// const currency = 'usd'
// const delivery_charges = 10

//gateway initialize
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)


const VALID_ORDER_STATUSES = ["Order Placed", "Shipped", "Delivered", "Cancelled"];
const REQUIRED_ADDRESS_FIELDS = [
    "firstName",
    "lastName",
    "email",
    "street",
    "city",
    "state",
    "zipcode",
    "country",
    "phone",
];

const placeOrder = asyncHandler(async (req, res) => {
    const userId = req.user?.id || req.body?.userId;
    const { items, address } = req.body || {};

    if (!userId || !Array.isArray(items) || items.length === 0 || !address || typeof address !== "object") {
        throw new ApiError(400, "Valid items and delivery address are required!");
    }

    for (const field of REQUIRED_ADDRESS_FIELDS) {
        if (address[field] === undefined || address[field] === null || String(address[field]).trim() === "") {
            throw new ApiError(400, `Address field '${field}' is required!`);
        }
    }

    // Validate submitted items and collect product IDs
    const normalizedItems = items.map((item) => {
        const rawProductId = typeof item?.productId === "object" && item?.productId !== null
            ? item.productId._id
            : item?.productId;
        const size = typeof item?.size === "string" ? item.size.trim() : "";
        const quantity = Number(item?.quantity);

        if (!rawProductId || !mongoose.Types.ObjectId.isValid(rawProductId)) {
            throw new ApiError(400, "Invalid product ID in order items!");
        }
        if (!size) {
            throw new ApiError(400, "Each order item must specify a valid size!");
        }
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new ApiError(400, "Each order item must have a positive integer quantity!");
        }

        return { productId: String(rawProductId), size, quantity };
    });

    const uniqueProductIds = [...new Set(normalizedItems.map((item) => item.productId))];
    const products = await Product.find({ _id: { $in: uniqueProductIds } });
    const productMap = new Map(products.map((product) => [product._id.toString(), product]));

    let subtotal = 0;
    const orderItems = normalizedItems.map(({ productId, size, quantity }) => {
        const product = productMap.get(productId);
        if (!product) {
            throw new ApiError(404, "One or more products in your order are no longer available!");
        }

        if (Array.isArray(product.sizes) && product.sizes.length > 0 && !product.sizes.includes(size)) {
            throw new ApiError(400, `Selected size '${size}' is not available for '${product.name}'!`);
        }

        if (typeof product.price !== "number" || !Number.isFinite(product.price) || product.price < 0) {
            throw new ApiError(400, `Product '${product.name}' has an invalid price!`);
        }

        subtotal += product.price * quantity;

        return {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: Array.isArray(product.image) && product.image.length > 0 ? product.image[0] : "",
            size,
            quantity,
        };
    });

    const serverAmount = subtotal + DELIVERY_CHARGES;

    const sanitizedAddress = REQUIRED_ADDRESS_FIELDS.reduce((acc, field) => {
        acc[field] = String(address[field]).trim();
        return acc;
    }, {});

    const newOrder = new Order({
        userId,
        items: orderItems,
        amount: serverAmount,
        address: sanitizedAddress,
        paymentMethod: "COD",
        payment: {
            status: false,
            transactionId: null
        }
    });

    const order = await newOrder.save();

    await Cart.findOneAndUpdate({ userId }, { $set: { items: [] } });

    return res.status(201).json(
        new ApiResponse(201, order, "Order Placed Successfully!!")
    );
});


const placeOrderStripe = asyncHandler(async (req, res) => {
    const { userId, items, amount, address } = req.body;
    const { origin } = req.headers;

    const currency = "usd"; 
    const delivery_charges = 10;

    const orderData = new Order({
        userId,
        items,
        amount,
        address,
        paymentMethod: "Stripe",
        payment: {
            status: false,
            transactionId: null,
        },
    });

    const order = await orderData.save();

    const line_items = items.map((item) => ({
        price_data: {
            currency: currency,
            product_data: {
                name: item.productId.name,
            },
            unit_amount: item.productId.price * 100, // Convert to cents
        },
        quantity: item.quantity,
    }));

    // Add delivery charges
    line_items.push({
        price_data: {
            currency: currency,
            product_data: {
                name: "Delivery Charges",
            },
            unit_amount: delivery_charges * 100,
        },
        quantity: 1,
    });

    // console.log(line_items)

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        success_url: `${origin}/verify?success=true&orderId=${order._id}`,
        cancel_url: `${origin}/verify?success=false&orderId=${order._id}`,
        line_items,
        mode: "payment",
        customer_email: address?.email || "", // Ensure email is included if available
    });

    // console.log(session)

    return res.status(200).json(
        new ApiResponse(200, { session_url: session.url }, "Redirecting to Stripe...")
    );
});



const verifyStripe = asyncHandler( async(req,res) => {
    const {orderId, success, userId} = req.body

    if (success === "true") {
        await Order.findByIdAndUpdate(orderId, {payment: true})
        await Cart.findOneAndUpdate({ userId }, { $set: { items: [] } });

        return res.status(200).json(
            new ApiResponse(200, null, "Payment successfull!!")
        )
    }else{
        await Order.findByIdAndDelete(orderId)
        
        return res.status(503).json(
            new ApiResponse(503, null, "Payment failed!")
        )
    }
})



const placeOrderRazorpay = asyncHandler(async (req, res) => {
    return res.status(501).json(
        new ApiResponse(501, null, "Razorpay payments are not implemented.")
    );
});


const allOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({})
        .sort({ createdAt: -1 })
        .populate("items.productId", "name price image category subCategory");

    return res.status(200).json(
        new ApiResponse(200, orders, "All orders fetched successfully!!")
    );
});


const userOrder = asyncHandler(async (req, res) => {
    const userId = req.user?.id || req.body?.userId;

    if (!userId) {
        throw new ApiError(401, "User is required to view orders!");
    }

    const orders = await Order.find({ userId })
        .sort({ createdAt: -1 })
        .populate("items.productId", "name price image category subCategory");

    return res.status(200).json(
        new ApiResponse(200, orders, "All orders fetched successfully!!")
    );
});


const updateStatus = asyncHandler(async (req, res) => {
    const { orderId, status } = req.body || {};

    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
        throw new ApiError(400, "A valid orderId is required!");
    }

    if (!status || !VALID_ORDER_STATUSES.includes(status)) {
        throw new ApiError(400, `Invalid status. Allowed values: ${VALID_ORDER_STATUSES.join(", ")}`);
    }

    const updatedStatus = await Order.findByIdAndUpdate(
        orderId,
        { status },
        { new: true, runValidators: true }
    );

    if (!updatedStatus) {
        throw new ApiError(404, "Order not found!");
    }

    return res.status(200).json(
        new ApiResponse(200, updatedStatus, "Status updated successfully!!")
    );
});


export {
    placeOrder,
    placeOrderStripe,
    placeOrderRazorpay,
    allOrders,
    userOrder,
    updateStatus,
    verifyStripe
}