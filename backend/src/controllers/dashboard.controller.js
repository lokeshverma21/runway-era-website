import { asyncHandler } from "../utils/AsyncHandler.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";

// Read-only match for paid, non-cancelled orders (supports legacy boolean payment records without modifying Stripe)
const PAID_ORDER_MATCH = {
  status: { $ne: "Cancelled" },
  $or: [{ "payment.status": true }, { payment: true }],
};

const dashboard = asyncHandler(async (req, res) => {
  // 1. Basic stats
  const [totalOrders, totalUsers, totalProducts, totalRevenueAgg] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments(),
    Product.countDocuments(),
    Order.aggregate([
      { $match: PAID_ORDER_MATCH },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  const totalRevenue = totalRevenueAgg[0]?.total || 0;

  // 2. Sales & real order counts by year + month (paid, non-cancelled orders only)
  const salesDataAgg = await Order.aggregate([
    { $match: PAID_ORDER_MATCH },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        total: { $sum: "$amount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const salesData = salesDataAgg.map((d) => ({
    year: d._id.year,
    month: new Date(d._id.year, d._id.month - 1).toLocaleString("en-US", { month: "short" }),
    total: Number(d.total.toFixed(2)),
    orders: d.orders,
  }));

  // 3. Category-wise sales (exclude cancelled orders)
  const categoryDataAgg = await Order.aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    {
      $group: {
        _id: "$product.category",
        sales: { $sum: "$items.quantity" },
      },
    },
    { $sort: { sales: -1 } },
  ]);

  const categoryData = categoryDataAgg.map((d) => ({
    category: d._id,
    sales: d.sales,
  }));

  // 4. Top Products by quantity sold with accurate item-level revenue (no random trend)
  const topProductsAgg = await Order.aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: "$items.productId",
        name: { $first: { $ifNull: ["$items.name", "$product.name"] } },
        category: { $first: { $ifNull: ["$product.category", "Uncategorized"] } },
        totalSales: { $sum: "$items.quantity" },
        totalRevenue: {
          $sum: {
            $multiply: [
              "$items.quantity",
              { $ifNull: ["$items.price", { $ifNull: ["$product.price", 0] }] },
            ],
          },
        },
      },
    },
    { $sort: { totalSales: -1 } },
    { $limit: 7 },
  ]);

  const topProducts = topProductsAgg.map((p) => ({
    name: p.name || "Deleted Product",
    category: p.category,
    sales: p.totalSales,
    revenue: `$${Number(p.totalRevenue || 0).toFixed(2)}`,
  }));

  // 5. Recent Orders (latest 5)
  const recentOrdersAgg = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("userId", "name email")
    .populate("items.productId", "name category price")
    .lean();

  const recentOrders = recentOrdersAgg.map((order) => {
    const isPaid = order.payment === true || order.payment?.status === true;
    return {
      id: `#ODR-${order._id.toString().slice(-6).toUpperCase()}`,
      customer: order.userId?.name || "Guest User",
      email: order.userId?.email || "N/A",
      products: order.items.map((i) => {
        const unitPrice = i.price ?? i.productId?.price;
        return {
          name: i.name || i.productId?.name || "Unknown Product",
          category: i.productId?.category || "N/A",
          quantity: i.quantity,
          price: unitPrice != null ? `$${unitPrice}` : "$0",
        };
      }),
      totalItems: order.items.reduce((acc, i) => acc + (i.quantity || 0), 0),
      amount: `$${order.amount}`,
      date: new Date(order.createdAt).toLocaleDateString("en-IN"),
      paymentStatus: isPaid ? "Paid" : "Pending",
      status: order.status || "Order Placed",
    };
  });

  res.status(200).json({
    success: true,
    stats: {
      totalOrders,
      totalUsers,
      totalProducts,
      totalRevenue: Number(totalRevenue.toFixed(2)),
    },
    salesData,
    categoryData,
    topProducts,
    recentOrders,
  });
});

export { dashboard };
