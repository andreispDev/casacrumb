import {
  Bell,
  ChartColumn,
  CookingPot,
  LayoutDashboard,
  Mail,
  MessageSquareQuote,
  Newspaper,
  Package,
  Settings,
  ShoppingCart,
  TicketPercent,
} from "lucide-react";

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
      { label: "Kitchen", href: "/admin/kitchen", icon: CookingPot },
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Discount codes", href: "/admin/discounts", icon: TicketPercent },
      { label: "Analytics", href: "/admin/analytics", icon: ChartColumn },
      { label: "Notifications", href: "/admin/notifications", icon: Bell, badge: "unreadNotifications" },
    ],
  },
  {
    section: "Content",
    items: [
      { label: "Reviews", href: "/admin/reviews", icon: MessageSquareQuote, badge: "pendingReviews" },
      { label: "Blog", href: "/admin/blog", icon: Newspaper },
      { label: "Subscribers", href: "/admin/subscribers", icon: Mail },
    ],
  },
  {
    section: "Setup",
    items: [{ label: "Settings", href: "/admin/settings", icon: Settings }],
  },
];
