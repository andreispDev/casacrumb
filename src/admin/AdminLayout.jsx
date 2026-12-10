import { useEffect, useState } from "react";
import { countPendingReviews } from "../lib/api/reviews";
import { Outlet, useLocation } from "react-router-dom";
import { countOrders } from "../lib/api/orders";
import { useNotifications } from "./useNotifications";
import { NotificationBell } from "./components/NotificationBell";
import { AppShell } from "@astryxdesign/core/AppShell";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { TopNav } from "@astryxdesign/core/TopNav";
import { MobileNavToggle } from "@astryxdesign/core/MobileNav";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { Text } from "@astryxdesign/core/Text";
import { HStack } from "@astryxdesign/core/Stack";
import { ExternalLink, LogOut, Store } from "lucide-react";
import { ADMIN_NAV } from "./nav";
import { useAdminAuth } from "./AdminAuth";
import { isDemoMode } from "../lib/db";

export default function AdminLayout() {
  const { pathname } = useLocation();
  const notifications = useNotifications();
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const refresh = () => {
      countOrders("pending")
        .then((pendingOrders) => setCounts((c) => ({ ...c, pendingOrders })))
        .catch(() => {});
      countPendingReviews()
        .then((pendingReviews) => setCounts((c) => ({ ...c, pendingReviews })))
        .catch(() => {});
    };
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, [pathname, notifications.items.length]);
  const { session, signOut } = useAdminAuth();

  const isSelected = (item) =>
    item.end ? pathname === item.href : pathname.startsWith(item.href);

  const sideNav = (
    <SideNav
      header={
        <SideNavHeading
          heading="Casa Crumb"
          subheading="Store admin"
          icon={<Icon icon={Store} />}
          headingHref="/admin"
        />
      }
      footer={
        <SideNavSection title="Account" isHeaderHidden>
          <SideNavItem
            label="View store"
            href="/"
            icon={<Icon icon={ExternalLink} size="sm" />}
          />
          <SideNavItem
            label="Sign out"
            icon={<Icon icon={LogOut} size="sm" />}
            onClick={() => signOut()}
          />
        </SideNavSection>
      }
    >
      {ADMIN_NAV.map((section) => (
        <SideNavSection key={section.section} title={section.section}>
          {section.items.map((item) => (
            <SideNavItem
              key={item.href}
              label={item.label}
              href={item.href}
              icon={<Icon icon={item.icon} size="sm" />}
              isSelected={isSelected(item)}
              endContent={
                item.badge && { ...counts, unreadNotifications: notifications.unread }[item.badge] ? (
                  <Badge
                    label={String({ ...counts, unreadNotifications: notifications.unread }[item.badge])}
                    variant="orange"
                  />
                ) : undefined
              }
            />
          ))}
        </SideNavSection>
      ))}
    </SideNav>
  );

  const topNav = (
    <TopNav
      label="Admin toolbar"
      heading={
        <HStack gap={2} align="center">
          <MobileNavToggle />
          <Text weight="semibold">Admin</Text>
        </HStack>
      }
      endContent={
        <HStack gap={2} align="center">
          <NotificationBell notifications={notifications} />
          <Text type="supporting" color="secondary">
            {session?.user?.email}
          </Text>
          <Button label="View store" variant="ghost" href="/" target="_blank" />
        </HStack>
      }
    />
  );

  return (
    <AppShell
      sideNav={sideNav}
      topNav={topNav}
      variant="surface"
      banner={
        isDemoMode ? (
          <Banner
            status="info"
            container="section"
            title="Demo mode"
            description="Supabase is not configured, so changes are saved in this browser only. Add your keys to .env.local to go live."
            isDismissable
          />
        ) : undefined
      }
    >
      <section className="mx-auto w-full max-w-6xl p-4 md:p-8">
        <Outlet context={{ notifications }} />
      </section>
    </AppShell>
  );
}
