import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { useStore } from "../StoreContext";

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
      title: "Visit",
      links: [
        { label: settings.address, href: "/#story" },
        { label: settings.contact_email, href: `mailto:${settings.contact_email}` },
        { label: settings.contact_phone, href: `tel:${settings.contact_phone.replace(/\s/g, "")}` },
      ],
    },
  ];

  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <span className="mx-auto block max-w-7xl px-4 py-14">
        <VStack gap={8}>
          <Grid columns={{ minWidth: 220 }} gap={8}>
            <VStack gap={3}>
              <Heading level={2} type="display-3" weight="bold">
                {settings.store_name}
              </Heading>
              <Text color="secondary">{settings.tagline}</Text>
              {socialLinks}
            </VStack>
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
          <span className="cc-wordmark block select-none text-center text-accent-bg opacity-25" aria-hidden="true">
            {settings.store_name}
          </span>
          <Divider />
          <HStack justify="between" wrap="wrap" gap={2}>
            <Text type="supporting" color="secondary">
              © {year} {settings.store_name}. Baked with care in Batangas.
            </Text>
            <Link href="/admin" color="secondary" type="supporting">
              Staff login
            </Link>
          </HStack>
        </VStack>
      </span>
    </footer>
  );
}
