import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { VStack } from "@astryxdesign/core/Stack";
import { useStore } from "../StoreContext";
import { zonesFrom } from "../../lib/zones";
import { peso } from "../../lib/format";
import { messengerLink } from "../../lib/facebook";
import { usePageMeta } from "../../lib/usePageMeta";

/** Every number below comes from admin Settings, so the policies never go stale. */
const TOPICS = [
  { id: "ordering", title: "Ordering" },
  { id: "delivery", title: "Delivery" },
  { id: "payment", title: "Payment" },
  { id: "cancellation", title: "Cancelling an order" },
  { id: "damaged", title: "Damaged boxes" },
  { id: "allergens", title: "Allergens" },
  { id: "privacy", title: "Your details" },
];

function Topic({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28">
      <VStack gap={3}>
        <Heading level={2}>{title}</Heading>
        {children}
      </VStack>
    </section>
  );
}

function Rules({ items }) {
  return (
    <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
      {items.map((t) => (
        <li key={t}>
          <Text>{t}</Text>
        </li>
      ))}
    </ul>
  );
}

export default function Policies() {
  const { settings } = useStore();
  const { hash } = useLocation();

  usePageMeta({
    title: "Ordering, delivery and cancellation policies",
    description: "How ordering works at Casa Crumb: delivery fees by town, GCash and cash on delivery, free cancellation, and replacements for damaged boxes.",
  });

  // Jump to a topic when the page opens on a link like /policies#cancellation.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const minCookies = settings.min_order_cookies ?? 6;
  const lead = settings.lead_days ?? 2;
  const freeFrom = Number(settings.free_delivery_min) || 0;
  const payHours = settings.gcash_pay_hours ?? 12;
  const cancelDays = settings.cancel_days_before ?? 2;
  const zones = zonesFrom(settings).filter((z) => z.is_active !== false);
  const messenger = messengerLink(settings.messenger_username);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 pt-10 md:pt-16">
      <VStack gap={10}>
        <VStack gap={3}>
          <span className="cc-label">Policies</span>
          <Heading level={1} type="display-2">
            How ordering works
          </Heading>
          <Text color="secondary">
            Every box is baked to order, so we plan each oven day ahead. Here's
            what to expect from order to doorstep.
          </Text>
          <nav aria-label="Policy topics">
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
              {TOPICS.map((t) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    className="cc-label cc-link text-primary"
                  >
                    {t.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </VStack>

        <Topic id="ordering" title="Ordering">
          <Rules
            items={[
              `The smallest order is ${minCookies} cookies. Mix any flavours you like.`,
              `Order at least ${lead} days before your delivery day. We bake the day before we deliver.`,
              "Each oven day has a set number of cookies. When a day is full or we're not baking, it can't be picked at checkout.",
              "We confirm every order on Messenger or by text before we bake.",
            ]}
          />
        </Topic>

        <Topic id="delivery" title="Delivery">
          <Text>
            We deliver anywhere in Batangas. The fee depends on your town:
          </Text>
          <ul className="m-0 flex list-none flex-col p-0">
            {zones.map((z) => (
              <li
                key={z.id ?? z.name}
                className="flex items-baseline justify-between gap-4 border-b border-border py-3"
              >
                <VStack gap={0.5}>
                  <Text weight="medium">{z.name}</Text>
                  <Text type="supporting" color="secondary">
                    {z.towns.join(", ")}
                  </Text>
                </VStack>
                <Text hasTabularNumbers weight="medium">
                  {peso(z.fee)}
                </Text>
              </li>
            ))}
          </ul>
          {freeFrom > 0 && (
            <Text>
              Orders of {peso(freeFrom)} or more in cookies ship free
              {zones.some((z) => z.free_rule === "discount")
                ? ", except in zones farther out, which get money off the fee instead"
                : ""}
              . Checkout shows the exact fee before you pay.
            </Text>
          )}
          <Text>
            Please have someone at the address on your delivery day. If the
            rider can't reach you, we'll message you to arrange it.
          </Text>
        </Topic>

        <Topic id="payment" title="Payment">
          <Rules
            items={[
              `GCash: pay after you order and send us the 13-digit reference number. Unpaid orders are cancelled after ${payHours} hours, and the bake slot opens up again.`,
              `Cash on delivery: pay the rider. It's available for orders up to ${peso(settings.cod_max ?? 2000)}.`,
              "Discount codes take money off the cookies, not the delivery fee. One code per order.",
            ]}
          />
        </Topic>

        <Topic id="cancellation" title="Cancelling an order">
          <Rules
            items={[
              `Cancel free until 11:59 PM, ${cancelDays} ${cancelDays === 1 ? "day" : "days"} before your delivery day. Use the link in your order confirmation.`,
              "If you already paid by GCash, we send the full amount back to your GCash.",
              "After that we've bought ingredients and set your slot, so the order can't be cancelled. Message us and we'll see what we can do, like moving the day.",
            ]}
          />
        </Topic>

        <Topic id="damaged" title="Damaged boxes">
          <Rules
            items={[
              "If your cookies arrive crushed or broken, send a photo of the box on Messenger within 24 hours of delivery.",
              "We'll bake a free replacement and deliver it on a day that suits you. We replace rather than refund.",
            ]}
          />
        </Topic>

        <Topic id="allergens" title="Allergens">
          <Text>
            Our cookies are made with wheat flour, butter, eggs and milk, and
            some contain nuts. Everything is baked in one kitchen, so any cookie
            may contain traces of nuts. Ask us before ordering if you have an
            allergy.
          </Text>
        </Topic>

        <Topic id="privacy" title="Your details">
          <Text>
            We ask for your name, mobile number and address to deliver your
            order, and your email only if you want a receipt. We use them to
            bake, deliver and reach you about your order, and never sell or
            share them. Message us to have your details deleted.
          </Text>
          <Text>
            The full details are in our{" "}
            <Link href="/privacy">privacy policy</Link>.
          </Text>
        </Topic>

        <Divider />
        <Text color="secondary">
          Questions? Message us on{" "}
          <Link href={messenger} target="_blank" rel="noreferrer">
            Messenger
          </Link>{" "}
          or email{" "}
          <Link href={`mailto:${settings.contact_email}`}>
            {settings.contact_email}
          </Link>
          .
        </Text>
      </VStack>
    </article>
  );
}
