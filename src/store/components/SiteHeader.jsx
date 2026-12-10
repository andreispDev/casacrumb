import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav";
import { MobileNav } from "@astryxdesign/core/MobileNav";
import { SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading } from "@astryxdesign/core/Heading";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ShoppingBag, Menu, Search } from "lucide-react";
import { useStore } from "../StoreContext";
import { FacebookIcon } from "../../components/BrandIcons";

const NAV_LINKS = [
  { label: "Shop all", href: "/shop" },
  { label: "Classics", href: "/shop?category=Classic" },
  { label: "Specialty", href: "/shop?category=Specialty" },
  { label: "Journal", href: "/blog" },
  { label: "Our story", href: "/#story" },
];

function Logo({ name }) {
  return (
    <Link to="/" className="text-cocoa no-underline">
      <Heading
        level={1}
        color="inherit"
        className="text-2xl whitespace-nowrap md:text-3xl"
      >
        {name}
      </Heading>
    </Link>
  );
}

export function SiteHeader() {
  const { count, setCartOpen, settings } = useStore();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const here = pathname + search;
  const isActive = (href) =>
    !href.includes("#") &&
    (href.includes("?") ? here === href : pathname === href && !search);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-body">
      <span className="mx-auto block max-w-7xl px-4">
        <TopNav
          label="Main navigation"
          heading={<Logo name={settings.store_name} />}
          centerContent={
            <span className="hidden gap-1 lg:flex">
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
            <span className="flex items-center gap-1">
              <span className="hidden sm:inline-flex">
                <IconButton
                  label="Search cookies"
                  tooltip="Search"
                  variant="ghost"
                  icon={<Icon icon={Search} size="sm" />}
                  onClick={() => setSearchOpen((o) => !o)}
                />
              </span>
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
              <span className="ml-1">
                <Button
                  label={count ? `Bag (${count})` : "Bag"}
                  variant={count ? "primary" : "secondary"}
                  icon={<Icon icon={ShoppingBag} size="sm" />}
                  onClick={() => setCartOpen(true)}
                />
              </span>
              <span className="lg:hidden">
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

      {isSearchOpen && (
        <span className="block border-t border-border">
          <form
            onSubmit={submitSearch}
            className="mx-auto block max-w-2xl px-4 py-3"
          >
            <TextInput
              label="Search cookies"
              isLabelHidden
              type="search"
              startIcon="search"
              placeholder="Search walnut, matcha, red velvet…"
              value={query}
              onChange={setQuery}
              width="100%"
              size="lg"
              autoFocus
            />
          </form>
        </span>
      )}

      <MobileNav
        isOpen={isMenuOpen}
        onOpenChange={setMenuOpen}
        label="Menu"
        header={<Heading level={2}>{settings.store_name}</Heading>}
      >
        <SideNavSection title="Shop">
          <SideNavItem
            label="Home"
            href="/"
            onClick={() => setMenuOpen(false)}
          />
          <SideNavItem
            label="Search cookies"
            onClick={() => {
              setMenuOpen(false);
              setSearchOpen(true);
            }}
          />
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
            <SideNavItem
              label="Facebook"
              href={settings.facebook_page}
              icon={<Icon icon={FacebookIcon} size="sm" />}
            />
          )}
          {settings.instagram && (
            <SideNavItem label="Instagram" href={settings.instagram} />
          )}
          {settings.tiktok && (
            <SideNavItem label="TikTok" href={settings.tiktok} />
          )}
        </SideNavSection>
      </MobileNav>
    </header>
  );
}
