import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack } from "@astryxdesign/core/Stack";
import {
  FacebookIcon,
  InstagramIcon,
  MessengerIcon,
  TikTokIcon,
} from "../../components/BrandIcons";
import { messengerLink } from "../../lib/facebook";
import { useStore } from "../StoreContext";
import { track } from "../../lib/api/analytics";

export function SocialLinks({ size = "md" }) {
  const { settings } = useStore();
  const links = [
    settings.facebook_page && {
      label: "Facebook",
      href: settings.facebook_page,
      icon: FacebookIcon,
    },
    settings.messenger_username && {
      label: "Message us on Messenger",
      href: messengerLink(settings.messenger_username),
      icon: MessengerIcon,
    },
    settings.instagram && {
      label: "Instagram",
      href: settings.instagram,
      icon: InstagramIcon,
    },
    settings.tiktok && {
      label: "TikTok",
      href: settings.tiktok,
      icon: TikTokIcon,
    },
  ].filter(Boolean);

  return (
    <HStack gap={1}>
      {links.map((l) => (
        <IconButton
          key={l.label}
          label={l.label}
          tooltip={l.label}
          variant="ghost"
          size={size}
          icon={<Icon icon={l.icon} size="sm" />}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => l.icon === MessengerIcon && track("messenger_click")}
        />
      ))}
    </HStack>
  );
}
