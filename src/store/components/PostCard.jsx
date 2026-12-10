import { Link } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/Stack";
import { readingTime } from "../../lib/api/blog";
import { shortDate } from "../../lib/format";

export function PostCard({ post }) {
  return (
    <Card padding={0} elevation="low">
      <Link
        to={`/blog/${post.slug}`}
        className="group block text-primary no-underline"
      >
        <VStack>
          {post.cover_url && (
            <span className="block overflow-hidden rounded-t-lg bg-muted">
              <img
                src={post.cover_url}
                alt=""
                loading="lazy"
                className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </span>
          )}
          <VStack gap={2} padding={5}>
            <Text type="supporting" color="secondary">
              {shortDate(post.published_at || post.created_at)} ·{" "}
              {readingTime(post.content)} min read
            </Text>
            <Heading level={3}>{post.title}</Heading>
            <Text color="secondary" maxLines={3}>
              {post.excerpt}
            </Text>
          </VStack>
        </VStack>
      </Link>
    </Card>
  );
}
