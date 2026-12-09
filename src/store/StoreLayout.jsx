import { Outlet } from "react-router-dom";
import { Text } from "@astryxdesign/core/Text";
import { StoreProvider, useStore } from "./StoreContext";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { CartDrawer } from "./components/CartDrawer";

function AnnouncementBar() {
  const { settings } = useStore();
  if (!settings.announcement) return null;
  return (
    <p className="m-0 bg-accent px-4 py-2 text-center text-on-accent">
      <Text type="supporting" color="inherit" weight="medium">
        {settings.announcement}
      </Text>
    </p>
  );
}

export default function StoreLayout() {
  return (
    <StoreProvider>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
      <CartDrawer />
    </StoreProvider>
  );
}
