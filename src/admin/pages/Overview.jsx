import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Badge } from "@astryxdesign/core/Badge";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { TriangleAlert, Package, ShoppingCart, Wallet } from "lucide-react";
import { Link } from "@astryxdesign/core/Link";
import { listOrders } from "../../lib/api/orders";
import { dateTime, peso } from "../../lib/format";
import { StatusBadge } from "./Orders";
import { listProducts } from "../../lib/api/products";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";

export default function Overview() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  // Refetch whenever a new notification (order, stock alert) arrives.
  const liveKey = useOutletContext()?.notifications.items.length ?? 0;

  useEffect(() => {
    listProducts({ includeInactive: true }).then(setProducts).catch(() => {});
    listOrders().then(setOrders).catch(() => {});
  }, [liveKey]);

  const lowStock = products.filter((p) => p.is_active && p.stock <= 10);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const paid = orders.filter((o) => o.status !== "cancelled");
  const monthRevenue = paid
    .filter((o) => o.created_at >= monthStart)
    .reduce((n, o) => n + Number(o.total), 0);
  const pending = orders.filter((o) => o.status === "pending");

  return (
    <VStack gap={6}>
      <PageHeader
        title="Dashboard"
        description="A quick look at how the bakery is doing."
        actions={<Button label="Add product" variant="primary" href="/admin/products/new" />}
      />
      <Grid columns={{ minWidth: 200 }} gap={4}>
        <StatCard
          label="Revenue this month"
          value={peso(monthRevenue)}
          hint={`${paid.length} orders all time`}
          icon={Wallet}
        />
        <StatCard
          label="Pending orders"
          value={pending.length}
          hint="Waiting for confirmation"
          icon={ShoppingCart}
        />
        <StatCard
          label="Products"
          value={products.length}
          hint={`${products.filter((p) => p.is_active).length} live in the shop`}
          icon={Package}
        />
        <StatCard
          label="Low stock"
          value={lowStock.length}
          hint="10 or fewer left"
          icon={TriangleAlert}
        />
      </Grid>
      <Card>
        <VStack gap={4}>
          <HStack justify="between" align="center">
            <Heading level={2} accessibilityLevel={2}>
              Recent orders
            </Heading>
            <Button label="All orders" variant="ghost" href="/admin/orders" />
          </HStack>
          {orders.length === 0 ? (
            <Text color="secondary">No orders yet. Share your shop on Facebook to get the first one!</Text>
          ) : (
            <Table
              data={orders.slice(0, 5)}
              idKey="id"
              density="compact"
              columns={[
                {
                  key: "order_number",
                  header: "Order",
                  width: pixel(100),
                  renderCell: (o) => <Link href="/admin/orders">#{o.order_number}</Link>,
                },
                { key: "customer_name", header: "Customer", width: proportional(1) },
                {
                  key: "created_at",
                  header: "Placed",
                  width: pixel(150),
                  renderCell: (o) => dateTime(o.created_at),
                },
                { key: "total", header: "Total", width: pixel(100), renderCell: (o) => peso(o.total) },
                {
                  key: "status",
                  header: "Status",
                  width: pixel(150),
                  renderCell: (o) => <StatusBadge status={o.status} />,
                },
              ]}
            />
          )}
        </VStack>
      </Card>
      <Card>
        <VStack gap={4}>
          <HStack justify="between" align="center">
            <Heading level={2} accessibilityLevel={2}>
              Running low
            </Heading>
            <Button label="Manage stock" variant="ghost" href="/admin/products" />
          </HStack>
          {lowStock.length === 0 ? (
            <Text color="secondary">Every cookie is well stocked.</Text>
          ) : (
            <Table
              data={lowStock}
              idKey="id"
              density="compact"
              columns={[
                { key: "name", header: "Cookie", width: proportional(1) },
                {
                  key: "stock",
                  header: "Left",
                  width: pixel(120),
                  renderCell: (p) => (
                    <Badge label={String(p.stock)} variant={p.stock === 0 ? "error" : "warning"} />
                  ),
                },
              ]}
            />
          )}
        </VStack>
      </Card>
    </VStack>
  );
}
