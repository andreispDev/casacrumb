import { Outlet } from "react-router-dom";
import { Text } from "@astryxdesign/core/Text";
import { StoreProvider, useStore } from "./StoreContext";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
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
    <p className="m-0 bg-accent px-4 py-2 text-center text-on-accent">
      <Text type="supporting" color="inherit" weight="medium">
        {settings.announcement}
      </Text>
    </p>
  );
}

function StoreCart() {
  const store = useStore();
  const message = orderMessage(store);
  return (
    <CartDrawer
      footerActions={
        <>
          <Button
            label="Checkout"
            variant="primary"
            size="lg"
            width="100%"
            href="/checkout"
            onClick={() => store.setCartOpen(false)}
          />
          <Button
            label="Order via Messenger instead"
            variant="ghost"
            width="100%"
            icon={<Icon icon={MessengerIcon} size="sm" />}
            href={messengerLink(store.settings.messenger_username, message)}
            target="_blank"
            rel="noopener noreferrer"
          />
        </>
      }
    />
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
      <SiteFooter socialLinks={<SocialLinks />} />
      <StoreCart />
      <MessengerButton />
    </StoreProvider>
  );
}
