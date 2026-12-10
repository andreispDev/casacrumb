import { useState } from "react";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/Stack";
import { isGcashRef, submitGcashRef } from "../../lib/api/orders";
import { dateTime, peso } from "../../lib/format";

/** GCash: amount, where to send it, the deadline, and the reference box. */
export function GcashPayment({ receipt, settings }) {
  const saved = (() => {
    try {
      return sessionStorage.getItem(`casacrumb:gcash-ref:${receipt.id}`) || "";
    } catch {
      return "";
    }
  })();
  const [ref, setRef] = useState("");
  const [sentRef, setSentRef] = useState(saved);
  const [error, setError] = useState("");
  const [isSending, setSending] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!isGcashRef(ref)) {
      setError("Enter the 13-digit reference number from your GCash receipt.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await submitGcashRef(receipt.id, ref);
      const clean = ref.replace(/\D/g, "");
      try {
        sessionStorage.setItem(`casacrumb:gcash-ref:${receipt.id}`, clean);
      } catch {
        /* ignore */
      }
      setSentRef(clean);
    } catch (err) {
      setError(err.message || "We couldn't save that. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (sentRef) {
    return (
      <VStack gap={2} align="center">
        <span className="cc-label text-caramel-deep">Reference received</span>
        <Text justify="center">
          Thanks! We'll check {sentRef} in GCash and confirm your order shortly.
        </Text>
      </VStack>
    );
  }

  return (
    <VStack gap={4} width="100%">
      <VStack gap={1} align="center">
        <span className="cc-label text-caramel-deep">Pay with GCash</span>
        <span className="cc-serif text-4xl tabular-nums">{peso(receipt.total)}</span>
      </VStack>
      {settings.gcash_number ? (
        <VStack gap={1} align="center">
          <Text justify="center">
            Send to <strong>{settings.gcash_number}</strong>
            {settings.gcash_name ? ` (${settings.gcash_name})` : ""}
          </Text>
        </VStack>
      ) : (
        <Text justify="center" color="secondary">
          We'll message you our GCash number in a few minutes.
        </Text>
      )}
      {receipt.pay_by && (
        <Text type="supporting" color="secondary" justify="center">
          Please pay by {dateTime(receipt.pay_by)}. Unpaid orders are cancelled after that so the
          bake slot can go to someone else.
        </Text>
      )}
      <form onSubmit={send} noValidate>
        <VStack gap={3}>
          <TextInput
            label="GCash reference number"
            description="13 digits, on your GCash receipt after you pay."
            inputMode="numeric"
            placeholder="1234 567 890123"
            value={ref}
            onChange={setRef}
            width="100%"
            status={error ? { type: "error", message: error } : undefined}
          />
          <Button type="submit" label="Send reference" variant="primary" width="100%" isLoading={isSending} />
        </VStack>
      </form>
    </VStack>
  );
}
