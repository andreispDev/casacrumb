import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { useStore } from "../StoreContext";
import { Logo } from "./SiteHeader";
import { Newsletter } from "./Newsletter";
import { subscribe } from "../../lib/api/subscribers";

export function SiteFooter({ socialLinks }) {
  const { settings } = useStore();
  const year = new Date().getFullYear();

  const cols = [
    {
      title: "Shop",
      links: [
        { label: "All cookies", href: "/shop" },
        { label: "Classics", href: "/shop?category=Classic" },
        { label: "Specialty", href: "/shop?category=Specialty" },
        { label: "Journal", href: "/blog" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "Delivery and fees", href: "/policies#delivery" },
        { label: "Payment", href: "/policies#payment" },
        { label: "Cancelling an order", href: "/policies#cancellation" },
        { label: "Damaged boxes", href: "/policies#damaged" },
      ],
    },
    {
      title: "Visit",
      links: [
        { label: settings.address, href: "/#story" },
        {
          label: settings.contact_email,
          href: `mailto:${settings.contact_email}`,
        },
        {
          label: settings.contact_phone,
          href: `tel:${settings.contact_phone.replace(/\s/g, "")}`,
        },
      ],
    },
  ];

  return (
    <footer className="mx-auto mt-24 w-full max-w-7xl px-4 pb-4">
      <span className="relative block overflow-hidden rounded-4xl bg-cream/60 px-6 py-12 sm:px-10 lg:px-14">
        <VStack gap={8}>
          <section className="grid items-end gap-8 border-b border-dashed border-cocoa/30 pb-10 md:grid-cols-2">
            <VStack gap={3}>
              <Logo name={settings.store_name} size="lg" />
              <Text color="secondary">{settings.tagline}</Text>
              {socialLinks}
            </VStack>
            <Newsletter onSubscribe={subscribe} isCompact />
          </section>
          <Grid columns={{ minWidth: 180 }} gap={8}>
            {cols.map((col) => (
              <VStack key={col.title} gap={3}>
                <Text type="label" weight="semibold">
                  {col.title}
                </Text>
                {col.links.map((l) => (
                  <Link key={l.label} href={l.href} color="secondary">
                    {l.label}
                  </Link>
                ))}
              </VStack>
            ))}
          </Grid>
          <Divider />
          <HStack justify="between" wrap="wrap" gap={2}>
            <Text type="supporting" color="secondary">
              © {year} {settings.store_name}. Baked with care in Batangas.
            </Text>
            <HStack gap={4} wrap="wrap">
              <Link href="/privacy" color="secondary" type="supporting">
                Privacy
              </Link>
              <Link href="/terms" color="secondary" type="supporting">
                Terms
              </Link>
              <Link href="/admin" color="secondary" type="supporting">
                Staff login
              </Link>
            </HStack>
          </HStack>
        </VStack>
      </span>
    </footer>
  );
}
