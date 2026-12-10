import { useNavigate } from "react-router-dom";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Bell, Mail,
  MessageSquareQuote, PackageMinus, ShoppingCart } from "lucide-react";
import { dateTime } from "../../lib/format";

const ICONS = { order: ShoppingCart, low_stock: PackageMinus, subscriber: Mail, review: MessageSquareQuote, system: Bell };

export function NotificationList({ items, onRead, onNavigate }) {
  const navigate = useNavigate();
  if (items.length === 0) {
    return (
      <EmptyState
        isCompact
        icon={<Icon icon={Bell} />}
        title="You're all caught up"
        description="New orders and stock alerts will show up here."
      />
    );
  }
  return (
    <VStack gap={0}>
      {items.map((n) => (
        <button
          key={n.id}
          type="button"
          onClick={() => {
            onRead(n.id);
            onNavigate?.();
            if (n.link) navigate(n.link);
          }}
          className={`w-full cursor-pointer rounded-md border-0 px-3 py-3 text-left hover:bg-muted ${
            n.is_read ? "bg-transparent" : "bg-accent-muted"
          }`}
        >
          <HStack gap={3} align="start">
            <Icon icon={ICONS[n.type] || Bell} size="sm" color={n.is_read ? "secondary" : "accent"} />
            <VStack gap={0.5} width="100%">
              <Text weight={n.is_read ? "normal" : "semibold"}>{n.title}</Text>
              {n.body && (
                <Text type="supporting" color="secondary">
                  {n.body}
                </Text>
              )}
              <Text type="supporting" color="secondary">
                {dateTime(n.created_at)}
              </Text>
            </VStack>
            {!n.is_read && <StatusDot variant="accent" label="Unread" />}
          </HStack>
        </button>
      ))}
    </VStack>
  );
}
