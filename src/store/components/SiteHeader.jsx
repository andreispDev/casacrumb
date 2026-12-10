import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { MobileNav } from "@astryxdesign/core/MobileNav";
import { SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ShoppingBag, Search } from "lucide-react";
import { useStore } from "../StoreContext";
import { FacebookIcon } from "../../components/BrandIcons";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Classics", href: "/shop?category=Classic" },
  { label: "Specialty", href: "/shop?category=Specialty" },
  { label: "Journal", href: "/blog" },
  { label: "Story", href: "/#story" },
];

export function Logo({ name, size = "md" }) {
  const box = size === "lg" ? "size-40" : "size-16 md:size-20";
  return (
    <Link to="/" aria-label={`${name}, home`} className={`block shrink-0 overflow-hidden ${box}`}>
      <img src="/logo.webp" alt="" className="cc-logo size-full scale-125 object-contain" />
    </Link>
  );
}

function BagCount({ count }) {
  // Re-mounting on each change replays the bump.
  return (
    <span key={count} className={count ? "cc-bump" : undefined}>
      {count}
    </span>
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
    <header className="sticky top-0 z-40 bg-body">
      <nav
        aria-label="Main navigation"
        className="mx-auto grid max-w-7xl grid-cols-3 items-center gap-4 px-4 py-2 text-primary"
      >
        <span className="flex items-center gap-5 whitespace-nowrap">
          <button
            type="button"
            className="cc-label cc-link cursor-pointer border-0 bg-transparent p-0 text-primary lg:hidden"
            aria-expanded={isMenuOpen}
            onClick={() => setMenuOpen(true)}
          >
            Menu
          </button>
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className="cc-label cc-link hidden text-primary no-underline lg:inline"
            >
              {l.label}
            </Link>
          ))}
        </span>
        <span className="flex justify-center">
          <Logo name={settings.store_name} />
        </span>
        <span className="flex items-center justify-end gap-5 whitespace-nowrap">
          <button
            type="button"
            className="cc-label cc-link hidden cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-primary sm:inline-flex"
            aria-expanded={isSearchOpen}
            onClick={() => setSearchOpen((o) => !o)}
          >
            <Icon icon={Search} size="xsm" color="inherit" />
            Search
          </button>
          {settings.facebook_page && (
            <a
              href={settings.facebook_page}
              target="_blank"
              rel="noopener noreferrer"
              className="cc-label cc-link hidden text-primary no-underline md:inline"
            >
              Facebook
            </a>
          )}
          <button
            type="button"
            className="cc-label cc-link inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-primary"
            onClick={() => setCartOpen(true)}
          >
            <Icon icon={ShoppingBag} size="xsm" color="inherit" />
            Bag <BagCount count={count} />
          </button>
        </span>
      </nav>
      <hr className="m-0 border-0 border-t border-border" />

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
        header={<Logo name={settings.store_name} />}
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
