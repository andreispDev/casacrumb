import { LayoutDashboard, Package } from "lucide-react";

/**
 * Admin sidebar items. Each feature adds its entry here.
 * `badge` names a key in the live counts passed to the sidebar.
 */
export const ADMIN_NAV = [
  {
    section: "Store",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard, end: true },
      { label: "Products", href: "/admin/products", icon: Package },
    ],
  },
];
