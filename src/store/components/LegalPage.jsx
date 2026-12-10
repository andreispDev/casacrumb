import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/Stack";

/** Shared frame for the policies, privacy and terms pages. */
export function LegalPage({ label, title, intro, updated, children }) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pt-10 md:pt-16">
      <VStack gap={10}>
        <VStack gap={3}>
          <span className="cc-label">{label}</span>
          <Heading level={1} type="display-2">
            {title}
          </Heading>
          {intro && <Text color="secondary">{intro}</Text>}
          {updated && (
            <Text type="supporting" color="secondary">
              Last updated {updated}
            </Text>
          )}
        </VStack>
        {children}
      </VStack>
    </article>
  );
}

export function Topic({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28">
      <VStack gap={3}>
        <Heading level={2}>{title}</Heading>
        {children}
      </VStack>
    </section>
  );
}

export function Rules({ items }) {
  return (
    <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
      {items.map((t) => (
        <li key={typeof t === "string" ? t : t.key}>
          <Text>{t}</Text>
        </li>
      ))}
    </ul>
  );
}
