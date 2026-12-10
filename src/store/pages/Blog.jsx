import { useEffect, useState } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { VStack } from "@astryxdesign/core/Stack";
import { listPosts } from "../../lib/api/blog";
import { PostCard } from "../components/PostCard";
import { usePageMeta } from "../../lib/usePageMeta";

export default function Blog() {
  usePageMeta({
    title: "Journal",
    description: "Baking notes, new flavours and behind-the-scenes stories from the Casa Crumb kitchen in Lipa City.",
  });
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    listPosts().then(setPosts).catch(() => setPosts([]));
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-10">
      <VStack gap={8}>
        <VStack gap={2}>
          <Text type="label" color="accent" weight="semibold">
            The Casa Crumb journal
          </Text>
          <Heading level={1} type="display-2">
            Stories from our kitchen
          </Heading>
          <Text type="large" color="secondary">
            New flavors, baking notes and the people behind every batch.
          </Text>
        </VStack>
        {posts === null ? (
          <Grid columns={{ minWidth: 300 }} gap={5}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={360} />
            ))}
          </Grid>
        ) : posts.length === 0 ? (
          <EmptyState title="No stories yet" description="Check back soon — the oven is warming up." />
        ) : (
          <Grid columns={{ minWidth: 300 }} gap={5}>
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </Grid>
        )}
      </VStack>
    </section>
  );
}
