import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { HStack } from "@astryxdesign/core/Stack";
import { Minus, Plus } from "lucide-react";

/** − n + control for a bag line. Going below 1 removes the line. */
export function QuantityStepper({ label, value, onChange, max = 99 }) {
  return (
    <HStack gap={2} align="center">
      <IconButton
        label={value === 1 ? `Remove ${label}` : `One less ${label}`}
        size="sm"
        icon={<Icon icon={Minus} size="sm" />}
        onClick={() => onChange(value - 1)}
      />
      <span className="min-w-8 text-center" aria-live="polite">
        <Text weight="semibold" hasTabularNumbers>
          {value}
        </Text>
      </span>
      <IconButton
        label={`One more ${label}`}
        size="sm"
        icon={<Icon icon={Plus} size="sm" />}
        isDisabled={value >= max}
        onClick={() => onChange(value + 1)}
      />
    </HStack>
  );
}
