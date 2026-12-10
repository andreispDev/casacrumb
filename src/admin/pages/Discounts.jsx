import { useEffect, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { TextInput } from "@astryxdesign/core/TextInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Switch } from "@astryxdesign/core/Switch";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { Drawer } from "@astryxdesign/core/Drawer";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Badge } from "@astryxdesign/core/Badge";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Pencil, Plus, TicketPercent, Trash2 } from "lucide-react";
import {
  DISCOUNT_KINDS,
  deleteDiscount,
  describeDiscount,
  listDiscounts,
  saveDiscount,
} from "../../lib/api/discounts";
import { peso, shortDate } from "../../lib/format";
import { todayIso } from "../../lib/schedule";
import { PageHeader } from "../components/PageHeader";

const EMPTY = {
  code: "",
  kind: "percent",
  value: 10,
  min_subtotal: 0,
  expires_on: "",
  max_uses: "",
  is_active: true,
};

function stateOf(d) {
  if (!d.is_active) return { label: "Off", variant: "neutral" };
  if (d.expires_on && todayIso() > d.expires_on) return { label: "Expired", variant: "neutral" };
  if (d.max_uses && d.uses >= d.max_uses) return { label: "Used up", variant: "neutral" };
  return { label: "Active", variant: "success" };
}

export default function Discounts() {
  const showToast = useToast();
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState("");
  const [isSaving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = () =>
    listDiscounts()
      .then(setRows)
      .catch((e) => showToast({ body: e.message, type: "error" }));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors("");
    try {
      await saveDiscount(form);
      showToast({ body: `${form.code.toUpperCase()} saved` });
      setForm(null);
      load();
    } catch (err) {
      setErrors(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (d, is_active) => {
    try {
      await saveDiscount({ ...d, is_active });
      load();
    } catch (err) {
      showToast({ body: err.message, type: "error" });
    }
  };

  const remove = async () => {
    try {
      await deleteDiscount(toDelete.id);
      showToast({ body: `${toDelete.code} deleted` });
      setToDelete(null);
      load();
    } catch (err) {
      showToast({ body: err.message, type: "error" });
    }
  };

  return (
    <VStack gap={6}>
      <PageHeader
        title="Discount codes"
        description="Codes customers type at checkout. They take money off the cookies, never off delivery."
        actions={
          <Button
            label="New code"
            variant="primary"
            icon={<Icon icon={Plus} size="sm" />}
            onClick={() => {
              setErrors("");
              setForm(EMPTY);
            }}
          />
        }
      />

      <Card padding={0}>
        {rows && rows.length === 0 ? (
          <EmptyState
            icon={<Icon icon={TicketPercent} size="lg" />}
            title="No discount codes yet"
            description="Create one for a promo, a thank-you, or a Facebook post."
          />
        ) : (
          <Table
            data={rows || []}
            idKey="id"
            hasHover
            columns={[
              {
                key: "code",
                header: "Code",
                width: proportional(1, { minWidth: 140 }),
                renderCell: (d) => <Text weight="semibold">{d.code}</Text>,
              },
              {
                key: "value",
                header: "Takes off",
                width: pixel(130),
                renderCell: (d) => <Text>{describeDiscount(d)}</Text>,
              },
              {
                key: "min_subtotal",
                header: "Minimum",
                width: pixel(110),
                renderCell: (d) => (
                  <Text color="secondary" hasTabularNumbers>
                    {Number(d.min_subtotal) ? peso(d.min_subtotal) : "None"}
                  </Text>
                ),
              },
              {
                key: "expires_on",
                header: "Ends",
                width: pixel(120),
                renderCell: (d) => <Text color="secondary">{d.expires_on ? shortDate(d.expires_on) : "Never"}</Text>,
              },
              {
                key: "uses",
                header: "Used",
                width: pixel(90),
                renderCell: (d) => (
                  <Text hasTabularNumbers>
                    {d.uses || 0}
                    {d.max_uses ? ` / ${d.max_uses}` : ""}
                  </Text>
                ),
              },
              {
                key: "state",
                header: "Status",
                width: pixel(100),
                renderCell: (d) => <Badge label={stateOf(d).label} variant={stateOf(d).variant} />,
              },
              {
                key: "actions",
                header: "",
                width: pixel(170),
                renderCell: (d) => (
                  <HStack gap={1} align="center" justify="end">
                    <Switch
                      label={`${d.code} is on`}
                      isLabelHidden
                      value={d.is_active !== false}
                      onChange={(on) => toggle(d, on)}
                    />
                    <IconButton
                      label={`Edit ${d.code}`}
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={Pencil} size="sm" />}
                      onClick={() => {
                        setErrors("");
                        setForm({ ...d, expires_on: d.expires_on || "", max_uses: d.max_uses || "" });
                      }}
                    />
                    <IconButton
                      label={`Delete ${d.code}`}
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={Trash2} size="sm" />}
                      onClick={() => setToDelete(d)}
                    />
                  </HStack>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Drawer
        isOpen={Boolean(form)}
        onOpenChange={(open) => !open && setForm(null)}
        label={form?.id ? `Edit ${form.code}` : "New discount code"}
        width={440}
        padding={5}
      >
        {form && (
          <form onSubmit={save}>
            <VStack gap={5}>
              <Heading level={2}>{form.id ? `Edit ${form.code}` : "New discount code"}</Heading>
              <TextInput
                label="Code"
                description="What customers type. Letters, numbers and dashes."
                value={form.code}
                onChange={(v) => set("code")(v.toUpperCase().replace(/\s/g, ""))}
                maxLength={20}
                isRequired
                width="100%"
              />
              <RadioList label="Type" value={form.kind} onChange={set("kind")} orientation="horizontal">
                {DISCOUNT_KINDS.map((k) => (
                  <RadioListItem key={k.value} value={k.value} label={k.label} />
                ))}
              </RadioList>
              <NumberInput
                label={form.kind === "percent" ? "Percent off" : "Pesos off"}
                units={form.kind === "percent" ? "%" : "₱"}
                min={1}
                max={form.kind === "percent" ? 100 : undefined}
                value={Number(form.value)}
                onChange={set("value")}
                width="100%"
              />
              <NumberInput
                label="Minimum order"
                description="Cookie subtotal before delivery. 0 for no minimum."
                units="₱"
                min={0}
                value={Number(form.min_subtotal)}
                onChange={set("min_subtotal")}
                width="100%"
              />
              <DateInput
                label="Last day"
                description="Leave empty to keep it running."
                value={form.expires_on || ""}
                onChange={(v) => set("expires_on")(v || "")}
                min={todayIso()}
              />
              <NumberInput
                label="Use limit"
                description="Total orders that can use it. Leave empty for no limit."
                min={1}
                value={form.max_uses === "" ? undefined : Number(form.max_uses)}
                onChange={(v) => set("max_uses")(v || "")}
                width="100%"
              />
              <Switch label="Code is on" value={form.is_active !== false} onChange={set("is_active")} />
              {errors && (
                <Text color="error" weight="medium">
                  {errors}
                </Text>
              )}
              <HStack gap={2}>
                <Button type="submit" label="Save code" variant="primary" isLoading={isSaving} />
                <Button label="Cancel" variant="ghost" onClick={() => setForm(null)} />
              </HStack>
            </VStack>
          </form>
        )}
      </Drawer>

      <AlertDialog
        isOpen={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Delete ${toDelete?.code}?`}
        description="Customers won't be able to use it. Past orders keep their discount. To pause it instead, switch it off."
        actionLabel="Delete code"
        onAction={remove}
      />
    </VStack>
  );
}
