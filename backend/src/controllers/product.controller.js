import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { Product } from "../models/product.model.js";


const addProduct = asyncHandler(async (req, res) => {
    const { name, description, price, category, subCategory, sizes, bestseller } = req.body || {};
    const image1 = req.files?.image1?.[0];
    const image2 = req.files?.image2?.[0];
    const image3 = req.files?.image3?.[0];
    const image4 = req.files?.image4?.[0];

    if (!name?.trim() || !description?.trim() || price === undefined || price === "" || !category?.trim() || !subCategory?.trim() || !sizes) {
        throw new ApiError(400, "All fields are required!");
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        throw new ApiError(400, "Price must be a valid positive number!");
    }

    let parsedSizes;
    try {
        parsedSizes = Array.isArray(sizes) ? sizes : JSON.parse(sizes);
    } catch {
        throw new ApiError(400, "Invalid sizes format. Expected a JSON array of size strings!");
    }

    if (!Array.isArray(parsedSizes) || parsedSizes.length === 0 || parsedSizes.some((s) => typeof s !== "string" || !s.trim())) {
        throw new ApiError(400, "Please provide at least one valid product size!");
    }

    const images = [image1, image2, image3, image4].filter((item) => item !== undefined);

    if (images.length === 0) {
        throw new ApiError(400, "At least one product image is required!");
    }

    const uploadResults = await Promise.all(
        images.map((item) => uploadOnCloudinary(item.path))
    );

    if (uploadResults.some((result) => !result || !result.secure_url)) {
        throw new ApiError(502, "Error while uploading one or more images!");
    }

    const imagesUrl = uploadResults.map((result) => result.secure_url);

    const productData = {
        name: name.trim(),
        description: description.trim(),
        price: numericPrice,
        category: category.trim(),
        subCategory: subCategory.trim(),
        bestseller: bestseller === "true" || bestseller === true,
        sizes: parsedSizes.map((s) => s.trim()),
        image: imagesUrl,
    };

    const product = new Product(productData);
    const addedProduct = await product.save();

    if (!addedProduct) {
        throw new ApiError(500, "Error while adding product!");
    }

    return res.status(201).json(
        new ApiResponse(201, addedProduct, "Product added successfully!!")
    );
});


const listProduct = asyncHandler(async (req, res) => {
    const products = await Product.find({});

    return res.status(200).json(
        new ApiResponse(200, products, "All products fetched successfully!!")
    );
});


const removeProduct = asyncHandler(async (req, res) => {
    const { id } = req.body || {};

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "A valid product ID is required!");
    }

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
        throw new ApiError(404, "Product not found!");
    }

    return res.status(200).json(
        new ApiResponse(200, null, "Product deleted successfully!!")
    );
});


const singleProduct = asyncHandler(async (req, res) => {
    const { productId } = req.body || {};

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(400, "A valid productId is required to get product details!");
    }

    const product = await Product.findById(productId);

    if (!product) {
        throw new ApiError(404, "Requested product with ID was not found!");
    }

    return res.status(200).json(
        new ApiResponse(200, product, "Product details fetched successfully!!")
    );
});


export {
    addProduct,
    listProduct,
    removeProduct,
    singleProduct
};