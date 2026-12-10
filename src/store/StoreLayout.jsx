import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { track } from "../lib/api/analytics";
import { Text } from "@astryxdesign/core/Text";
import { StoreProvider, useStore } from "./StoreContext";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { CookieBanner } from "./components/CookieBanner";
import { CartDrawer } from "./components/CartDrawer";
import { MessengerButton } from "./components/MessengerButton";
import { SocialLinks } from "./components/SocialLinks";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { MessengerIcon } from "../components/BrandIcons";
import { messengerLink, orderMessage } from "../lib/facebook";

function AnnouncementBar() {
  const { settings } = useStore();
  if (!settings.announcement) return null;
  return (
    <p className="m-0 bg-accent-bg px-4 py-2 text-center text-on-accent">
      <Text type="supporting" color="inherit" weight="medium">
        {settings.announcement}
      </Text>
    </p>
  );
}

function PageTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    track("page_view", { path: pathname });
  }, [pathname]);
  return null;
}

function StoreCart() {
  const store = useStore();
  const message = orderMessage({
    ...store,
    deliveryFee: store.delivery.fee,
    discountCode: store.discount?.code,
    discountOff: store.discountOff,
  });
  return (
    <CartDrawer
      footerActions={
        <>
          <Button
            label="Checkout"
            variant="primary"
            size="lg"
            width="100%"
            href={store.cookiesShort ? undefined : "/checkout"}
            isDisabled={store.cookiesShort > 0}
            onClick={() => store.setCartOpen(false)}
          />
          <Button
            label="Order via Messenger instead"
            variant="ghost"
            width="100%"
            icon={<Icon icon={MessengerIcon} size="sm" />}
            href={store.cookiesShort ? undefined : messengerLink(store.settings.messenger_username, message)}
            isDisabled={store.cookiesShort > 0}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("messenger_click", { value: store.total })}
          />
        </>
      }
    />
  );
}

export default function StoreLayout() {
  return (
    <StoreProvider>
      <PageTracker />
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter socialLinks={<SocialLinks />} />
      <StoreCart />
      <MessengerButton />
      <CookieBanner />
    </StoreProvider>
  );
}
