import { Link as RouterLink } from "react-router-dom";
import { Text } from "@astryxdesign/core/Text";
import { useStore } from "../StoreContext";
import { usePageMeta } from "../../lib/usePageMeta";
import { peso } from "../../lib/format";
import { LegalPage, Rules, Topic } from "../components/LegalPage";

const linkClass = "text-primary underline underline-offset-4";

export default function Terms() {
  const { settings } = useStore();
  usePageMeta({
    title: "Terms of sale",
    description:
      "The terms for ordering from Casa Crumb: orders, prices, payment, discount codes, reviews and allergens.",
  });

  return (
    <LegalPage
      label="Terms"
      title="Terms of sale"
      intro={`These terms apply when you order from ${settings.store_name}, a home bakery in Lipa City that delivers in Batangas.`}
      updated="December 11, 2026"
    >
      <Topic id="orders" title="Orders">
        <Rules
          items={[
            `Every order is at least ${settings.min_order_cookies ?? 6} cookies and is baked to order.`,
            "Your order is accepted once we confirm it on Messenger or by text. We may decline an order, for example when a day is full or a town is outside our delivery area, and we'll tell you why.",
            "Please check your address and delivery day before you order. We deliver to the address you give us.",
          ]}
        />
      </Topic>

      <Topic id="prices" title="Prices and payment">
        <Rules
          items={[
            "Prices are in Philippine pesos. Checkout shows the full amount, delivery included, before you place the order, and that is what you pay.",
            "We may change prices for future orders, never for one already placed.",
            `GCash orders must be paid within ${settings.gcash_pay_hours ?? 12} hours or they're cancelled. Cash on delivery is available up to ${peso(settings.cod_max ?? 2000)}.`,
            "Discount codes take money off the cookies, not delivery. One code per order. Codes have no cash value and may end at any time.",
          ]}
        />
      </Topic>

      <Topic id="changes" title="Cancelling and damaged boxes">
        <Text>
          Cancellations, refunds and replacements follow our{" "}
          <RouterLink to="/policies#cancellation" className={linkClass}>
            ordering policies
          </RouterLink>
          .
        </Text>
      </Topic>

      <Topic id="allergens" title="Allergens">
        <Text>
          Our kitchen uses wheat, eggs, milk and nuts, and any cookie may
          contain traces of them. Tell us about allergies before you order. If
          you're unsure, ask us first.
        </Text>
      </Topic>

      <Topic id="reviews" title="Reviews you send">
        <Text>
          Reviews must be honest and about our cookies or service. We don't
          publish reviews that are offensive, share someone's private details or
          advertise something else. By sending a review, you let us show it on
          this site.
        </Text>
      </Topic>

      <Topic id="content" title="Our photos and words">
        <Text>
          The Casa Crumb name, logo, photos and text belong to{" "}
          {settings.store_name}. Please ask before using them.
        </Text>
      </Topic>

      <Topic id="law" title="Changes and law">
        <Text>
          We may update these terms. The version on this page when you order is
          the one that applies. These terms follow Philippine law. How we handle
          your details is in our{" "}
          <RouterLink to="/privacy" className={linkClass}>
            privacy policy
          </RouterLink>
          .
        </Text>
      </Topic>
    </LegalPage>
  );
}
