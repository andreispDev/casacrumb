import { useEffect, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { Spinner } from "@astryxdesign/core/Spinner";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { getSettings, saveSettings } from "../../lib/api/settings";
import { messengerHandle, messengerLink } from "../../lib/facebook";
import { FacebookIcon, MessengerIcon } from "../../components/BrandIcons";
import { PageHeader } from "../components/PageHeader";
import { Switch } from "@astryxdesign/core/Switch";
import { Selector } from "@astryxdesign/core/Selector";
import { zonesFrom } from "../../lib/zones";

function Section({ title, description, children }) {
  return (
    <Card padding={6}>
      <section className="grid gap-6 md:grid-cols-[1fr_2fr]">
        <VStack gap={1}>
          <Heading level={2} accessibilityLevel={2}>
            {title}
          </Heading>
          {description && <Text color="secondary">{description}</Text>}
        </VStack>
        <VStack gap={4}>{children}</VStack>
      </section>
    </Card>
  );
}

export default function Settings() {
  const showToast = useToast();
  const [form, setForm] = useState(null);
  const [isSaving, setSaving] = useState(false);

  useEffect(() => {
    getSettings()
      .then(setForm)
      .catch((e) => showToast({ body: e.message, type: "error" }));
  }, [showToast]);

  if (!form) {
    return (
      <HStack justify="center" padding={10}>
        <Spinner size="lg" />
      </HStack>
    );
  }

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));
  const zones = form ? zonesFrom(form) : [];
  const setZone = (i, field, value) =>
    setForm((f) => ({
      ...f,
      delivery_zones: zonesFrom(f).map((z, j) => (j === i ? { ...z, [field]: value } : z)),
    }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      setForm(
        await saveSettings({
          ...form,
          messenger_username: messengerHandle(form.messenger_username),
          free_delivery_min: Number(form.free_delivery_min) || 0,
          cod_max: Number(form.cod_max) || 0,
          gcash_pay_hours: Number(form.gcash_pay_hours) || 12,
          gcash_number: (form.gcash_number || "").trim(),
          gcash_name: (form.gcash_name || "").trim(),
          delivery_zones: zonesFrom(form).map(({ towns_text, ...z }) => ({
            ...z,
            towns:
              towns_text == null
                ? z.towns
                : towns_text
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
          })),
        }),
      );
      showToast({ body: "Settings saved — the store updates on next visit" });
    } catch (err) {
      showToast({ body: err.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save}>
      <VStack gap={6}>
        <PageHeader
          title="Settings"
          description="Your store details, delivery fees and social links."
          actions={<Button type="submit" label="Save settings" variant="primary" isLoading={isSaving} />}
        />

        <Section title="Store" description="Shown in the header, footer and browser tab.">
          <TextInput label="Store name" value={form.store_name} onChange={set("store_name")} width="100%" />
          <TextInput label="Tagline" value={form.tagline} onChange={set("tagline")} width="100%" />
          <TextArea
            label="Announcement bar"
            description="The strip at the very top of every page. Leave empty to hide it."
            value={form.announcement}
            onChange={set("announcement")}
            rows={2}
            maxLength={140}
            width="100%"
          />
        </Section>

        <Section
          title="Payments"
          description="Shown to customers after they choose GCash. Cash on delivery is turned off above the limit."
        >
          <section className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="GCash number"
              placeholder="09XX XXX XXXX"
              inputMode="tel"
              value={form.gcash_number || ""}
              onChange={set("gcash_number")}
              width="100%"
            />
            <TextInput
              label="GCash account name"
              description="As GCash shows it, e.g. the first name and last initial."
              value={form.gcash_name || ""}
              onChange={set("gcash_name")}
              width="100%"
            />
            <NumberInput
              label="Cash on delivery limit"
              units="₱"
              min={0}
              value={Number(form.cod_max ?? 2000)}
              onChange={set("cod_max")}
              width="100%"
            />
            <NumberInput
              label="Hours to pay with GCash"
              description="Unpaid GCash orders are cancelled after this."
              min={1}
              max={72}
              value={Number(form.gcash_pay_hours ?? 12)}
              onChange={set("gcash_pay_hours")}
              width="100%"
            />
          </section>
        </Section>

        <Section
          title="Delivery"
          description="Fees are set per town zone. Orders above this amount ship free (or get the zone's discount)."
        >
          <section className="grid gap-4 sm:grid-cols-2">
            <NumberInput
              label="Free delivery from"
              units="₱"
              min={0}
              value={Number(form.free_delivery_min)}
              onChange={set("free_delivery_min")}
              width="100%"
            />
          </section>
        </Section>

        <Section
          title="Delivery zones"
          description="Each town belongs to one zone. A town that isn't listed can't be chosen at checkout."
        >
          {zones.map((z, i) => (
            <span key={z.id} className="block border-b border-border pb-5 last:border-b-0 last:pb-0">
              <VStack gap={3}>
                <HStack justify="between" align="center" gap={3}>
                  <Text type="label" weight="semibold">
                    Zone {i + 1}
                  </Text>
                  <Switch label="Delivering" value={z.is_active !== false} onChange={(v) => setZone(i, "is_active", v)} />
                </HStack>
                <section className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Name" value={z.name} onChange={(v) => setZone(i, "name", v)} width="100%" />
                  <NumberInput
                    label="Delivery fee"
                    units="₱"
                    min={0}
                    value={Number(z.fee)}
                    onChange={(v) => setZone(i, "fee", Number(v) || 0)}
                    width="100%"
                  />
                  <Selector
                    label="Over the free-delivery amount"
                    options={[
                      { value: "free", label: "Delivery is free" },
                      { value: "discount", label: "Take an amount off" },
                    ]}
                    value={z.free_rule || "free"}
                    onChange={(v) => v && setZone(i, "free_rule", v)}
                    width="100%"
                  />
                  {z.free_rule === "discount" && (
                    <NumberInput
                      label="Amount off"
                      units="₱"
                      min={0}
                      value={Number(z.discount) || 0}
                      onChange={(v) => setZone(i, "discount", Number(v) || 0)}
                      width="100%"
                    />
                  )}
                </section>
                <TextArea
                  label="Towns"
                  description="Separate towns with commas, spelled the way customers know them."
                  value={z.towns_text ?? z.towns.join(", ")}
                  onChange={(v) => setZone(i, "towns_text", v)}
                  rows={2}
                  width="100%"
                />
              </VStack>
            </span>
          ))}
        </Section>

        <Section
          title="Facebook & Messenger"
          description="Powers the Facebook links, the floating 'Message us' button and ordering through Messenger."
        >
          <TextInput
            label="Facebook page URL"
            type="url"
            placeholder="https://www.facebook.com/yourpage"
            startIcon={<Icon icon={FacebookIcon} size="sm" />}
            value={form.facebook_page}
            onChange={set("facebook_page")}
            width="100%"
          />
          <TextInput
            label="Messenger username"
            description="Your page username or m.me link, e.g. Casacrumb2k26 or https://m.me/Casacrumb2k26."
            startIcon={<Icon icon={MessengerIcon} size="sm" />}
            value={form.messenger_username}
            onChange={set("messenger_username")}
            width="100%"
          />
          <HStack gap={2} wrap="wrap">
            <Button
              label="Test Messenger link"
              icon={<Icon icon={MessengerIcon} size="sm" />}
              href={messengerLink(form.messenger_username, "Test message from the Casa Crumb admin")}
              target="_blank"
              rel="noopener noreferrer"
              isDisabled={!form.messenger_username}
            />
            <Button
              label="Open Facebook page"
              variant="ghost"
              href={form.facebook_page}
              target="_blank"
              rel="noopener noreferrer"
              isDisabled={!form.facebook_page}
            />
          </HStack>
          <TextInput label="Instagram URL" type="url" value={form.instagram} onChange={set("instagram")} isOptional width="100%" />
          <TextInput label="TikTok URL" type="url" value={form.tiktok} onChange={set("tiktok")} isOptional width="100%" />
        </Section>

        <Section title="Contact" description="Listed in the footer.">
          <TextInput label="Email" type="email" value={form.contact_email} onChange={set("contact_email")} width="100%" />
          <TextInput label="Phone" type="tel" value={form.contact_phone} onChange={set("contact_phone")} width="100%" />
          <TextInput label="Address" value={form.address} onChange={set("address")} width="100%" />
        </Section>
      </VStack>
    </form>
  );
}
