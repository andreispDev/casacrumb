import { useEffect, useState } from "react";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Badge } from "@astryxdesign/core/Badge";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { TriangleAlert, Package, Star } from "lucide-react";
import { listProducts } from "../../lib/api/products";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";

export default function Overview() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    listProducts({ includeInactive: true }).then(setProducts).catch(() => {});
  }, []);

  const lowStock = products.filter((p) => p.is_active && p.stock <= 10);

  return (
    <VStack gap={6}>
      <PageHeader
        title="Dashboard"
        description="A quick look at how the bakery is doing."
        actions={<Button label="Add product" variant="primary" href="/admin/products/new" />}
      />
      <Grid columns={{ minWidth: 200 }} gap={4}>
        <StatCard
          label="Products"
          value={products.length}
          hint={`${products.filter((p) => p.is_active).length} live in the shop`}
          icon={Package}
        />
        <StatCard
          label="Featured"
          value={products.filter((p) => p.is_featured).length}
          hint="Shown on the home page"
          icon={Star}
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
