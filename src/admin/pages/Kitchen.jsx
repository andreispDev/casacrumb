import { useEffect, useMemo, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Badge } from "@astryxdesign/core/Badge";
import { DateInput } from "@astryxdesign/core/DateInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Switch } from "@astryxdesign/core/Switch";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Spinner } from "@astryxdesign/core/Spinner";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { ChevronLeft, ChevronRight, CookingPot, Printer } from "lucide-react";
import { listOrders } from "../../lib/api/orders";
import { getSettings, saveSettings } from "../../lib/api/settings";
import { peso } from "../../lib/format";
import {
  ALMOST_FULL_AT,
  DEFAULT_CAPACITY,
  addDays,
  bakeDayFor,
  capacityFor,
  isBlocked,
  longDate,
  todayIso,
  weekdayName,
} from "../../lib/schedule";
import { PageHeader } from "../components/PageHeader";

const CALENDAR_DAYS = 21;

const cookiesIn = (o) => (o.items || []).reduce((n, i) => n + Number(i.quantity), 0);

/** Orders that still need a yes before the cookies go in the oven. */
function needsConfirming(o) {
  if (o.payment_method === "gcash") return o.payment_status !== "paid";
  return o.status === "pending";
}

function BakingList({ orders, day, setDay }) {
  const rows = useMemo(
    () => orders.filter((o) => o.delivery_date === day && o.status !== "cancelled"),
    [orders, day],
  );
  const flavours = useMemo(() => {
    const totals = new Map();
    for (const o of rows) {
      for (const i of o.items || []) totals.set(i.name, (totals.get(i.name) || 0) + Number(i.quantity));
    }
    return [...totals.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);
  const total = flavours.reduce((n, [, q]) => n + q, 0);
  const unconfirmed = rows.filter(needsConfirming).length;

  return (
    <Card padding={6}>
      <span className="cc-print block">
        <VStack gap={5}>
          <HStack justify="between" align="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Heading level={2}>Baking list</Heading>
              <Text color="secondary">
                Bake on {longDate(bakeDayFor(day))} for delivery on {longDate(day)}.
              </Text>
            </VStack>
            <HStack gap={1} align="end">
              <IconButton
                label="Previous day"
                variant="ghost"
                icon={<Icon icon={ChevronLeft} size="sm" />}
                onClick={() => setDay(addDays(day, -1))}
              />
              <DateInput
                label="Delivery day"
                isLabelHidden
                value={day}
                onChange={(v) => v && setDay(v)}
              />
              <IconButton
                label="Next day"
                variant="ghost"
                icon={<Icon icon={ChevronRight} size="sm" />}
                onClick={() => setDay(addDays(day, 1))}
              />
            </HStack>
          </HStack>

          {rows.length === 0 ? (
            <EmptyState
              icon={<Icon icon={CookingPot} size="lg" />}
              title="Nothing to bake for this day"
              description="Orders for this delivery day will show up here."
            />
          ) : (
            <>
              <section className="grid gap-6 md:grid-cols-3">
                <VStack gap={1}>
                  <span className="cc-label">Cookies to bake</span>
                  <span className="cc-serif text-5xl tabular-nums">{total}</span>
                  <Text color="secondary">
                    {rows.length} {rows.length === 1 ? "order" : "orders"}
                    {unconfirmed ? `, ${unconfirmed} not confirmed yet` : ""}
                  </Text>
                </VStack>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 md:col-span-2">
                  {flavours.map(([name, qty]) => (
                    <li key={name} className="flex items-baseline justify-between gap-3 border-b border-border pb-2">
                      <Text weight="medium">{name}</Text>
                      <Text weight="semibold" hasTabularNumbers>
                        {qty}
                      </Text>
                    </li>
                  ))}
                </ul>
              </section>
              <Table
                data={rows}
                idKey="id"
                columns={[
                  {
                    key: "order_number",
                    header: "Order",
                    width: pixel(90),
                    renderCell: (o) => <Text weight="semibold">#{o.order_number}</Text>,
                  },
                  {
                    key: "customer",
                    header: "Customer and address",
                    width: proportional(1, { minWidth: 220 }),
                    renderCell: (o) => (
                      <VStack gap={0.5}>
                        <Text weight="medium">
                          {o.customer_name} · {o.customer_phone}
                        </Text>
                        <Text type="supporting" color="secondary">
                          {o.address}
                          {o.town ? `, ${o.town}` : ""}
                        </Text>
                        {o.notes && (
                          <Text type="supporting" color="secondary">
                            “{o.notes}”
                          </Text>
                        )}
                      </VStack>
                    ),
                  },
                  {
                    key: "items",
                    header: "Box",
                    width: proportional(1, { minWidth: 200 }),
                    renderCell: (o) => (
                      <Text type="supporting">
                        {(o.items || []).map((i) => `${i.quantity} ${i.name}`).join(", ")}
                      </Text>
                    ),
                  },
                  {
                    key: "pay",
                    header: "Collect",
                    width: pixel(150),
                    renderCell: (o) =>
                      needsConfirming(o) ? (
                        <Badge label={o.payment_method === "gcash" ? "Not paid yet" : "Confirm first"} variant="warning" />
                      ) : o.payment_method === "cod" && o.payment_status !== "paid" ? (
                        <Text weight="medium" hasTabularNumbers>
                          COD {peso(o.total)}
                        </Text>
                      ) : (
                        <Badge label={Number(o.total) === 0 ? "Replacement" : "Paid"} variant="success" />
                      ),
                  },
                ]}
              />
            </>
          )}
        </VStack>
      </span>
    </Card>
  );
}

function Calendar({ orders, settings, onSave }) {
  const today = todayIso();
  const booked = useMemo(() => {
    const out = {};
    for (const o of orders) {
      if (o.status === "cancelled" || !o.delivery_date) continue;
      out[o.delivery_date] = (out[o.delivery_date] || 0) + cookiesIn(o);
    }
    return out;
  }, [orders]);

  const days = Array.from({ length: CALENDAR_DAYS }, (_, i) => {
    const date = addDays(today, i + 1);
    const capacity = capacityFor(date, settings);
    const taken = booked[date] || 0;
    return { date, capacity, taken, blocked: isBlocked(date, settings) };
  });

  const setOverride = (date, value) => {
    const overrides = { ...(settings.capacity_overrides || {}) };
    if (value == null || value === "" || Number(value) === Number(settings.daily_capacity ?? DEFAULT_CAPACITY)) {
      delete overrides[date];
    } else {
      overrides[date] = Number(value);
    }
    onSave({ capacity_overrides: overrides });
  };

  const setOpen = (date, open) => {
    const blocked = new Set(settings.blocked_dates || []);
    if (open) blocked.delete(date);
    else blocked.add(date);
    // Drop past days so the list doesn't grow forever.
    onSave({ blocked_dates: [...blocked].filter((d) => d >= today).sort() });
  };

  return (
    <Card padding={6}>
      <VStack gap={5}>
        <HStack justify="between" align="end" wrap="wrap" gap={4}>
          <VStack gap={1}>
            <Heading level={2}>Delivery calendar</Heading>
            <Text color="secondary">
              Cookies booked for each delivery day. Close a day you're not baking, or change how many fit.
            </Text>
          </VStack>
          <HStack gap={3} wrap="wrap" align="end">
            <NumberInput
              label="Cookies a day"
              min={0}
              max={2000}
              value={Number(settings.daily_capacity ?? DEFAULT_CAPACITY)}
              onChange={(v) => v != null && onSave({ daily_capacity: Number(v) })}
              width={150}
            />
            <NumberInput
              label="Days' notice"
              min={1}
              max={14}
              value={Number(settings.lead_days ?? 2)}
              onChange={(v) => v && onSave({ lead_days: Number(v) })}
              width={130}
            />
          </HStack>
        </HStack>
        <Table
          data={days}
          idKey="date"
          columns={[
            {
              key: "date",
              header: "Delivery day",
              width: proportional(1, { minWidth: 190 }),
              renderCell: (d) => (
                <VStack gap={0.5}>
                  <Text weight="medium">{longDate(d.date)}</Text>
                  <Text type="supporting" color="secondary">
                    Bake {weekdayName(bakeDayFor(d.date))}
                  </Text>
                </VStack>
              ),
            },
            {
              key: "taken",
              header: "Booked",
              width: proportional(1, { minWidth: 180 }),
              renderCell: (d) => (
                <VStack gap={1}>
                  <Text hasTabularNumbers>
                    {d.taken} of {d.capacity}
                  </Text>
                  <ProgressBar
                    label={`${d.taken} of ${d.capacity} cookies booked`}
                    isLabelHidden
                    value={Math.min(d.taken, d.capacity)}
                    max={Math.max(d.capacity, 1)}
                    variant={d.taken >= d.capacity ? "error" : d.taken >= d.capacity * ALMOST_FULL_AT ? "warning" : "accent"}
                  />
                </VStack>
              ),
            },
            {
              key: "capacity",
              header: "Fits",
              width: pixel(130),
              renderCell: (d) => (
                <NumberInput
                  label={`Cookies that fit on ${longDate(d.date)}`}
                  isLabelHidden
                  size="sm"
                  min={0}
                  max={2000}
                  value={d.capacity}
                  onChange={(v) => setOverride(d.date, v)}
                  width={110}
                />
              ),
            },
            {
              key: "open",
              header: "Open",
              width: pixel(90),
              renderCell: (d) => (
                <Switch
                  label={`Take orders for ${longDate(d.date)}`}
                  isLabelHidden
                  value={!d.blocked}
                  onChange={(on) => setOpen(d.date, on)}
                />
              ),
            },
          ]}
        />
      </VStack>
    </Card>
  );
}

export default function Kitchen() {
  const showToast = useToast();
  const [orders, setOrders] = useState(null);
  const [settings, setSettings] = useState(null);
  const [day, setDay] = useState(() => addDays(todayIso(), 1));

  useEffect(() => {
    listOrders()
      .then(setOrders)
      .catch((e) => showToast({ body: e.message, type: "error" }));
    getSettings().then(setSettings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (patch) => {
    setSettings((s) => ({ ...s, ...patch }));
    try {
      setSettings(await saveSettings(patch));
    } catch (e) {
      showToast({ body: e.message, type: "error" });
    }
  };

  if (!orders || !settings) {
    return (
      <HStack justify="center" padding={10}>
        <Spinner label="Loading the kitchen" />
      </HStack>
    );
  }

  return (
    <VStack gap={6}>
      <PageHeader
        title="Kitchen"
        description="What to bake, what to pack, and which days are open."
        actions={<Button label="Print baking list" icon={<Icon icon={Printer} size="sm" />} onClick={() => window.print()} />}
      />
      <BakingList orders={orders} day={day} setDay={setDay} />
      <Calendar orders={orders} settings={settings} onSave={save} />
    </VStack>
  );
}
