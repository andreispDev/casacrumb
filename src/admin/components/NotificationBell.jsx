import { useState } from "react";
import { Popover } from "@astryxdesign/core/Popover";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading } from "@astryxdesign/core/Heading";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Bell } from "lucide-react";
import { NotificationList } from "./NotificationList";

export function NotificationBell({ notifications }) {
  const [isOpen, setOpen] = useState(false);
  const { items, unread, read, readAll } = notifications;

  return (
    <span className="relative inline-flex">
      <Popover
        isOpen={isOpen}
        onOpenChange={setOpen}
        placement="below"
        alignment="end"
        width={360}
        label="Notifications"
        content={
          <VStack gap={2}>
            <HStack justify="between" align="center">
              <Heading level={2} accessibilityLevel={2}>
                Notifications
              </Heading>
              {unread > 0 && <Button label="Mark all read" size="sm" variant="ghost" onClick={readAll} />}
            </HStack>
            <VStack gap={0} isScrollable height={Math.min(420, Math.max(120, items.slice(0, 8).length * 104))}>
              <NotificationList items={items.slice(0, 8)} onRead={read} onNavigate={() => setOpen(false)} />
            </VStack>
            <Divider />
            <Button
              label="See all notifications"
              variant="ghost"
              href="/admin/notifications"
              onClick={() => setOpen(false)}
            />
          </VStack>
        }
      >
        <IconButton
          label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          variant="ghost"
          icon={<Icon icon={Bell} size="sm" />}
        />
      </Popover>
      {unread > 0 && (
        <span className="pointer-events-none absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-error px-1 text-[0.625rem] font-semibold leading-4 text-on-error">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </span>
  );
}
