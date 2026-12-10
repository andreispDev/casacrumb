import { Link as RouterLink } from "react-router-dom";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { useStore } from "../StoreContext";
import { usePageMeta } from "../../lib/usePageMeta";
import { LegalPage, Rules, Topic } from "../components/LegalPage";
import { openCookieChoice } from "../../lib/consent";

export default function Privacy() {
  const { settings } = useStore();
  usePageMeta({
    title: "Privacy policy",
    description:
      "What Casa Crumb collects when you order, review or sign up, why, and how to have it deleted.",
  });
  const email = settings.contact_email;

  return (
    <LegalPage
      label="Privacy"
      title="Your details, and what we do with them"
      intro="We only collect what we need to bake, deliver and run a small shop. We never sell it."
      updated="December 11, 2026"
    >
      <Topic id="orders" title="When you order">
        <Rules
          items={[
            "Your name, mobile number, delivery address, town, delivery day and any notes for the baker. We use them to bake your order, deliver it and contact you about it.",
            "Your email, only if you give it, to send your receipt.",
            "How you pay. For GCash, the 13-digit reference number you send us, so we can match your payment. We never see your GCash PIN or card details.",
          ]}
        />
      </Topic>

      <Topic id="reviews" title="Reviews and the newsletter">
        <Rules
          items={[
            "A review keeps your name, town, star rating and what you wrote. Once we approve it, anyone visiting the site can read it.",
            "The newsletter keeps only your email address. Message us to be taken off the list.",
          ]}
        />
      </Topic>

      <Topic id="statistics" title="Visit statistics">
        <Text>
          Only if you accept, we count how the shop is used: the pages you open,
          actions like adding a cookie to your bag or starting checkout, whether
          you're on a phone, tablet or computer, and the website that linked you
          here. These are tied to a random ID that ends when you close the tab.
          There are no ad networks and no tracking across other websites.
        </Text>
        <span className="block">
          <button
            type="button"
            onClick={openCookieChoice}
            className="cc-label cc-link min-h-11 cursor-pointer border-0 bg-transparent p-0 text-primary"
          >
            Change your choice
          </button>
        </span>
      </Topic>

      <Topic id="browser" title="What stays in your browser">
        <Text>
          Your bag, the town you picked, a discount code you applied and your
          statistics choice are saved in your own browser so they're still there
          next time. They're not sent to us unless you place an order.
        </Text>
      </Topic>

      <Topic id="others" title="Services we use">
        <Rules
          items={[
            "Supabase stores the shop's data: orders, reviews, sign-ups and statistics.",
            "Google Fonts supplies the site's lettering, so your browser downloads fonts from Google, which sees your IP address.",
            "Some photos load from Unsplash.",
            "Facebook and Messenger links take you to Facebook, where its own privacy policy applies.",
          ]}
        />
      </Topic>

      <Topic id="rights" title="Your rights">
        <Text>
          Under the Philippine Data Privacy Act of 2012, you can ask to see the
          details we hold about you, correct them, or have them deleted. We keep
          order records only as long as we need them to run the shop and meet
          legal requirements.
        </Text>
        <Text>
          Email <Link href={`mailto:${email}`}>{email}</Link> or message us on
          Messenger. See also our{" "}
          <RouterLink
            to="/terms"
            className="text-primary underline underline-offset-4"
          >
            terms
          </RouterLink>
          .
        </Text>
      </Topic>
    </LegalPage>
  );
}
