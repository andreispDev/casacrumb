import { ChartColumn, LayoutDashboard, Newspaper, Package, ShoppingCart } from "lucide-react";

/**
 * Admin sidebar items. Each feature adds its entry here.
 * `badge` names a key in the live counts passed to the sidebar.
 */
export const ADMIN_NAV = [
  {
    section: "Store",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard, end: true },
      { label: "Orders", href: "/admin/orders", icon: ShoppingCart, badge: "pendingOrders" },
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Analytics", href: "/admin/analytics", icon: ChartColumn },
    ],
  },
  {
    section: "Content",
    items: [{ label: "Blog", href: "/admin/blog", icon: Newspaper }],
  },
];
