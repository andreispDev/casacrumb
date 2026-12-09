import { useEffect, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Badge } from "@astryxdesign/core/Badge";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { deletePost, listPosts } from "../../lib/api/blog";
import { shortDate } from "../../lib/format";
import { PageHeader } from "../components/PageHeader";

export default function BlogPosts() {
  const showToast = useToast();
  const [posts, setPosts] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = () =>
    listPosts({ includeDrafts: true })
      .then(setPosts)
      .catch((e) => showToast({ body: e.message, type: "error" }));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns = [
    {
      key: "title",
      header: "Post",
      width: proportional(2, { minWidth: 240 }),
      renderCell: (p) => (
        <HStack gap={3} align="center">
          {p.cover_url ? (
            <img src={p.cover_url} alt="" className="h-10 w-16 shrink-0 rounded-md bg-muted object-cover" />
          ) : (
            <span className="h-10 w-16 shrink-0 rounded-md bg-muted" />
          )}
          <VStack gap={0.5}>
            <Link href={`/admin/blog/${p.id}`} weight="semibold" color="primary">
              {p.title}
            </Link>
            <Text type="supporting" color="secondary" maxLines={1}>
              {p.excerpt || "No excerpt"}
            </Text>
          </VStack>
        </HStack>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: pixel(120),
      renderCell: (p) => (
        <Badge label={p.status === "published" ? "Published" : "Draft"} variant={p.status === "published" ? "success" : "neutral"} />
      ),
    },
    {
      key: "published_at",
      header: "Date",
      width: pixel(130),
      renderCell: (p) => <Text color="secondary">{shortDate(p.published_at || p.created_at)}</Text>,
    },
    {
      key: "actions",
      header: "",
      width: pixel(130),
      renderCell: (p) => (
        <HStack gap={1} justify="end">
          {p.status === "published" && (
            <IconButton
              label={`View ${p.title}`}
              variant="ghost"
              size="sm"
              icon={<Icon icon={ExternalLink} size="sm" />}
              href={`/blog/${p.slug}`}
              target="_blank"
            />
          )}
          <IconButton label={`Edit ${p.title}`} variant="ghost" size="sm" icon={<Icon icon={Pencil} size="sm" />} href={`/admin/blog/${p.id}`} />
          <IconButton label={`Delete ${p.title}`} variant="ghost" size="sm" icon={<Icon icon={Trash2} size="sm" />} onClick={() => setToDelete(p)} />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={6}>
      <PageHeader
        title="Blog"
        description="Write stories for the journal on your website."
        actions={<Button label="New post" variant="primary" icon={<Icon icon={Plus} size="sm" />} href="/admin/blog/new" />}
      />
      <Card padding={0}>
        <Table
          data={posts || []}
          columns={columns}
          idKey="id"
          hasHover
          emptyState={
            <EmptyState
              title={posts === null ? "Loading…" : "No posts yet"}
              description={posts === null ? undefined : "Share a recipe story, a new flavor or a behind-the-scenes moment."}
              isCompact
            />
          }
        />
      </Card>
      <AlertDialog
        isOpen={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Delete “${toDelete?.title ?? ""}”?`}
        description="The post will be removed from your website. This cannot be undone."
        actionLabel="Delete post"
        onAction={async () => {
          try {
            await deletePost(toDelete.id);
            showToast({ body: "Post deleted" });
            setToDelete(null);
            load();
          } catch (e) {
            showToast({ body: e.message, type: "error" });
          }
        }}
      />
    </VStack>
  );
}
