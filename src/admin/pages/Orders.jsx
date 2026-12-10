import { useEffect, useMemo, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TabList, Tab } from "@astryxdesign/core/TabList";
import { Drawer } from "@astryxdesign/core/Drawer";
import { Divider } from "@astryxdesign/core/Divider";
import { IconButton } from "@astryxdesign/core/IconButton";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Phone, RefreshCw } from "lucide-react";
import {
  listOrders,
  updateOrderStatus,
  setPaymentStatus,
  paymentInfo,
  needsRefund,
  createReplacement,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  statusInfo,
} from "../../lib/api/orders";
import { dateTime, peso, shortDate } from "../../lib/format";
import { addDays, todayIso } from "../../lib/schedule";
import { DateInput } from "@astryxdesign/core/DateInput";
import { PageHeader } from "../components/PageHeader";

/** Replace-only policy: a free copy of a damaged order, for a day you pick. */
function ReplacementForm({ order, onCreated }) {
  const [isOpen, setOpen] = useState(false);
  const [day, setDay] = useState(addDays(todayIso(), 1));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setSaving] = useState(false);

  if (!isOpen) {
    return (
      <VStack gap={1}>
        <Button label="Create replacement" onClick={() => setOpen(true)} />
        <Text type="supporting" color="secondary">
          For a box that arrived damaged. The customer sends a photo within 24 hours; the replacement is free.
        </Text>
      </VStack>
    );
  }

  const create = async () => {
    setSaving(true);
    setError("");
    try {
      onCreated(await createReplacement(order, { delivery_date: day, note }));
      setOpen(false);
      setNote("");
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <VStack gap={3}>
      <Text type="label" weight="semibold">
        Free replacement for #{order.order_number}
      </Text>
      <DateInput label="Deliver on" value={day} onChange={(v) => setDay(v || "")} min={todayIso()} />
      <TextInput
        label="What happened"
        placeholder="e.g. Box crushed, 3 cookies broken"
        value={note}
        onChange={setNote}
        width="100%"
      />
      {error && (
        <Text color="error" weight="medium">
          {error}
        </Text>
      )}
      <HStack gap={2}>
        <Button label="Create replacement" variant="primary" isLoading={isSaving} onClick={create} />
        <Button label="Cancel" variant="ghost" onClick={() => setOpen(false)} />
      </HStack>
    </VStack>
  );
}

export function PaymentBadge({ order }) {
  if (order.replaces_order) return <Badge label={`Replaces #${order.replaces_order}`} variant="info" />;
  if (needsRefund(order)) return <Badge label="Refund due" variant="error" />;
  const p = paymentInfo(order.payment_status);
  const method = order.payment_method === "gcash" ? "GCash" : "COD";
  return <Badge label={`${method}: ${p.label}`} variant={p.variant} />;
}

export function StatusBadge({ status }) {
  const s = statusInfo(status);
  return <Badge label={s.label} variant={s.variant} />;
}

export default function Orders() {
  const showToast = useToast();
  const [orders, setOrders] = useState(null);
  const [tab, setTab] = useState("open");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const load = () =>
    listOrders()
      .then(setOrders)
      .catch((e) => showToast({ body: e.message, type: "error" }));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tabs = [
    {
      value: "open",
      label: "Open",
      match: (o) => !["completed", "cancelled"].includes(o.status),
    },
    {
      value: "pending",
      label: "Pending",
      match: (o) => o.status === "pending",
    },
    {
      value: "to_check",
      label: "Check payment",
      match: (o) =>
        o.status !== "cancelled" && o.payment_status === "submitted",
    },
    { value: "refunds", label: "Refunds due", match: needsRefund },
    {
      value: "completed",
      label: "Completed",
      match: (o) => o.status === "completed",
    },
    {
      value: "cancelled",
      label: "Cancelled",
      match: (o) => o.status === "cancelled",
    },
    { value: "all", label: "All", match: () => true },
  ];

  const visible = useMemo(() => {
    const t = tabs.find((x) => x.value === tab);
    const q = query.trim().toLowerCase();
    return (orders || []).filter(
      (o) =>
        t.match(o) &&
        (!q ||
          `${o.order_number} ${o.customer_name} ${o.customer_phone} ${o.address}`
            .toLowerCase()
            .includes(q)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, tab, query]);

  const changePayment = async (order, payment_status) => {
    try {
      const updated = await setPaymentStatus(order.id, payment_status);
      const patch = { ...updated, payment_status };
      setOrders((rows) =>
        rows.map((r) => (r.id === order.id ? { ...r, ...patch } : r)),
      );
      setSelected((s) => (s?.id === order.id ? { ...s, ...patch } : s));
      showToast({
        body: `Order #${order.order_number} marked ${paymentInfo(payment_status).label.toLowerCase()}`,
      });
    } catch (e) {
      showToast({ body: e.message, type: "error" });
    }
  };

  const changeStatus = async (order, status) => {
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((rows) =>
        rows.map((r) => (r.id === order.id ? { ...r, ...updated, status } : r)),
      );
      setSelected((s) => (s?.id === order.id ? { ...s, status } : s));
      showToast({
        body: `Order #${order.order_number} marked ${statusInfo(status).label.toLowerCase()}`,
      });
    } catch (e) {
      showToast({ body: e.message, type: "error" });
    }
  };

  const columns = [
    {
      key: "order_number",
      header: "Order",
      width: pixel(110),
      renderCell: (o) => (
        <Link onClick={() => setSelected(o)} weight="semibold" color="primary">
          #{o.order_number}
        </Link>
      ),
    },
    {
      key: "customer_name",
      header: "Customer",
      width: proportional(2, { minWidth: 180 }),
      renderCell: (o) => (
        <VStack gap={0.5}>
          <Text weight="medium">{o.customer_name}</Text>
          <Text type="supporting" color="secondary">
            {o.items.reduce((n, i) => n + i.quantity, 0)} cookies ·{" "}
            {o.customer_phone}
          </Text>
        </VStack>
      ),
    },
    {
      key: "created_at",
      header: "Placed",
      width: pixel(150),
      renderCell: (o) => (
        <Text color="secondary">{dateTime(o.created_at)}</Text>
      ),
    },
    {
      key: "total",
      header: "Total",
      width: pixel(110),
      renderCell: (o) => (
        <Text hasTabularNumbers weight="medium">
          {peso(o.total)}
        </Text>
      ),
    },
    {
      key: "payment",
      header: "Payment",
      width: pixel(170),
      renderCell: (o) => <PaymentBadge order={o} />,
    },
    {
      key: "status",
      header: "Status",
      width: pixel(190),
      renderCell: (o) => (
        <Selector
          label={`Status of order ${o.order_number}`}
          isLabelHidden
          size="sm"
          options={ORDER_STATUSES.map((s) => ({
            value: s.value,
            label: s.label,
          }))}
          value={o.status}
          onChange={(v) => v && v !== o.status && changeStatus(o, v)}
          width={170}
        />
      ),
    },
  ];

  return (
    <VStack gap={6}>
      <PageHeader
        title="Orders"
        description="Confirm, bake and deliver. Update the status as each order moves along."
        actions={
          <Button
            label="Refresh"
            icon={<Icon icon={RefreshCw} size="sm" />}
            onClick={load}
          />
        }
      />
      <Card padding={0}>
        <VStack gap={0}>
          <HStack
            justify="between"
            align="center"
            wrap="wrap"
            gap={3}
            padding={4}
          >
            <TabList value={tab} onChange={setTab}>
              {tabs.map((t) => (
                <Tab
                  key={t.value}
                  value={t.value}
                  label={t.label}
                  endContent={
                    orders && t.value !== "all" ? (
                      <Badge label={String(orders.filter(t.match).length)} />
                    ) : undefined
                  }
                />
              ))}
            </TabList>
            <TextInput
              label="Search orders"
              isLabelHidden
              type="search"
              startIcon="search"
              placeholder="Order #, name or phone"
              value={query}
              onChange={setQuery}
              hasClear
              width={260}
            />
          </HStack>
          <Table
            data={visible}
            columns={columns}
            idKey="id"
            hasHover
            emptyState={
              <EmptyState
                title={orders === null ? "Loading…" : "No orders here"}
                description={
                  orders === null
                    ? undefined
                    : "New orders from the shop will appear here."
                }
                isCompact
              />
            }
          />
        </VStack>
      </Card>

      <Drawer
        isOpen={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        label={selected ? `Order ${selected.order_number}` : "Order"}
        width={460}
        padding={6}
      >
        {selected && (
          <VStack gap={5}>
            <HStack justify="between" align="center">
              <Heading level={2}>Order #{selected.order_number}</Heading>
              <IconButton
                label="Close"
                variant="ghost"
                icon={<Icon icon="close" />}
                onClick={() => setSelected(null)}
              />
            </HStack>
            <HStack gap={2} align="center">
              <StatusBadge status={selected.status} />
              <Text type="supporting" color="secondary">
                Placed {dateTime(selected.created_at)}
              </Text>
            </HStack>
            <Selector
              label="Status"
              options={ORDER_STATUSES.map((s) => ({
                value: s.value,
                label: s.label,
              }))}
              value={selected.status}
              onChange={(v) =>
                v && v !== selected.status && changeStatus(selected, v)
              }
              width="100%"
            />
            <Divider />
            <VStack gap={2}>
              <Text type="label" weight="semibold">
                Customer
              </Text>
              <Text>{selected.customer_name}</Text>
              <Link href={`tel:${selected.customer_phone.replace(/\s/g, "")}`}>
                {selected.customer_phone}
              </Link>
              {selected.customer_email && (
                <Link href={`mailto:${selected.customer_email}`}>
                  {selected.customer_email}
                </Link>
              )}
              <Text color="secondary">
                {selected.address}
                {selected.town ? `, ${selected.town}` : ""}
              </Text>
              {selected.delivery_date && (
                <Text color="secondary">
                  Deliver on {shortDate(selected.delivery_date)}
                </Text>
              )}
              {selected.notes && (
                <Text color="secondary">“{selected.notes}”</Text>
              )}
            </VStack>
            <Divider />
            <VStack gap={2}>
              <HStack justify="between" align="center">
                <Text type="label" weight="semibold">
                  Payment:{" "}
                  {PAYMENT_METHODS.find(
                    (m) => m.value === selected.payment_method,
                  )?.label || selected.payment_method}
                </Text>
                <PaymentBadge order={selected} />
              </HStack>
              {selected.payment_method === "gcash" && (
                <>
                  <Text color="secondary">
                    {selected.payment_status === "paid"
                      ? `Reference ${selected.payment_ref || "none"}. Paid${selected.paid_at ? ` ${dateTime(selected.paid_at)}` : ""}.`
                      : selected.payment_ref
                        ? `Reference ${selected.payment_ref}. Check it in your GCash app before marking paid.`
                        : selected.pay_by
                          ? `No reference yet. Cancels automatically at ${dateTime(selected.pay_by)} if unpaid.`
                          : "No reference yet."}
                  </Text>
                </>
              )}
              {selected.payment_method === "cod" &&
                selected.status === "pending" && (
                  <Text color="secondary">
                    Call or message the customer to confirm before baking.
                  </Text>
                )}
              {selected.cancel_reason && (
                <Text color="secondary">
                  Cancelled: {selected.cancel_reason}
                </Text>
              )}
              {needsRefund(selected) && (
                <Text weight="medium">
                  Send {peso(selected.total)} back to {selected.customer_phone} by GCash, then mark it
                  refunded.
                </Text>
              )}
              <HStack gap={2} wrap="wrap">
                {selected.payment_status !== "paid" &&
                  selected.status !== "cancelled" && (
                    <Button
                      label="Mark paid"
                      variant="primary"
                      size="sm"
                      onClick={() => changePayment(selected, "paid")}
                    />
                  )}
                {selected.payment_status === "paid" && (
                  <Button
                    label="Mark refunded"
                    size="sm"
                    onClick={() => changePayment(selected, "refunded")}
                  />
                )}
              </HStack>
            </VStack>
            <Divider />
            <VStack gap={2}>
              <Text type="label" weight="semibold">
                Items
              </Text>
              {selected.items.map((i) => (
                <HStack key={i.product_id} justify="between" gap={2}>
                  <Text>
                    {i.quantity} × {i.name}
                  </Text>
                  <Text hasTabularNumbers>{peso(i.price * i.quantity)}</Text>
                </HStack>
              ))}
              {Number(selected.discount_amount) > 0 && (
                <HStack justify="between">
                  <Text color="secondary">Discount ({selected.discount_code})</Text>
                  <Text hasTabularNumbers>−{peso(selected.discount_amount)}</Text>
                </HStack>
              )}
              <HStack justify="between">
                <Text color="secondary">Delivery</Text>
                <Text hasTabularNumbers>
                  {selected.delivery_fee ? peso(selected.delivery_fee) : "Free"}
                </Text>
              </HStack>
              <HStack justify="between">
                <Text weight="semibold">Total</Text>
                <Text weight="semibold" hasTabularNumbers>
                  {peso(selected.total)}
                </Text>
              </HStack>
            </VStack>
            <Button
              label="Call customer"
              icon={<Icon icon={Phone} size="sm" />}
              href={`tel:${selected.customer_phone.replace(/\s/g, "")}`}
            />
            {selected.status !== "cancelled" && !selected.replaces_order && (
              <>
                <Divider />
                <ReplacementForm
                  order={selected}
                  onCreated={(created) => {
                    setOrders((rows) => [created, ...rows]);
                    showToast({ body: `Replacement #${created.order_number} created` });
                  }}
                />
              </>
            )}
          </VStack>
        )}
      </Drawer>
    </VStack>
  );
}
