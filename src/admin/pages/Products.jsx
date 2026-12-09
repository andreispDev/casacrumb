import { useEffect, useMemo, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Badge } from "@astryxdesign/core/Badge";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteProduct, listProducts, updateProduct } from "../../lib/api/products";
import { peso } from "../../lib/format";
import { PageHeader } from "../components/PageHeader";

export default function Products() {
  const showToast = useToast();
  const [products, setProducts] = useState(null);
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [isDeleting, setDeleting] = useState(false);

  const load = () =>
    listProducts({ includeInactive: true })
      .then(setProducts)
      .catch((e) => showToast({ body: e.message, type: "error" }));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (products || []).filter(
      (p) => !q || `${p.name} ${p.category} ${p.tag}`.toLowerCase().includes(q),
    );
  }, [products, query]);

  const toggle = async (product, field, value) => {
    setProducts((rows) => rows.map((r) => (r.id === product.id ? { ...r, [field]: value } : r)));
    try {
      await updateProduct(product.id, { ...product, [field]: value });
    } catch (e) {
      showToast({ body: e.message, type: "error" });
      load();
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(toDelete.id);
      showToast({ body: `${toDelete.name} deleted` });
      setToDelete(null);
      load();
    } catch (e) {
      showToast({ body: e.message, type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Product",
      width: proportional(2, { minWidth: 220 }),
      renderCell: (p) => (
        <HStack gap={3} align="center">
          <img
            src={p.image_url}
            alt=""
            className="size-12 shrink-0 rounded-md bg-muted object-cover"
          />
          <VStack gap={0.5}>
            <Link href={`/admin/products/${p.id}`} weight="semibold" color="primary">
              {p.name}
            </Link>
            <Text type="supporting" color="secondary">
              {p.category}
              {p.tag ? ` · ${p.tag}` : ""}
            </Text>
          </VStack>
        </HStack>
      ),
    },
    {
      key: "price",
      header: "Price",
      width: pixel(110),
      renderCell: (p) => <Text hasTabularNumbers>{peso(p.price)}</Text>,
    },
    {
      key: "stock",
      header: "Stock",
      width: pixel(100),
      renderCell: (p) => (
        <Badge
          label={String(p.stock)}
          variant={p.stock === 0 ? "error" : p.stock <= 10 ? "warning" : "neutral"}
        />
      ),
    },
    {
      key: "is_active",
      header: "Live",
      width: pixel(90),
      renderCell: (p) => (
        <Switch
          label={`Show ${p.name} in the shop`}
          isLabelHidden
          value={p.is_active}
          onChange={(v) => toggle(p, "is_active", v)}
        />
      ),
    },
    {
      key: "is_featured",
      header: "Featured",
      width: pixel(100),
      renderCell: (p) => (
        <Switch
          label={`Feature ${p.name} on the home page`}
          isLabelHidden
          value={p.is_featured}
          onChange={(v) => toggle(p, "is_featured", v)}
        />
      ),
    },
    {
      key: "actions",
      header: "",
      width: pixel(100),
      align: "end",
      renderCell: (p) => (
        <HStack gap={1} justify="end">
          <IconButton
            label={`Edit ${p.name}`}
            variant="ghost"
            size="sm"
            icon={<Icon icon={Pencil} size="sm" />}
            href={`/admin/products/${p.id}`}
          />
          <IconButton
            label={`Delete ${p.name}`}
            variant="ghost"
            size="sm"
            icon={<Icon icon={Trash2} size="sm" />}
            onClick={() => setToDelete(p)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={6}>
      <PageHeader
        title="Products"
        description="Add cookies, set prices and stock, and choose what shows in the shop."
        actions={
          <Button
            label="Add product"
            variant="primary"
            icon={<Icon icon={Plus} size="sm" />}
            href="/admin/products/new"
          />
        }
      />
      <Card padding={0}>
        <VStack gap={0}>
          <HStack padding={4}>
            <TextInput
              label="Search products"
              isLabelHidden
              type="search"
              startIcon="search"
              placeholder="Search products"
              value={query}
              onChange={setQuery}
              hasClear
              width={280}
            />
          </HStack>
          <Table
            data={visible}
            columns={columns}
            idKey="id"
            hasHover
            emptyState={
              <EmptyState
                title={products === null ? "Loading…" : "No products yet"}
                description={products === null ? undefined : "Add your first cookie to start selling."}
                isCompact
              />
            }
          />
        </VStack>
      </Card>

      <AlertDialog
        isOpen={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Delete ${toDelete?.name ?? "product"}?`}
        description="It will be removed from the shop. Past orders keep their details. This cannot be undone."
        actionLabel="Delete product"
        onAction={confirmDelete}
        isActionLoading={isDeleting}
      />
    </VStack>
  );
}
