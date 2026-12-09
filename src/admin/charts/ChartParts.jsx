import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { HStack, VStack } from "@astryxdesign/core/Stack";


export function Swatch({ color }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-2.5 shrink-0 rounded-sm"
      style={{ background: color }}
    />
  );
}

export function Legend({ items }) {
  return (
    <HStack gap={4} wrap="wrap">
      {items.map((i) => (
        <HStack key={i.label} gap={2} align="center">
          <Swatch color={i.color} />
          <Text type="supporting" color="secondary">
            {i.label}
          </Text>
        </HStack>
      ))}
    </HStack>
  );
}

/** Recharts tooltip rendered as an Astryx card. */
export function ChartTooltip({ active, payload, label, format = (v) => v, labelFormat = (l) => l }) {
  if (!active || !payload?.length) return null;
  return (
    <Card padding={3} elevation="med">
      <VStack gap={1}>
        <Text type="supporting" color="secondary">
          {labelFormat(label)}
        </Text>
        {payload.map((entry) => (
          <HStack key={entry.dataKey} gap={2} align="center">
            <Swatch color={entry.color || entry.fill || entry.stroke} />
            <Text type="supporting">
              {entry.name}: <Text weight="semibold" type="supporting">{format(entry.value)}</Text>
            </Text>
          </HStack>
        ))}
      </VStack>
    </Card>
  );
}
