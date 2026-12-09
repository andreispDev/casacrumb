import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { HStack, VStack } from "@astryxdesign/core/Stack";

export function PageHeader({ title, description, actions }) {
  return (
    <HStack justify="between" align="end" wrap="wrap" gap={3}>
      <VStack gap={1}>
        <Heading level={1}>{title}</Heading>
        {description && <Text color="secondary">{description}</Text>}
      </VStack>
      {actions && (
        <HStack gap={2} wrap="wrap">
          {actions}
        </HStack>
      )}
    </HStack>
  );
}
