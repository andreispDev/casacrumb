import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { listProducts } from "../../lib/api/products";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../StoreContext";
import { peso } from "../../lib/format";
import { usePageMeta } from "../../lib/usePageMeta";
import { DominoText } from "../../components/DominoText";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name" },
];

export default function Shop() {
  usePageMeta({
    title: "Shop cookies",
    description: "Every Casa Crumb cookie, from Walnut Royale to Velvet Dream. Mix any flavours, from 6 cookies a box, delivered across Batangas.",
  });
  const { settings } = useStore();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const query = params.get("q") || "";
  const [sort, setSort] = useState("featured");
  const category = params.get("category") || "All";

  useEffect(() => {
    listProducts().then(setProducts).catch(() => setProducts([]));
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set((products || []).map((p) => p.category))],
    [products],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = (products || []).filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!q || `${p.name} ${p.description} ${p.tag}`.toLowerCase().includes(q)),
    );
    const by = {
      featured: (a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    }[sort];
    return [...rows].sort(by);
  }, [products, query, category, sort]);

  // Keep ?q= in step with the box so header searches and shared links work.
  const setQuery = (q) => {
    const next = new URLSearchParams(params);
    if (q) next.set("q", q);
    else next.delete("q");
    setParams(next, { replace: true });
  };

  const setCategory = (c) => {
    const next = new URLSearchParams(params);
    if (c === "All") next.delete("category");
    else next.set("category", c);
    setParams(next, { replace: true });
  };

  return (
    <VStack gap={8}>
      <section className="border-b border-border">
        <span className="mx-auto block max-w-7xl px-4 pb-12 pt-14">
          <VStack gap={3}>
            <Text type="label" color="accent" weight="semibold">
              Shop
            </Text>
            <Heading level={1} type="display-1">
              <DominoText key={category}>
                {category === "All" ? "The full *collection*" : `*${category}* cookies`}
              </DominoText>
            </Heading>
            <Text type="large" color="secondary">
              Every cookie is <span className="cc-mark cc-mark-in">baked to order</span>. Mix and match — free delivery
              over{" "}
              {peso(settings.free_delivery_min)}.
            </Text>
          </VStack>
        </span>
      </section>
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={6}>
        <HStack gap={3} wrap="wrap" align="end" justify="between">
          <SegmentedControl label="Category" value={category} onChange={setCategory}>
            {categories.map((c) => (
              <SegmentedControlItem key={c} value={c} label={c} />
            ))}
          </SegmentedControl>
          <HStack gap={2} wrap="wrap" align="end">
            <TextInput
              label="Search cookies"
              isLabelHidden
              type="search"
              startIcon="search"
              placeholder="Search cookies"
              value={query}
              onChange={setQuery}
              hasClear
              width={240}
            />
            <Selector
              label="Sort by"
              isLabelHidden
              options={SORTS}
              value={sort}
              onChange={(v) => setSort(v || "featured")}
              width={200}
            />
          </HStack>
        </HStack>

        {products !== null && (
          <Text type="supporting" color="secondary">
            {visible.length} {visible.length === 1 ? "cookie" : "cookies"}
            {query.trim() ? ` matching “${query.trim()}”` : ""}
          </Text>
        )}

        {products === null ? (
          <Grid columns={{ minWidth: 150, max: 4 }} gap={6}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={420} />
            ))}
          </Grid>
        ) : visible.length === 0 ? (
          <EmptyState
            title="No cookies match"
            description="Try another search or category."
            actions={
              <Button
                label="Clear filters"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              />
            }
          />
        ) : (
          <Grid columns={{ minWidth: 150, max: 4 }} gap={6}>
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Grid>
        )}
      </VStack>
    </section>
    </VStack>
  );
}
