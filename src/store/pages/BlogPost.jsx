import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Markdown } from "@astryxdesign/core/Markdown";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { getPost, readingTime } from "../../lib/api/blog";
import { shortDate } from "../../lib/format";
import NotFound from "./NotFound";

export default function BlogPostRoute() {
  const { slug } = useParams();
  return <BlogPost key={slug} slug={slug} />;
}

function BlogPost({ slug }) {
  const [post, setPost] = useState(undefined);

  useEffect(() => {
    getPost(slug)
      .then((p) => setPost(p && p.status === "published" ? p : null))
      .catch(() => setPost(null));
  }, [slug]);

  useEffect(() => {
    if (post) document.title = `${post.title} — Casa Crumb`;
    return () => {
      document.title = "Casa Crumb — Artisan Cookies";
    };
  }, [post]);

  if (post === null) return <NotFound />;

  return (
    <article className="mx-auto w-full max-w-3xl px-4 pt-8">
      <VStack gap={6}>
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/blog">Journal</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{post?.title || "…"}</BreadcrumbItem>
        </Breadcrumbs>
        {!post ? (
          <VStack gap={4}>
            <Skeleton height={56} />
            <Skeleton height={360} />
          </VStack>
        ) : (
          <>
            <VStack gap={3}>
              <Heading level={1} type="display-2" textWrap="balance">
                {post.title}
              </Heading>
              <Text color="secondary">
                {post.author} · {shortDate(post.published_at)} · {readingTime(post.content)} min read
              </Text>
              {post.tags?.length > 0 && (
                <HStack gap={1} wrap="wrap">
                  {post.tags.map((t) => (
                    <Token key={t} label={t} size="sm" />
                  ))}
                </HStack>
              )}
            </VStack>
            {post.cover_url && (
              <img src={post.cover_url} alt="" className="aspect-[16/9] w-full rounded bg-muted object-cover" />
            )}
            {post.excerpt && (
              <Text type="large" color="secondary">
                {post.excerpt}
              </Text>
            )}
            <Markdown headingLevelStart={2} contentWidth="100%">
              {post.content}
            </Markdown>
            <Divider />
            <HStack justify="between" wrap="wrap" gap={3}>
              <Button label="← All stories" variant="ghost" href="/blog" />
              <Button label="Shop the cookies" variant="primary" href="/shop" />
            </HStack>
          </>
        )}
      </VStack>
    </article>
  );
}
