import React from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  FolderTree,
  LayoutGrid,
  Package,
  IndianRupee,
  TrendingUp,
  Plus,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { useAdminStats } from "../../hooks/useAdminStats";
import { StatCard } from "../../components/admin/StatCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { formatINR } from "../../lib/formatCurrency";

export const AdminDashboard: React.FC = () => {
  const { data, isLoading, isError } = useAdminStats();
  const stats = data?.stats;
  const recentProducts = data?.recentProducts ?? [];

  const quickActions = [
    {
      title: "Add New Product",
      desc: "Upload images, set prices, assign category",
      to: "/admin/products",
      cta: "Open Products",
    },
    {
      title: "Manage Categories",
      desc: "Women, Men, Accessories & subcategories",
      to: "/admin/categories",
      cta: "Open Categories",
    },
    {
      title: "Homepage Sections",
      desc: "Carousel, collections, split banners",
      to: "/admin/sections",
      cta: "Edit Sections",
    },
    {
      title: "View Storefront",
      desc: "See how customers view your shop",
      to: "/shop",
      cta: "Go to Shop",
    },
  ];

  const statSkeleton = (
    <div className="h-[120px] rounded-xl border border-neutral-200 bg-white animate-pulse" />
  );

  return (
    <div className="w-full space-y-6 sm:space-y-8 font-display">
      <div className="text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 uppercase tracking-tight">
          Dashboard
        </h1>
        <p className="text-xs text-neutral-500 mt-1 font-medium">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
        {isError && (
          <p className="text-xs text-red-600 mt-2 font-medium">
            Could not load live stats. Start the backend and refresh.
          </p>
        )}
      </div>

      {/* Row 1 — full width balanced grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 w-full">
        {isLoading ? (
          <>
            {statSkeleton}
            {statSkeleton}
            {statSkeleton}
            {statSkeleton}
          </>
        ) : (
          <>
            <StatCard
              label="Total Products"
              value={stats?.totalProducts ?? 0}
              icon={<ShoppingBag size={20} strokeWidth={2.5} />}
              link="/admin/products"
              linkLabel="Manage products"
            />
            <StatCard
              label="Active Products"
              value={stats?.activeProducts ?? 0}
              icon={<Package size={20} strokeWidth={2.5} />}
              iconClassName="bg-emerald-500/10 text-emerald-600 border-emerald-500/10"
              trend={
                stats?.inactiveProducts
                  ? `${stats.inactiveProducts} hidden from shop`
                  : "All live on storefront"
              }
            />
            <StatCard
              label="Categories"
              value={stats?.totalCategories ?? 0}
              icon={<FolderTree size={20} strokeWidth={2.5} />}
              iconClassName="bg-amber-500/10 text-amber-600 border-amber-500/10"
              link="/admin/categories"
              linkLabel="Manage categories"
            />
            <StatCard
              label="Homepage Sections"
              value={stats?.homepageSections ?? 0}
              icon={<LayoutGrid size={20} strokeWidth={2.5} />}
              iconClassName="bg-violet-500/10 text-violet-600 border-violet-500/10"
              link="/admin/sections"
              linkLabel="Edit homepage"
            />
          </>
        )}
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full">
        {isLoading ? (
          <>
            {statSkeleton}
            {statSkeleton}
            {statSkeleton}
          </>
        ) : (
          <>
            <StatCard
              label="Total Stock Units"
              value={(stats?.totalStock ?? 0).toLocaleString("en-IN")}
              icon={<TrendingUp size={20} strokeWidth={2.5} />}
              iconClassName="bg-blue-500/10 text-blue-600 border-blue-500/10"
            />
            <StatCard
              label="Total Revenue"
              value={formatINR(stats?.totalRevenue ?? 0)}
              icon={<IndianRupee size={20} strokeWidth={2.5} />}
              trend={`${stats?.paidOrders ?? 0} paid orders`}
            />
            <StatCard
              label="Low Stock (≤5)"
              value={stats?.lowStockCount ?? 0}
              icon={<AlertTriangle size={20} strokeWidth={2.5} />}
              iconClassName="bg-orange-500/10 text-orange-600 border-orange-500/10"
              link="/admin/products"
              linkLabel="Review inventory"
            />
          </>
        )}
      </div>

      {/* Quick actions */}
      <Card className="w-full">
        <CardHeader className="border-b border-neutral-100 pb-4 mb-0">
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks for your boutique admin
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.to}
                className="flex items-center justify-between gap-4 p-4 rounded-xl border border-neutral-200 bg-neutral-50/80 hover:bg-white hover:border-[#8b1a2a]/30 hover:shadow-sm transition-all group"
              >
                <div className="min-w-0 text-left">
                  <p className="text-xs font-black uppercase tracking-wider text-neutral-800">
                    {action.title}
                  </p>
                  <p className="text-[10px] text-neutral-500 mt-1 font-medium">
                    {action.desc}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#8b1a2a] mt-2 group-hover:underline">
                    {action.cta} <ArrowRight size={12} />
                  </span>
                </div>
                <div className="size-9 shrink-0 rounded-lg bg-[#8b1a2a]/10 text-[#8b1a2a] flex items-center justify-center">
                  <Plus size={18} />
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent products */}
      <Card className="w-full">
        <CardHeader className="border-b border-neutral-100 pb-4 mb-0 flex flex-row items-center justify-between gap-4">
          <div className="text-left">
            <CardTitle>Recent Products</CardTitle>
            <CardDescription>
              Latest items in your catalog (from database)
            </CardDescription>
          </div>
          <Link
            to="/admin/products"
            className="text-[10px] font-bold uppercase tracking-widest text-[#8b1a2a] hover:underline shrink-0"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                  <th className="pb-3 font-bold">Name</th>
                  <th className="pb-3 font-bold">SKU</th>
                  <th className="pb-3 font-bold text-right">Sale Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {recentProducts.map(
                  (p: {
                    id: string;
                    name: string;
                    sku?: string;
                    salePrice: number;
                  }) => (
                    <tr key={p.id} className="hover:bg-neutral-50/80">
                      <td className="py-3 font-semibold text-neutral-800 truncate max-w-[200px]">
                        {p.name}
                      </td>
                      <td className="py-3 text-neutral-500 font-mono text-xs">
                        {p.sku || "—"}
                      </td>
                      <td className="py-3 text-right font-bold text-[#8b1a2a]">
                        {formatINR(Number(p.salePrice))}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
            {!isLoading && recentProducts.length === 0 && (
              <p className="text-center text-sm text-neutral-400 py-8">
                No products yet. Add your first product.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
