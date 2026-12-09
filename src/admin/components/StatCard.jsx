import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";

export function StatCard({ label, value, hint, icon, children }) {
  return (
    <Card>
      <VStack gap={2}>
        <HStack justify="between" align="center">
          <Text type="supporting" color="secondary" weight="medium">
            {label}
          </Text>
          {icon && <Icon icon={icon} size="sm" color="secondary" />}
        </HStack>
        <Heading level={2} accessibilityLevel={3}>
          {value}
        </Heading>
        {hint && (
          <Text type="supporting" color="secondary">
            {hint}
          </Text>
        )}
        {children}
      </VStack>
    </Card>
  );
}
