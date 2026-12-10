import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { usePageMeta } from "../../lib/usePageMeta";

export default function NotFound() {
  usePageMeta({ title: "Page not found", noindex: true });
  return (
    <section className="mx-auto max-w-xl px-4 py-24">
      <EmptyState
        headingLevel={1}
        title="This page crumbled"
        description="We couldn't find what you were looking for."
        actions={<Button label="Back to the shop" variant="primary" href="/shop" />}
      />
    </section>
  );
}
