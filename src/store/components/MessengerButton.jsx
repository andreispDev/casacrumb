import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { MessengerIcon } from "../../components/BrandIcons";
import { messengerLink } from "../../lib/facebook";
import { useStore } from "../StoreContext";
import { track } from "../../lib/api/analytics";

/** Floating "Message us" button that opens a Messenger chat with the page. */
export function MessengerButton() {
  const { settings } = useStore();
  if (!settings.messenger_username) return null;
  return (
    <span className="fixed bottom-5 right-5 z-30">
      <Button
        label="Message us"
        variant="primary"
        size="lg"
        elevation="high"
        icon={<Icon icon={MessengerIcon} size="sm" />}
        href={messengerLink(settings.messenger_username, "Hi Casa Crumb! I have a question.")}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("messenger_click")}
      />
    </span>
  );
}
