import { useEffect, useState } from "react";
import { track } from "../../lib/api/analytics";
import { useNavigate } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { Selector } from "@astryxdesign/core/Selector";
import { townOptions } from "../../lib/zones";
import {
  bakeDayFor,
  dateProblem,
  deliveryDays,
  longDate,
  weekdayName,
} from "../../lib/schedule";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import {
  bookedCookies,
  paymentProblem,
  placeOrder,
  PAYMENT_METHODS,
} from "../../lib/api/orders";
import { peso } from "../../lib/format";
import { useStore } from "../StoreContext";
import { DiscountField } from "../components/DiscountField";
import { usePageMeta } from "../../lib/usePageMeta";
import { SpamTrap, useSpamGuard } from "../../components/SpamTrap";

const PAYMENT_HINTS = {
  gcash:
    "Pay after you order and send us the reference number. Unpaid orders are cancelled after 12 hours.",
  cod: "Pay the rider in cash. We'll call or message to confirm before we bake.",
};

const DAY_NOTE = {
  open: (d) => `Baked ${weekdayName(bakeDayFor(d.date))}`,
  almost_full: (d) => `Almost full, ${d.left} cookies left`,
  full: () => "Fully booked",
  closed: () => "Not baking this day",
};

export default function Checkout() {
  const guard = useSpamGuard(2000);
  usePageMeta({ title: "Checkout", noindex: true });
  const store = useStore();
  const {
    cart,
    subtotal,
    delivery,
    deliveryFee,
    total,
    clearCart,
    settings,
    town,
    setTown,
  } = store;
  const towns = townOptions(settings).map(({ town: t, zone }) => ({
    value: t,
    label: `${t} (${peso(zone.fee)} delivery)`,
  }));
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
    delivery_date: "",
  });
  const [paymentChoice, setPayment] = useState("gcash");
  const codIssue = paymentProblem("cod", total, settings);
  // If the bag grows past the cash-on-delivery limit, fall back to GCash.
  const payment = paymentChoice === "cod" && codIssue ? "gcash" : paymentChoice;
  const [booked, setBooked] = useState({});
  const cookies = cart.reduce((n, i) => n + i.quantity, 0);
  const days = deliveryDays(settings, booked);
  const dayOptions = days.map((d) => ({
    value: d.date,
    label: longDate(d.date),
    description: DAY_NOTE[d.state](d),
    disabled: d.state === "full" || d.state === "closed" || d.left < cookies,
  }));
  const deliveryDate = dayOptions.some(
    (o) => o.value === form.delivery_date && !o.disabled,
  )
    ? form.delivery_date
    : dayOptions.find((o) => !o.disabled)?.value || "";

  useEffect(() => {
    bookedCookies()
      .then(setBooked)
      .catch(() => {});
  }, []);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isPlacing, setPlacing] = useState(false);

  useEffect(() => {
    if (cart.length) track("checkout_start", { value: total });
    // Track once per visit to the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));
  const err = (field) =>
    errors[field] ? { type: "error", message: errors[field] } : undefined;

  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          headingLevel={1}
          title="Your bag is empty"
          description="Add a few cookies before checking out."
          actions={
            <Button label="Shop cookies" variant="primary" href="/shop" />
          }
        />
      </section>
    );
  }

  if (store.cookiesShort > 0) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          headingLevel={1}
          title={`Add ${store.cookiesShort} more ${store.cookiesShort === 1 ? "cookie" : "cookies"} to check out`}
          description={`Orders start at ${store.minCookies} cookies, any mix of flavours.`}
          actions={
            <Button label="Shop cookies" variant="primary" href="/shop" />
          }
        />
      </section>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (guard.isBot()) {
      setSubmitError("Please check your details and try again.");
      return;
    }
    const next = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim()))
      next.phone = "Enter a valid mobile number.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email))
      next.email = "Enter a valid email.";
    const dayIssue = dateProblem(deliveryDate, cookies, settings, booked);
    if (dayIssue) next.delivery_date = dayIssue;
    if (!delivery.zone)
      next.town = "Choose your town. We deliver anywhere in Batangas.";
    if (form.address.trim().length < 8)
      next.address = "Enter your house number, street and barangay.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setPlacing(true);
    setSubmitError("");
    try {
      const customer = { ...form, town, delivery_date: deliveryDate };
      const discount_code = store.discountOff > 0 ? store.discount.code : "";
      const order = await placeOrder({
        customer,
        items: cart,
        payment_method: payment,
        discount_code,
      });
      track("purchase", { value: order.total });
      const receipt = {
        ...order,
        customer,
        payment_method: payment,
        cart,
        subtotal,
        deliveryFee,
        discountCode: discount_code,
        discountOff: store.discountOff,
      };
      sessionStorage.setItem("casacrumb:last-order", JSON.stringify(receipt));
      clearCart();
      navigate(`/order/${order.order_number}`, { state: receipt });
    } catch (e2) {
      setSubmitError(
        e2.message || "We couldn't place your order. Please try again.",
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-10">
      <form onSubmit={submit} className="relative">
        <SpamTrap guard={guard} />
        <VStack gap={6}>
          <Heading level={1} type="display-2">
            Checkout
          </Heading>
          {submitError && (
            <Banner status="error" title={submitError} collapsible={false} />
          )}
          <section className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
            <VStack gap={6}>
              <Card padding={6}>
                <VStack gap={4}>
                  <Heading level={2}>Delivery details</Heading>
                  <section className="grid gap-4 sm:grid-cols-2">
                    <TextInput
                      label="Full name"
                      autoComplete="name"
                      value={form.name}
                      onChange={set("name")}
                      isRequired
                      width="100%"
                      status={err("name")}
                    />
                    <TextInput
                      label="Mobile number"
                      type="tel"
                      autoComplete="tel"
                      placeholder="0917 123 4567"
                      value={form.phone}
                      onChange={set("phone")}
                      isRequired
                      width="100%"
                      status={err("phone")}
                    />
                  </section>
                  <TextInput
                    label="Email"
                    type="email"
                    autoComplete="email"
                    description="For your receipt."
                    value={form.email}
                    onChange={set("email")}
                    isOptional
                    width="100%"
                    status={err("email")}
                  />
                  <Selector
                    label="Town or city"
                    description="We deliver anywhere in Batangas. The fee depends on your town."
                    placeholder="Choose your town"
                    options={towns}
                    value={town || null}
                    onChange={(v) => setTown(v || "")}
                    hasSearch
                    width="100%"
                    status={err("town")}
                  />
                  <TextArea
                    label="Street address"
                    autoComplete="street-address"
                    placeholder="House no., street, barangay"
                    value={form.address}
                    onChange={set("address")}
                    rows={3}
                    isRequired
                    width="100%"
                    status={err("address")}
                  />
                  <Selector
                    label="Delivery day"
                    description={`We bake the day before. Order at least ${settings.lead_days ?? 2} days ahead.`}
                    placeholder="Choose a day"
                    options={dayOptions}
                    value={deliveryDate || null}
                    onChange={(v) => set("delivery_date")(v || "")}
                    width="100%"
                    status={err("delivery_date")}
                  />
                  <TextArea
                    label="Notes for the baker"
                    placeholder="Gift message, allergies, gate code…"
                    value={form.notes}
                    onChange={set("notes")}
                    rows={2}
                    isOptional
                    width="100%"
                  />
                </VStack>
              </Card>
              <Card padding={6}>
                <VStack gap={4}>
                  <Heading level={2}>Payment</Heading>
                  <RadioList
                    label="Payment method"
                    isLabelHidden
                    value={payment}
                    onChange={setPayment}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <RadioListItem
                        key={m.value}
                        value={m.value}
                        label={m.label}
                        description={
                          m.value === "cod" && codIssue
                            ? codIssue
                            : PAYMENT_HINTS[m.value].replace(
                                "12",
                                String(settings.gcash_pay_hours ?? 12),
                              )
                        }
                        isDisabled={m.value === "cod" && Boolean(codIssue)}
                      />
                    ))}
                  </RadioList>
                </VStack>
              </Card>
            </VStack>

            <Card padding={6} elevation="low">
              <VStack gap={4}>
                <Heading level={2}>Order summary</Heading>
                {cart.map((item) => (
                  <HStack key={item.product_id} gap={3} align="center">
                    <img
                      src={item.image_url}
                      alt=""
                      className="size-14 rounded-md bg-muted object-cover"
                    />
                    <VStack gap={0.5} width="100%">
                      <Text weight="medium">{item.name}</Text>
                      <Text type="supporting" color="secondary">
                        Qty {item.quantity}
                      </Text>
                    </VStack>
                    <Text hasTabularNumbers>
                      {peso(item.price * item.quantity)}
                    </Text>
                  </HStack>
                ))}
                <DiscountField />
                <Divider />
                <HStack justify="between">
                  <Text color="secondary">Subtotal</Text>
                  <Text hasTabularNumbers>{peso(subtotal)}</Text>
                </HStack>
                {store.discountOff > 0 && (
                  <HStack justify="between">
                    <Text color="secondary">
                      Discount ({store.discount.code})
                    </Text>
                    <Text hasTabularNumbers>−{peso(store.discountOff)}</Text>
                  </HStack>
                )}
                <HStack justify="between">
                  <Text color="secondary">
                    {delivery.zone ? `Delivery to ${town}` : "Delivery"}
                  </Text>
                  <Text hasTabularNumbers>
                    {delivery.fee == null
                      ? "Choose a town"
                      : delivery.fee
                        ? peso(delivery.fee)
                        : "Free"}
                  </Text>
                </HStack>
                {delivery.rule === "discount" && (
                  <Text type="supporting" color="secondary">
                    {peso(delivery.zone.discount)} off delivery for orders over{" "}
                    {peso(settings.free_delivery_min)}.
                  </Text>
                )}
                <HStack justify="between">
                  <Text type="large" weight="semibold">
                    Total
                  </Text>
                  <Text type="large" weight="semibold" hasTabularNumbers>
                    {peso(total)}
                  </Text>
                </HStack>
                <Button
                  type="submit"
                  label={`Place order · ${peso(total)}`}
                  variant="primary"
                  size="lg"
                  width="100%"
                  isLoading={isPlacing}
                />
                <Text type="supporting" color="secondary" justify="center">
                  We'll confirm your order on Messenger or by text. Read how{" "}
                  <Link href="/policies#cancellation" type="supporting">
                    cancelling
                  </Link>{" "}
                  and{" "}
                  <Link href="/policies#damaged" type="supporting">
                    damaged boxes
                  </Link>{" "}
                  work.
                </Text>
              </VStack>
            </Card>
          </section>
        </VStack>
      </form>
    </section>
  );
}
