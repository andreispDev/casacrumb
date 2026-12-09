import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { FileInput } from "@astryxdesign/core/FileInput";
import { Switch } from "@astryxdesign/core/Switch";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Markdown } from "@astryxdesign/core/Markdown";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { getPost, savePost } from "../../lib/api/blog";
import { uploadImage } from "../../lib/api/storage";
import { slugify } from "../../lib/db";
import { PageHeader } from "../components/PageHeader";

const EMPTY = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_url: "",
  author: "Casa Crumb",
  tags: [],
  status: "draft",
};

export default function BlogEditorRoute() {
  const { id } = useParams();
  return <BlogEditor key={id || "new"} id={id} />;
}

function BlogEditor({ id }) {
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const showToast = useToast();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [tagsText, setTagsText] = useState("");
  const [view, setView] = useState("write");
  const [isSaving, setSaving] = useState(false);
  const [isUploading, setUploading] = useState(false);
  const [titleError, setTitleError] = useState("");

  useEffect(() => {
    if (isNew) return;
    getPost(id)
      .then((p) => {
        if (!p) return navigate("/admin/blog", { replace: true });
        setForm(p);
        setTagsText((p.tags || []).join(", "));
      })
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

  const onCover = async (file) => {
    if (!file || Array.isArray(file)) return;
    setUploading(true);
    try {
      set("cover_url")(await uploadImage(file, "blog"));
    } catch (e) {
      showToast({ body: `Upload failed: ${e.message}`, type: "error" });
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!form.title.trim()) {
      setTitleError("Give the post a title.");
      return;
    }
    setTitleError("");
    setSaving(true);
    try {
      const saved = await savePost({ ...form, tags: tagsText.split(",") });
      showToast({ body: saved.status === "published" ? "Post published" : "Draft saved" });
      navigate("/admin/blog");
    } catch (err) {
      showToast({ body: err.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const isPublished = form.status === "published";

  return (
    <form onSubmit={save}>
      <VStack gap={6}>
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/admin/blog">Blog</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{isNew ? "New post" : form.title}</BreadcrumbItem>
        </Breadcrumbs>
        <PageHeader
          title={isNew ? "New post" : "Edit post"}
          actions={
            <>
              <Button label="Cancel" href="/admin/blog" />
              <Button type="submit" label={isPublished ? "Save & publish" : "Save draft"} variant="primary" isLoading={isSaving} />
            </>
          }
        />
        <section className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
          <Card padding={6}>
            <VStack gap={4}>
              <TextInput
                label="Title"
                value={form.title}
                onChange={(v) =>
                  setForm((f) => ({ ...f, title: v, slug: isNew ? slugify(v) : f.slug }))
                }
                isRequired
                size="lg"
                width="100%"
                status={titleError ? { type: "error", message: titleError } : undefined}
              />
              <TextArea
                label="Excerpt"
                description="One or two sentences shown on the blog list and in link previews."
                value={form.excerpt}
                onChange={set("excerpt")}
                rows={2}
                maxLength={240}
                width="100%"
              />
              <HStack justify="between" align="center">
                <Text type="label" weight="semibold">
                  Story
                </Text>
                <SegmentedControl label="Editor view" size="sm" value={view} onChange={setView}>
                  <SegmentedControlItem value="write" label="Write" />
                  <SegmentedControlItem value="preview" label="Preview" />
                </SegmentedControl>
              </HStack>
              {view === "write" ? (
                <TextArea
                  label="Story"
                  isLabelHidden
                  description="Markdown: ## Heading, **bold**, *italic*, - lists, > quotes, [links](https://…)"
                  value={form.content}
                  onChange={set("content")}
                  rows={18}
                  width="100%"
                />
              ) : (
                <section className="min-h-80 rounded-lg border border-border p-5">
                  {form.content.trim() ? (
                    <Markdown headingLevelStart={2} contentWidth="100%">
                      {form.content}
                    </Markdown>
                  ) : (
                    <Text color="secondary">Nothing to preview yet.</Text>
                  )}
                </section>
              )}
            </VStack>
          </Card>

          <VStack gap={6}>
            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Publishing
                </Heading>
                <Switch
                  label="Published"
                  description={isPublished ? "Visible on your website." : "Only admins can see drafts."}
                  value={isPublished}
                  onChange={(v) => set("status")(v ? "published" : "draft")}
                />
                <TextInput
                  label="URL slug"
                  description={`/blog/${form.slug || "…"}`}
                  value={form.slug}
                  onChange={(v) => set("slug")(slugify(v))}
                  width="100%"
                />
                <TextInput label="Author" value={form.author} onChange={set("author")} width="100%" />
                <TextInput
                  label="Tags"
                  description="Separate with commas."
                  value={tagsText}
                  onChange={setTagsText}
                  width="100%"
                />
              </VStack>
            </Card>
            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2} accessibilityLevel={2}>
                  Cover image
                </Heading>
                {form.cover_url && (
                  <img src={form.cover_url} alt="" className="aspect-[16/10] w-full rounded-lg bg-muted object-cover" />
                )}
                <FileInput
                  label="Upload cover"
                  accept="image/*"
                  mode="dropzone"
                  value={null}
                  onChange={onCover}
                  isLoading={isUploading}
                  maxSize={5 * 1024 * 1024}
                />
                <TextInput
                  label="…or image URL"
                  placeholder="https://"
                  value={form.cover_url.startsWith("data:") ? "" : form.cover_url}
                  onChange={set("cover_url")}
                  width="100%"
                />
              </VStack>
            </Card>
          </VStack>
        </section>
      </VStack>
    </form>
  );
}
