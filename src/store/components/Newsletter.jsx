import { useState } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { VStack, HStack } from "@astryxdesign/core/Stack";

/** Email sign-up. `onSubscribe(email)` saves it; without one it only confirms. */
export function Newsletter({ onSubscribe, isCompact = false }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | saving | done | error
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setState("error");
      setMessage("Enter a valid email address.");
      return;
    }
    setState("saving");
    try {
      await onSubscribe?.(email);
      setState("done");
      setMessage("You're on the list. Watch your inbox for fresh drops.");
      setEmail("");
    } catch (err) {
      setState("error");
      setMessage(err.message || "Something went wrong. Try again.");
    }
  };

  const form = (
    <form onSubmit={submit} className="w-full max-w-md">
      <HStack gap={2} align="start">
        <TextInput
          label="Email address"
          isLabelHidden
          type="email"
          placeholder="you@email.com"
          value={email}
          onChange={setEmail}
          width="100%"
          size="lg"
          status={state === "error" ? { type: "error", message } : undefined}
        />
        <span className="shrink-0">
          <Button
            type="submit"
            label="Subscribe"
            size="lg"
            variant="primary"
            isLoading={state === "saving"}
          />
        </span>
      </HStack>
    </form>
  );

  if (isCompact) {
    return (
      <VStack gap={3}>
        <Heading level={2} type="display-3">
          Be first to the next batch
        </Heading>
        <Text color="secondary">
          New flavours and seasonal drops. No spam, just cookies.
        </Text>
        {form}
        {state === "done" && (
          <Text color="accent" weight="medium">
            {message}
          </Text>
        )}
      </VStack>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <span className="block border-y border-border py-14">
        <VStack gap={5} align="center">
          <Heading level={2} type="display-2" justify="center">
            Be first to the next batch
          </Heading>
          <Text type="large" color="secondary" justify="center">
            New flavors, seasonal drops and members-only offers — no spam, just
            cookies.
          </Text>
          <form onSubmit={submit} className="w-full max-w-md">
            <HStack gap={2} align="end">
              <TextInput
                label="Email address"
                isLabelHidden
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={setEmail}
                width="100%"
                size="lg"
                status={
                  state === "error" ? { type: "error", message } : undefined
                }
              />
              <span className="shrink-0">
                <Button
                  type="submit"
                  label="Subscribe"
                  size="lg"
                  variant="primary"
                  isLoading={state === "saving"}
                />
              </span>
            </HStack>
          </form>
          {state === "done" && (
            <Text color="accent" weight="medium">
              {message}
            </Text>
          )}
        </VStack>
      </span>
    </section>
  );
}
