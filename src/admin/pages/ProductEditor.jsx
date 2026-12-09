import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { FileInput } from "@astryxdesign/core/FileInput";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { createProduct, getProduct, updateProduct } from "../../lib/api/products";
import { uploadImage } from "../../lib/api/storage";
import { slugify } from "../../lib/db";
import { PageHeader } from "../components/PageHeader";

const CATEGORIES = ["Classic", "Specialty", "Seasonal", "Gift Sets"];
const TAGS = ["", "Bestseller", "New", "Limited", "Sale"];

const EMPTY = {
  name: "",
  slug: "",
  description: "",
  price: 60,
  compare_at_price: null,
  category: "Classic",
  tag: "",
  image_url: "",
  stock: 24,
  sort_order: 0,
  is_active: true,
  is_featured: false,
};

export default function ProductEditor() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const showToast = useToast();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [isSaving, setSaving] = useState(false);
  const [isUploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isNew) return;
    getProduct(id)
      .then((p) => (p ? setForm(p) : navigate("/admin/products", { replace: true })))
      .catch((e) => showToast({ body: e.message, type: "error" }));
  }, [id, isNew, navigate, showToast]);

  if (!form) {
    return (
      <HStack justify="center" padding={10}>
        <Spinner size="lg" />
      </HStack>
    );
  }

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const onImage = async (file) => {
    if (!file || Array.isArray(file)) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, "products");
      setForm((f) => ({ ...f, image_url: url }));
    } catch (e) {
      showToast({ body: `Upload failed: ${e.message}`, type: "error" });
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Give the product a name.";
    if (!(Number(form.price) >= 0)) next.price = "Enter a price.";
    if (!form.image_url) next.image_url = "Add a photo.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      if (isNew) await createProduct(form);
      else await updateProduct(form.id, form);
      showToast({ body: `${form.name} saved` });
      navigate("/admin/products");
    } catch (err) {
      showToast({ body: err.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const err = (field) => (errors[field] ? { type: "error", message: errors[field] } : undefined);

  return (
    <form onSubmit={save}>
      <VStack gap={6}>
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/admin/products">Products</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{isNew ? "New product" : form.name}</BreadcrumbItem>
        </Breadcrumbs>
        <PageHeader
          title={isNew ? "New product" : `Edit ${form.name}`}
          actions={
            <>
              <Button label="Cancel" href="/admin/products" />
              <Button type="submit" label="Save product" variant="primary" isLoading={isSaving} />
            </>
          }
        />

        <section className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
          <VStack gap={6}>
            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Details
                </Heading>
                <TextInput
                  label="Name"
                  value={form.name}
                  onChange={(v) =>
                    setForm((f) => ({
                      ...f,
                      name: v,
                      slug: isNew || !f.slug ? slugify(v) : f.slug,
                    }))
                  }
                  isRequired
                  width="100%"
                  status={err("name")}
                />
                <TextInput
                  label="URL slug"
                  description={`casacrumb.ph/product/${form.slug || "…"}`}
                  value={form.slug}
                  onChange={(v) => set("slug")(slugify(v))}
                  width="100%"
                />
                <TextArea
                  label="Description"
                  value={form.description}
                  onChange={set("description")}
                  rows={4}
                  width="100%"
                />
              </VStack>
            </Card>

            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Pricing & inventory
                </Heading>
                <section className="grid gap-4 sm:grid-cols-2">
                  <NumberInput
                    label="Price"
                    units="₱"
                    min={0}
                    value={Number(form.price)}
                    onChange={set("price")}
                    isRequired
                    width="100%"
                    status={err("price")}
                  />
                  <NumberInput
                    label="Compare-at price"
                    description="Shown struck through when higher than the price."
                    units="₱"
                    min={0}
                    value={form.compare_at_price ?? null}
                    onChange={set("compare_at_price")}
                    isOptional
                    hasClear
                    width="100%"
                  />
                  <NumberInput
                    label="Stock"
                    min={0}
                    isIntegerOnly
                    hasNumberSteppers
                    value={Number(form.stock)}
                    onChange={set("stock")}
                    width="100%"
                  />
                  <NumberInput
                    label="Sort order"
                    description="Lower numbers show first."
                    isIntegerOnly
                    value={Number(form.sort_order)}
                    onChange={set("sort_order")}
                    width="100%"
                  />
                </section>
              </VStack>
            </Card>
          </VStack>

          <VStack gap={6}>
            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Photo
                </Heading>
                {form.image_url ? (
                  <img
                    src={form.image_url}
                    alt=""
                    className="aspect-square w-full rounded-lg bg-muted object-cover"
                  />
                ) : (
                  <Text color="secondary">No photo yet.</Text>
                )}
                <FileInput
                  label="Upload photo"
                  accept="image/*"
                  mode="dropzone"
                  value={null}
                  onChange={onImage}
                  isLoading={isUploading}
                  maxSize={5 * 1024 * 1024}
                  status={err("image_url")}
                />
                <TextInput
                  label="…or image URL"
                  value={form.image_url.startsWith("data:") ? "" : form.image_url}
                  placeholder="https://"
                  onChange={set("image_url")}
                  width="100%"
                />
              </VStack>
            </Card>

            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Organization
                </Heading>
                <Selector
                  label="Category"
                  options={CATEGORIES}
                  value={form.category}
                  onChange={(v) => set("category")(v || "Classic")}
                  width="100%"
                />
                <Selector
                  label="Label"
                  options={TAGS.map((t) => ({ value: t, label: t || "None" }))}
                  value={form.tag}
                  onChange={(v) => set("tag")(v ?? "")}
                  width="100%"
                />
                <Switch
                  label="Live in the shop"
                  value={form.is_active}
                  onChange={set("is_active")}
                />
                <Switch
                  label="Feature on the home page"
                  value={form.is_featured}
                  onChange={set("is_featured")}
                />
              </VStack>
            </Card>
          </VStack>
        </section>
      </VStack>
    </form>
  );
}
