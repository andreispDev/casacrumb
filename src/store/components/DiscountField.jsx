import { useState } from "react";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { describeDiscount } from "../../lib/api/discounts";
import { useStore } from "../StoreContext";

/**
 * Discount code box for the order summary. It lives inside the checkout
 * form, so Enter applies the code instead of placing the order.
 */
export function DiscountField() {
  const { discount, discountIssue, applyDiscount, removeDiscount } = useStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isChecking, setChecking] = useState(false);

  const apply = async () => {
    setChecking(true);
    setError("");
    try {
      await applyDiscount(code);
      setCode("");
    } catch (e) {
      setError(e.message || "We couldn't check that code.");
    } finally {
      setChecking(false);
    }
  };

  if (discount) {
    return (
      <VStack gap={1}>
        <HStack justify="between" align="center" gap={2}>
          <span className="cc-label text-caramel-deep">
            {discount.code}, {describeDiscount(discount)}
          </span>
          <button
            type="button"
            className="cc-label cc-link min-h-11 cursor-pointer border-0 bg-transparent p-0 text-primary"
            onClick={removeDiscount}
          >
            Remove
          </button>
        </HStack>
        {discountIssue && (
          <Text type="supporting" color="secondary">
            {discountIssue}
          </Text>
        )}
      </VStack>
    );
  }

  return (
    <HStack gap={2} align="start">
      <TextInput
        label="Discount code"
        isLabelHidden
        placeholder="Discount code"
        value={code}
        onChange={(v) => {
          setCode(v.toUpperCase());
          setError("");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (code.trim()) apply();
          }
        }}
        autoComplete="off"
        width="100%"
        status={error ? { type: "error", message: error } : undefined}
      />
      <span className="shrink-0">
        <Button
          type="button"
          label="Apply"
          onClick={apply}
          isLoading={isChecking}
          isDisabled={!code.trim()}
        />
      </span>
    </HStack>
  );
}
