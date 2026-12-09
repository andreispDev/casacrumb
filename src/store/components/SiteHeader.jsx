import { useState } from "react";
import { useLocation } from "react-router-dom";
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav";
import { MobileNav } from "@astryxdesign/core/MobileNav";
import { SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading } from "@astryxdesign/core/Heading";
import { ShoppingBag, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../StoreContext";
import { FacebookIcon } from "../../components/BrandIcons";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Journal", href: "/blog" },
  { label: "Our Story", href: "/#story" },
  { label: "Reviews", href: "/#reviews" },
];

export function SiteHeader() {
  const { count, setCartOpen, settings } = useStore();
  const { pathname } = useLocation();
  const [isMenuOpen, setMenuOpen] = useState(false);

  const isActive = (href) => !href.includes("#") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-body/90 backdrop-blur">
      <span className="mx-auto block max-w-6xl px-4">
        <TopNav
          label="Main navigation"
          heading={
            <Link to="/" className="no-underline text-primary">
              <Heading level={1} type="display-3" weight="semibold">
                {settings.store_name}
              </Heading>
            </Link>
          }
          centerContent={
            <span className="hidden gap-1 md:flex">
              {NAV_LINKS.map((l) => (
                <TopNavItem
                  key={l.href}
                  label={l.label}
                  href={l.href}
                  isSelected={isActive(l.href)}
                />
              ))}
            </span>
          }
          endContent={
            <span className="flex items-center gap-2">
              {settings.facebook_page && (
                <span className="hidden sm:inline-flex">
                  <IconButton
                    label="Casa Crumb on Facebook"
                    tooltip="Follow us on Facebook"
                    variant="ghost"
                    icon={<Icon icon={FacebookIcon} size="sm" />}
                    href={settings.facebook_page}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                </span>
              )}
              <Button
                label={`Bag (${count})`}
                variant={count ? "primary" : "secondary"}
                icon={<Icon icon={ShoppingBag} size="sm" />}
                onClick={() => setCartOpen(true)}
              />
              <span className="md:hidden">
                <IconButton
                  label="Open menu"
                  variant="ghost"
                  icon={<Icon icon={Menu} />}
                  onClick={() => setMenuOpen(true)}
                />
              </span>
            </span>
          }
        />
      </span>
      <MobileNav
        isOpen={isMenuOpen}
        onOpenChange={setMenuOpen}
        label="Menu"
        header={<Heading level={2}>{settings.store_name}</Heading>}
      >
        <SideNavSection title="Menu">
          <SideNavItem label="Home" href="/" onClick={() => setMenuOpen(false)} />
          {NAV_LINKS.map((l) => (
            <SideNavItem
              key={l.href}
              label={l.label}
              href={l.href}
              isSelected={isActive(l.href)}
              onClick={() => setMenuOpen(false)}
            />
          ))}
        </SideNavSection>
        <SideNavSection title="Connect">
          {settings.facebook_page && (
            <SideNavItem label="Facebook" href={settings.facebook_page} icon={<Icon icon={FacebookIcon} size="sm" />} />
          )}
          {settings.instagram && <SideNavItem label="Instagram" href={settings.instagram} />}
          {settings.tiktok && <SideNavItem label="TikTok" href={settings.tiktok} />}
        </SideNavSection>
      </MobileNav>
    </header>
  );
}
