import { useOutletContext } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { VStack } from "@astryxdesign/core/Stack";
import { PageHeader } from "../components/PageHeader";
import { NotificationList } from "../components/NotificationList";

export default function Notifications() {
  const { notifications } = useOutletContext();
  const { items, unread, read, readAll } = notifications;
  return (
    <VStack gap={6}>
      <PageHeader
        title="Notifications"
        description="New orders, low stock and new subscribers, as they happen."
        actions={<Button label="Mark all read" isDisabled={!unread} onClick={readAll} />}
      />
      <Card padding={2}>
        <NotificationList items={items} onRead={read} />
      </Card>
    </VStack>
  );
}
