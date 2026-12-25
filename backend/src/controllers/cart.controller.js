import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { Product } from "../models/product.model.js";
import mongoose from "mongoose";
import { Cart } from "../models/cart.model.js";

const formatPopulatedCart = async (cart) => {
    await cart.populate("items.productId");
    // Filter out orphaned items whose referenced product was deleted
    const validItems = cart.items.filter((item) => item.productId != null);
    if (validItems.length !== cart.items.length) {
        cart.items = validItems.map((item) => ({
            productId: item.productId._id,
            size: item.size,
            quantity: item.quantity,
        }));
        await cart.save();
        await cart.populate("items.productId");
    }
    return cart;
};

const addToCart = asyncHandler(async (req, res) => {
    const userId = req.user?.id || req.body?.userId;
    const { itemId, size } = req.body || {};

    if (!userId || !itemId || !size || typeof size !== "string" || !size.trim()) {
        throw new ApiError(400, "Valid itemId and size are required!");
    }

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
        throw new ApiError(400, "Invalid product ID!");
    }

    const trimmedSize = size.trim();
    const product = await Product.findById(itemId);
    if (!product) {
        throw new ApiError(404, "Product not found!");
    }

    if (Array.isArray(product.sizes) && product.sizes.length > 0 && !product.sizes.includes(trimmedSize)) {
        throw new ApiError(400, `Size '${trimmedSize}' is not available for this product!`);
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
        cart = new Cart({ userId, items: [] });
    }

    const existingItem = cart.items.find(
        (item) => item.productId.toString() === itemId && item.size === trimmedSize
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.items.push({ productId: itemId, size: trimmedSize, quantity: 1 });
    }

    await cart.save();
    await formatPopulatedCart(cart);

    res.status(200).json(new ApiResponse(200, cart, "Item added to cart!"));
});


const updateCart = asyncHandler(async (req, res) => {
    const userId = req.user?.id || req.body?.userId;
    const { itemId, size, quantity } = req.body || {};

    if (!userId || !itemId || !size || typeof size !== "string" || !size.trim() || quantity == null) {
        throw new ApiError(400, "All fields (itemId, size, quantity) are required!");
    }

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
        throw new ApiError(400, "Invalid product ID!");
    }

    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
        throw new ApiError(400, "Quantity must be a non-negative integer!");
    }

    const trimmedSize = size.trim();
    const cart = await Cart.findOne({ userId });
    if (!cart) {
        throw new ApiError(404, "Cart not found!");
    }

    const itemIndex = cart.items.findIndex(
        (item) => item.productId.toString() === itemId && item.size === trimmedSize
    );

    if (itemIndex === -1) {
        throw new ApiError(404, "Item not found in cart!");
    }

    if (parsedQuantity > 0) {
        cart.items[itemIndex].quantity = parsedQuantity;
    } else {
        cart.items.splice(itemIndex, 1);
    }

    await cart.save();
    await formatPopulatedCart(cart);

    return res.status(200).json(new ApiResponse(200, cart, "Cart updated successfully!"));
});


const getUserCart = asyncHandler(async (req, res) => {
    const userId = req.user?.id || req.body?.userId;

    if (!userId) {
        throw new ApiError(400, "User ID is required!");
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
        return res.status(200).json(
            new ApiResponse(200, { userId, items: [] }, "Cart fetched successfully!")
        );
    }

    await formatPopulatedCart(cart);

    return res.status(200).json(new ApiResponse(200, cart, "Cart fetched successfully!"));
});


const removeFromCart = asyncHandler(async (req, res) => {
    const userId = req.user?.id || req.body?.userId;
    const { itemId, size } = req.body || {};

    if (!userId || !itemId || !size || typeof size !== "string" || !size.trim()) {
        throw new ApiError(400, "Item ID and Size are required!");
    }

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
        throw new ApiError(400, "Invalid product ID!");
    }

    const trimmedSize = size.trim();
    const cart = await Cart.findOne({ userId });

    if (!cart) {
        return res.status(200).json(
            new ApiResponse(200, { userId, items: [] }, "Cart is already empty!")
        );
    }

    const itemIndex = cart.items.findIndex(
        (item) => item.productId.toString() === itemId && item.size === trimmedSize
    );

    if (itemIndex === -1) {
        throw new ApiError(404, "Item not found in cart!");
    }

    cart.items.splice(itemIndex, 1);

    await cart.save();
    await formatPopulatedCart(cart);

    return res.status(200).json(new ApiResponse(200, cart, "Item removed from cart!"));
});


export {
    addToCart,
    updateCart,
    getUserCart,
    removeFromCart
};