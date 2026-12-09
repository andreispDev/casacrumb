import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Spinner } from "@astryxdesign/core/Spinner";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Eye, MessageCircle, ShoppingCart, Users, Wallet, Percent } from "lucide-react";
import { listEvents, seedDemoEvents } from "../../lib/api/analytics";
import { listOrders } from "../../lib/api/orders";
import { listProducts } from "../../lib/api/products";
import { isDemoMode } from "../../lib/db";
import { peso } from "../../lib/format";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { ChartTooltip, Legend } from "../charts/ChartParts";
import { ACCENT, GRID, SERIES, TICK } from "../charts/chartTheme";

const RANGES = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

const dayKey = (iso) => iso.slice(0, 10);
const dayLabel = (key) =>
  new Date(`${key}T00:00:00`).toLocaleDateString("en-PH", { month: "short", day: "numeric" });
const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);

async function fetchAnalytics(range) {
  const since = new Date(Date.now() - Number(range) * 864e5);
  since.setHours(0, 0, 0, 0);
  try {
    const [events, orders, products] = await Promise.all([
      listEvents(since.toISOString()),
      listOrders({ since: since.toISOString() }),
      listProducts({ includeInactive: true }),
    ]);
    return { events, orders, products, since };
  } catch {
    return { events: [], orders: [], products: [], since };
  }
}

export default function Analytics() {
  const [range, setRange] = useState("30");
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchAnalytics(range).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [range]);

  const stats = useMemo(() => {
    if (!data) return null;
    const { events, orders, products, since } = data;
    const days = [];
    for (let d = new Date(since); d <= new Date(); d.setDate(d.getDate() + 1)) {
      days.push(dayKey(new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString()));
    }
    const byDay = Object.fromEntries(
      days.map((k) => [k, { day: k, visitors: new Set(), views: 0, revenue: 0, orders: 0 }]),
    );
    const sessions = new Set();
    const counts = {};
    const pages = {};
    const devices = { mobile: new Set(), tablet: new Set(), desktop: new Set() };
    const referrers = {};
    const funnel = { visit: new Set(), product_view: new Set(), add_to_cart: new Set(), checkout_start: new Set(), purchase: new Set() };

    for (const e of events) {
      const k = dayKey(new Date(new Date(e.created_at).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString());
      counts[e.event] = (counts[e.event] || 0) + 1;
      sessions.add(e.session_id);
      funnel.visit.add(e.session_id);
      if (funnel[e.event]) funnel[e.event].add(e.session_id);
      devices[e.device]?.add(e.session_id);
      if (e.event === "page_view") {
        pages[e.path] = (pages[e.path] || 0) + 1;
        if (byDay[k]) byDay[k].views += 1;
        const src = e.referrer || "Direct";
        referrers[src] = referrers[src] || new Set();
        referrers[src].add(e.session_id);
      }
      byDay[k]?.visitors.add(e.session_id);
    }

    const paid = orders.filter((o) => o.status !== "cancelled");
    const productSales = {};
    // Demo mode counts revenue from tracked purchases so the sample traffic shows up.
    const usePurchaseEvents = isDemoMode;
    for (const o of paid) {
      const k = dayKey(new Date(new Date(o.created_at).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString());
      if (byDay[k] && !usePurchaseEvents) {
        byDay[k].revenue += Number(o.total);
        byDay[k].orders += 1;
      }
      for (const i of o.items) {
        const row = (productSales[i.product_id] ||= { id: i.product_id, name: i.name, qty: 0, revenue: 0 });
        row.qty += i.quantity;
        row.revenue += i.price * i.quantity;
      }
    }
    if (usePurchaseEvents) {
      for (const e of events.filter((x) => x.event === "purchase")) {
        const k = dayKey(new Date(new Date(e.created_at).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString());
        if (byDay[k]) {
          byDay[k].revenue += Number(e.value || 0);
          byDay[k].orders += 1;
        }
      }
    }

    const series = days.map((k) => ({
      day: k,
      visitors: byDay[k].visitors.size,
      views: byDay[k].views,
      revenue: byDay[k].revenue,
      orders: byDay[k].orders,
    }));
    const revenue = series.reduce((n, d) => n + d.revenue, 0);
    const orderCount = series.reduce((n, d) => n + d.orders, 0);

    const nameOf = (id) => products.find((p) => p.id === id)?.name;
    const viewsByProduct = {};
    events
      .filter((e) => e.event === "product_view")
      .forEach((e) => (viewsByProduct[e.product_id] = (viewsByProduct[e.product_id] || 0) + 1));
    const topProducts = Object.keys({ ...viewsByProduct, ...productSales })
      .map((id) => ({
        id,
        name: productSales[id]?.name || nameOf(id) || "Removed product",
        views: viewsByProduct[id] || 0,
        qty: productSales[id]?.qty || 0,
        revenue: productSales[id]?.revenue || 0,
      }))
      .sort((a, b) => b.revenue - a.revenue || b.views - a.views)
      .slice(0, 6);

    return {
      series,
      visitors: sessions.size,
      views: counts.page_view || 0,
      messenger: counts.messenger_click || 0,
      revenue,
      orderCount,
      aov: orderCount ? revenue / orderCount : 0,
      conversion: pct(funnel.purchase.size, sessions.size),
      funnel: [
        { label: "Visited the shop", value: funnel.visit.size },
        { label: "Viewed a cookie", value: funnel.product_view.size },
        { label: "Added to bag", value: funnel.add_to_cart.size },
        { label: "Started checkout", value: funnel.checkout_start.size },
        { label: "Placed an order", value: funnel.purchase.size },
      ],
      devices: [
        { label: "Mobile", value: devices.mobile.size, color: SERIES[0] },
        { label: "Tablet", value: devices.tablet.size, color: SERIES[1] },
        { label: "Desktop", value: devices.desktop.size, color: SERIES[2] },
      ],
      referrers: Object.entries(referrers)
        .map(([source, set]) => ({ id: source, source, visitors: set.size }))
        .sort((a, b) => b.visitors - a.visitors)
        .slice(0, 6),
      pages: Object.entries(pages)
        .map(([path, views]) => ({ id: path, path, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 6),
      topProducts,
      hasData: events.length > 0 || orders.length > 0,
    };
  }, [data]);

  const tickEvery = Math.ceil((stats?.series.length || 1) / 7);

  return (
    <VStack gap={6}>
      <PageHeader
        title="Analytics"
        description="Traffic, sales and how shoppers move from browsing to buying."
        actions={
          <>
            {isDemoMode && (
              <Button
                label="Generate sample traffic"
                onClick={async () => {
                  seedDemoEvents(data?.products || []);
                  setData(await fetchAnalytics(range));
                }}
              />
            )}
            <SegmentedControl label="Date range" value={range} onChange={setRange}>
              {RANGES.map((r) => (
                <SegmentedControlItem key={r.value} value={r.value} label={r.label} />
              ))}
            </SegmentedControl>
          </>
        }
      />

      {!stats ? (
        <HStack justify="center" padding={10}>
          <Spinner size="lg" />
        </HStack>
      ) : (
        <>
          <Grid columns={{ minWidth: 170 }} gap={4}>
            <StatCard label="Revenue" value={peso(stats.revenue)} icon={Wallet} hint={`${stats.orderCount} orders`} />
            <StatCard label="Avg. order" value={peso(Math.round(stats.aov))} icon={ShoppingCart} />
            <StatCard label="Visitors" value={stats.visitors.toLocaleString()} icon={Users} hint="Unique sessions" />
            <StatCard label="Page views" value={stats.views.toLocaleString()} icon={Eye} />
            <StatCard label="Conversion" value={`${stats.conversion}%`} icon={Percent} hint="Visitors who ordered" />
            <StatCard label="Messenger chats" value={stats.messenger} icon={MessageCircle} hint="Clicks to Messenger" />
          </Grid>

          <Grid columns={{ minWidth: 340, max: 2, repeat: "fit" }} gap={4}>
            <Card>
              <VStack gap={4}>
                <VStack gap={0.5}>
                  <Heading level={2} accessibilityLevel={2}>
                    Revenue per day
                  </Heading>
                  <Text type="supporting" color="secondary">
                    Orders not cancelled, in pesos
                  </Text>
                </VStack>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={stats.series} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barCategoryGap={2}>
                    <CartesianGrid vertical={false} stroke={GRID} />
                    <XAxis dataKey="day" tickFormatter={dayLabel} interval={tickEvery - 1} tick={TICK} axisLine={false} tickLine={false} />
                    <YAxis tick={TICK} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => `₱${v >= 1000 ? `${v / 1000}k` : v}`} />
                    <Tooltip
                      cursor={{ fill: "var(--color-background-muted)" }}
                      content={<ChartTooltip format={peso} labelFormat={dayLabel} />}
                    />
                    <Bar dataKey="revenue" name="Revenue" fill={ACCENT} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </VStack>
            </Card>

            <Card>
              <VStack gap={4}>
                <VStack gap={0.5}>
                  <Heading level={2} accessibilityLevel={2}>
                    Traffic
                  </Heading>
                  <Legend
                    items={[
                      { label: "Visitors", color: SERIES[0] },
                      { label: "Page views", color: SERIES[1] },
                    ]}
                  />
                </VStack>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={stats.series} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={GRID} />
                    <XAxis dataKey="day" tickFormatter={dayLabel} interval={tickEvery - 1} tick={TICK} axisLine={false} tickLine={false} />
                    <YAxis tick={TICK} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
                    <Tooltip cursor={{ stroke: GRID }} content={<ChartTooltip labelFormat={dayLabel} />} />
                    <Line type="monotone" dataKey="visitors" name="Visitors" stroke={SERIES[0]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                    <Line type="monotone" dataKey="views" name="Page views" stroke={SERIES[1]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </VStack>
            </Card>
          </Grid>

          <Grid columns={{ minWidth: 340, max: 2, repeat: "fit" }} gap={4}>
            <Card>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Shopping funnel
                </Heading>
                {stats.funnel.map((step, i) => (
                  <VStack key={step.label} gap={1}>
                    <HStack justify="between">
                      <Text>{step.label}</Text>
                      <Text hasTabularNumbers color="secondary">
                        {step.value.toLocaleString()}
                        {i > 0 && ` · ${pct(step.value, stats.funnel[0].value)}%`}
                      </Text>
                    </HStack>
                    <ProgressBar
                      label={step.label}
                      isLabelHidden
                      value={step.value}
                      max={Math.max(1, stats.funnel[0].value)}
                    />
                  </VStack>
                ))}
              </VStack>
            </Card>

            <Card>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Devices
                </Heading>
                <ResponsiveContainer width="100%" height={28}>
                  <BarChart
                    data={[Object.fromEntries(stats.devices.map((d) => [d.label, d.value]))]}
                    layout="vertical"
                    margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis type="category" hide />
                    {stats.devices.map((d) => (
                      <Bar key={d.label} dataKey={d.label} stackId="s" fill={d.color} stroke="var(--color-background-card)" strokeWidth={2} isAnimationActive={false} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
                <HStack gap={6} wrap="wrap">
                  {stats.devices.map((d) => {
                    const total = stats.devices.reduce((n, x) => n + x.value, 0);
                    return (
                      <VStack key={d.label} gap={0.5}>
                        <Legend items={[d]} />
                        <Text weight="semibold">
                          {pct(d.value, total)}%{" "}
                          <Text type="supporting" color="secondary">
                            ({d.value})
                          </Text>
                        </Text>
                      </VStack>
                    );
                  })}
                </HStack>
                <Heading level={3} accessibilityLevel={3}>
                  Where visitors come from
                </Heading>
                <Table
                  data={stats.referrers}
                  idKey="id"
                  density="compact"
                  columns={[
                    { key: "source", header: "Source", width: proportional(1) },
                    { key: "visitors", header: "Visitors", width: pixel(100), align: "end" },
                  ]}
                />
              </VStack>
            </Card>
          </Grid>

          <Grid columns={{ minWidth: 340, max: 2, repeat: "fit" }} gap={4}>
            <Card>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Top cookies
                </Heading>
                <Table
                  data={stats.topProducts}
                  idKey="id"
                  density="compact"
                  columns={[
                    { key: "name", header: "Cookie", width: proportional(1, { minWidth: 140 }) },
                    { key: "views", header: "Views", width: pixel(70), align: "end" },
                    { key: "qty", header: "Sold", width: pixel(70), align: "end" },
                    { key: "revenue", header: "Revenue", width: pixel(100), align: "end", renderCell: (r) => peso(r.revenue) },
                  ]}
                />
              </VStack>
            </Card>
            <Card>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Top pages
                </Heading>
                <Table
                  data={stats.pages}
                  idKey="id"
                  density="compact"
                  columns={[
                    { key: "path", header: "Page", width: proportional(1) },
                    { key: "views", header: "Views", width: pixel(90), align: "end" },
                  ]}
                />
              </VStack>
            </Card>
          </Grid>
        </>
      )}
    </VStack>
  );
}
