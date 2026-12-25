import { memo, useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { backendUrl, currency } from "../App";
import StatusBadge from "./ui/StatusBadge";
import Loader from "./Loader";

const CATEGORY_COLORS = ["#141414", "#8c6f4e", "#787872", "#b5b2a8", "#dedcd4"];

const SalesChartCard = memo(function SalesChartCard({ salesData, metric, onMetricChange }) {
  return (
    <div className="rounded-[2px] border border-border bg-background p-5 sm:p-6 lg:col-span-2">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">Sales Overview</h2>
          <p className="text-xs text-foreground-subtle">
            {metric === "sales" ? "Paid revenue by month" : "Paid orders by month"}
          </p>
        </div>

        <div className="inline-flex rounded-[2px] border border-border bg-surface-muted p-0.5">
          {[
            { key: "sales", label: "Revenue" },
            { key: "orders", label: "Orders" },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => onMetricChange(opt.key)}
              className={`rounded-[2px] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                metric === opt.key
                  ? "bg-background text-foreground shadow-sm"
                  : "text-foreground-muted hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {salesData.length === 0 ? (
        <div className="flex h-[280px] items-center justify-center rounded-[2px] border border-dashed border-border bg-surface text-sm text-foreground-subtle">
          No paid order history yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={salesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5df" vertical={false} />
            <XAxis dataKey="month" stroke="#787872" fontSize={11} tickLine={false} />
            <YAxis stroke="#787872" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e5e5df",
                borderRadius: "2px",
                fontSize: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey={metric}
              stroke={metric === "sales" ? "#141414" : "#8c6f4e"}
              strokeWidth={2}
              dot={{ fill: metric === "sales" ? "#141414" : "#8c6f4e", r: 3.5 }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
});

const CategoryChartCard = memo(function CategoryChartCard({ categoryData }) {
  return (
    <div className="rounded-[2px] border border-border bg-background p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold text-foreground">Sales by Category</h2>
      <p className="mb-4 text-xs text-foreground-subtle">Units sold (excluding cancelled)</p>

      {categoryData.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center rounded-[2px] border border-dashed border-border bg-surface text-sm text-foreground-subtle">
          No category sales yet.
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                isAnimationActive={false}
              >
                {categoryData.map((entry, idx) => (
                  <Cell key={entry.name || idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e5df",
                  borderRadius: "2px",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="mt-4 space-y-2 border-t border-border pt-4">
            {categoryData.map((category) => (
              <div key={category.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-[1px]"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-foreground-muted">{category.name}</span>
                </div>
                <span className="font-medium text-foreground">{category.value}%</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
});

const KpiCard = memo(function KpiCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-[2px] border border-border bg-background p-5 transition-colors hover:border-border-strong">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-foreground-subtle">
          {label}
        </span>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-surface text-foreground">
          <Icon className="h-4 w-4" strokeWidth={1.6} />
        </span>
      </div>
      <p className="font-display text-3xl font-bold tracking-tight text-foreground">{value}</p>
    </div>
  );
});

function Dashboard() {
  const { token } = useOutletContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartMetric, setChartMetric] = useState("sales");

  const [stats, setStats] = useState([
    { label: "Total Revenue", value: `${currency}0`, icon: DollarSign },
    { label: "Total Orders", value: "0", icon: ShoppingBag },
    { label: "Customers", value: "0", icon: Users },
    { label: "Products", value: "0", icon: Package },
  ]);
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${backendUrl}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.data.success) {
        setError(response.data.message || "Failed to fetch dashboard data");
        return;
      }

      const data = response.data;
      setStats([
        {
          label: "Total Revenue",
          value: `${currency}${Number(data.stats?.totalRevenue || 0).toLocaleString()}`,
          icon: DollarSign,
        },
        {
          label: "Total Orders",
          value: Number(data.stats?.totalOrders || 0).toLocaleString(),
          icon: ShoppingBag,
        },
        {
          label: "Customers",
          value: Number(data.stats?.totalUsers || 0).toLocaleString(),
          icon: Users,
        },
        {
          label: "Products",
          value: Number(data.stats?.totalProducts || 0).toLocaleString(),
          icon: Package,
        },
      ]);

      setSalesData(
        Array.isArray(data.salesData)
          ? data.salesData.map((item) => ({
              month: item.year ? `${item.month} ${item.year}` : item.month,
              sales: Number(item.total || 0),
              orders: Number(item.orders || 0),
            }))
          : []
      );

      if (Array.isArray(data.categoryData) && data.categoryData.length > 0) {
        const totalSales = data.categoryData.reduce((sum, cat) => sum + cat.sales, 0);
        setCategoryData(
          data.categoryData.map((cat, index) => ({
            name: cat.category,
            value: totalSales > 0 ? Math.round((cat.sales / totalSales) * 100) : 0,
            color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
          }))
        );
      } else {
        setCategoryData([]);
      }

      setTopProducts(data.topProducts || []);
      setRecentOrders(data.recentOrders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching dashboard data");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return <Loader label="Loading dashboard" />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2px] border border-border bg-background p-12 text-center">
        <p className="text-sm text-danger">{error}</p>
        <button
          type="button"
          onClick={fetchDashboardData}
          className="mt-5 rounded-[2px] border border-primary bg-primary px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Overview
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-bold text-foreground">
            Store Dashboard
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Live catalog, customer, and order performance across Runway Era.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardData}
          className="inline-flex w-fit items-center gap-2 rounded-[2px] border border-border-strong bg-background px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <KpiCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SalesChartCard
          salesData={salesData}
          metric={chartMetric}
          onMetricChange={setChartMetric}
        />
        <CategoryChartCard categoryData={categoryData} />
      </div>

      {/* Bottom Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Top Products */}
        <div className="rounded-[2px] border border-border bg-background p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold text-foreground">Top Products</h2>
            <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.6} />
          </div>

          {topProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-foreground-subtle">
              No product sales recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {topProducts.map((product, idx) => (
                <div
                  key={`${product.name}-${idx}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                    <p className="text-[11px] uppercase tracking-[0.08em] text-foreground-subtle">
                      {product.category}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-foreground">{product.revenue}</p>
                    <p className="text-[11px] text-foreground-subtle">{product.sales} sold</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="rounded-[2px] border border-border bg-background p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold text-foreground">Recent Orders</h2>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground underline-offset-4 hover:underline"
            >
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-foreground-subtle">No recent orders yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex flex-col gap-2 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {order.customer}
                      </p>
                      <p className="text-[11px] text-foreground-subtle">
                        {order.id} &middot; {order.date}
                      </p>
                    </div>
                    <StatusBadge label={order.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <StatusBadge label={order.paymentStatus} />
                    <span className="font-semibold text-foreground">{order.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
