import { useEffect, useRef, useState } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Dialog } from "@astryxdesign/core/Dialog";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { ArrowLeft, ArrowRight, PenLine, Quote, Star } from "lucide-react";
import { listReviews, reviewProblem, reviewStats, submitReview } from "../../lib/api/reviews";
import { DominoText } from "../../components/DominoText";
import { Stars, StarPicker } from "./Stars";
import { SpamTrap, useSpamGuard } from "../../components/SpamTrap";

const SWIPE = 60;

function deckClass(offset) {
  return offset === 0 ? "cc-deck-0" : offset === 1 ? "cc-deck-1" : offset === 2 ? "cc-deck-2" : "cc-deck-x";
}

/** Front card can be swiped left or right; the cards behind follow it up. */
function ReviewDeck({ reviews }) {
  const [current, setCurrent] = useState(0);
  const drag = useRef(null);
  const n = reviews.length;
  const go = (d) => setCurrent((i) => (i + d + n) % n);

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, el: e.currentTarget };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("is-dragging");
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    drag.current.el.style.translate = `${dx}px ${Math.abs(dx) * 0.06}px`;
  };
  const onPointerUp = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    drag.current.el.classList.remove("is-dragging");
    drag.current.el.style.translate = "";
    drag.current = null;
    if (dx <= -SWIPE) go(1);
    else if (dx >= SWIPE) go(-1);
  };

  if (!n) return null;
  return (
    <VStack gap={10}>
      <span className="cc-deck block pb-8" aria-roledescription="carousel" aria-label="Customer reviews">
        {reviews.map((r, i) => {
          const offset = (i - current + n) % n;
          const isFront = offset === 0;
          return (
            <figure
              key={r.id}
              aria-hidden={!isFront}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              className={`${deckClass(offset)} m-0 cursor-grab touch-pan-y select-none rounded-4xl bg-surface p-6 shadow-lg active:cursor-grabbing sm:p-8 ${
                isFront ? "" : "pointer-events-none"
              }`}
              onPointerDown={isFront ? onPointerDown : undefined}
              onPointerMove={isFront ? onPointerMove : undefined}
              onPointerUp={isFront ? onPointerUp : undefined}
              onPointerCancel={isFront ? onPointerUp : undefined}
            >
              <VStack gap={4}>
                <HStack justify="between" align="center" gap={3}>
                  <span className="text-caramel">
                    <Icon icon={Quote} size="lg" color="inherit" />
                  </span>
                  {r.rating ? <Stars value={r.rating} /> : null}
                </HStack>
                <blockquote className="m-0">
                  <span className="cc-serif block text-xl leading-snug sm:text-2xl">{r.body}</span>
                </blockquote>
                <figcaption>
                  <HStack gap={3} align="center">
                    <span
                      aria-hidden="true"
                      className="flex size-10 items-center justify-center rounded-full bg-cream font-semibold text-cocoa"
                    >
                      {r.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <VStack gap={0}>
                      <Text weight="semibold">{r.name}</Text>
                      {r.town && (
                        <Text type="supporting" color="secondary">
                          {r.town}
                        </Text>
                      )}
                    </VStack>
                  </HStack>
                </figcaption>
              </VStack>
            </figure>
          );
        })}
      </span>
      {n > 1 && (
        <HStack gap={2} align="center">
          <IconButton
            label="Previous review"
            variant="secondary"
            icon={<Icon icon={ArrowLeft} size="sm" />}
            onClick={() => go(-1)}
          />
          <IconButton
            label="Next review"
            variant="primary"
            icon={<Icon icon={ArrowRight} size="sm" />}
            onClick={() => go(1)}
          />
          <span className="ml-2 text-sm tabular-nums text-secondary" aria-live="polite">
            {current + 1} of {n}
          </span>
        </HStack>
      )}
    </VStack>
  );
}

const EMPTY = { name: "", town: "", rating: 0, body: "" };

function ReviewForm({ onDone }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [isSending, setSending] = useState(false);
  const [isSent, setSent] = useState(false);
  const guard = useSpamGuard(4000);
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setError("");
  };

  const send = async (e) => {
    e.preventDefault();
    const problem = reviewProblem(form);
    if (problem) return setError(problem);
    if (guard.isBot()) return setSent(true); // looks automated: thank it, save nothing
    setSending(true);
    try {
      await submitReview(form);
      setSent(true);
    } catch (err) {
      setError(err.message || "We couldn't send your review. Try again.");
    } finally {
      setSending(false);
    }
  };

  if (isSent) {
    return (
      <VStack gap={4} align="center">
        <span className="cc-star-pop flex size-20 items-center justify-center rounded-full bg-cream text-caramel">
          <Star aria-hidden="true" className="size-10 fill-current" strokeWidth={1.5} />
        </span>
        <Heading level={2} justify="center">
          Thank you, {form.name.trim().split(" ")[0]}
        </Heading>
        <Text color="secondary" justify="center">
          We read every review. Yours will show on the site once we've had a look.
        </Text>
        <Button label="Close" variant="primary" onClick={onDone} />
      </VStack>
    );
  }

  return (
    <form onSubmit={send} noValidate className="relative">
      <SpamTrap guard={guard} />
      <VStack gap={5}>
        <VStack gap={1}>
          <Heading level={2}>How were your cookies?</Heading>
          <Text color="secondary">Your review shows on the site after we've read it.</Text>
        </VStack>
        <StarPicker value={form.rating} onChange={set("rating")} />
        <TextArea
          label="Your review"
          placeholder="Which cookie did you try, and what did you think?"
          value={form.body}
          onChange={set("body")}
          rows={4}
          maxLength={600}
          width="100%"
        />
        <section className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Your name" value={form.name} onChange={set("name")} maxLength={60} width="100%" />
          <TextInput
            label="Town"
            placeholder="e.g. Lipa City"
            value={form.town}
            onChange={set("town")}
            maxLength={60}
            width="100%"
          />
        </section>
        {error && (
          <Text color="error" weight="medium" role="alert">
            {error}
          </Text>
        )}
        <HStack gap={2}>
          <Button type="submit" label="Send review" variant="primary" isLoading={isSending} />
          <Button label="Cancel" variant="ghost" onClick={onDone} />
        </HStack>
      </VStack>
    </form>
  );
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [isWriting, setWriting] = useState(false);
  const section = useRef(null);
  const { average, rated } = reviewStats(reviews);

  useEffect(() => {
    listReviews()
      .then(setReviews)
      .catch(() => {});
  }, []);

  // The blobs lean toward the pointer.
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = section.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };

  return (
    <section
      id="reviews"
      ref={section}
      onPointerMove={onPointerMove}
      className="relative mx-auto w-full max-w-7xl scroll-mt-24 overflow-x-clip px-4"
    >
      <span aria-hidden="true" className="cc-blob cc-blob-1 -left-10 top-0 size-72 bg-cream md:size-96" />
      <span aria-hidden="true" className="cc-blob cc-blob-2 bottom-0 right-0 size-64 bg-caramel/15 md:size-80" />
      <span aria-hidden="true" className="cc-blob cc-blob-3 left-1/3 top-1/3 hidden size-40 bg-cocoa/10 md:block" />

      <span className="relative grid items-center gap-12 py-10 md:grid-cols-2 md:py-16">
        <span className="cc-reveal block">
          <VStack gap={6}>
            <Heading level={2} type="display-1">
              <DominoText>What *people* say</DominoText>
            </Heading>
            {average ? (
              <HStack gap={4} align="center" wrap="wrap">
                <span className="cc-serif text-6xl leading-none tabular-nums">{average.toFixed(1)}</span>
                <VStack gap={1}>
                  <Stars value={average} size="lg" />
                  <Text type="supporting" color="secondary">
                    From {rated} {rated === 1 ? "rating" : "ratings"}
                  </Text>
                </VStack>
              </HStack>
            ) : (
              <Text color="secondary">Tried our cookies? Be the first to give them stars.</Text>
            )}
            <span className="block">
              <Button
                label="Write a review"
                variant="primary"
                size="lg"
                icon={<Icon icon={PenLine} size="sm" />}
                onClick={() => setWriting(true)}
              />
            </span>
          </VStack>
        </span>
        <span className="cc-reveal cc-delay-1 block">
          <ReviewDeck reviews={reviews} />
        </span>
      </span>

      <Dialog isOpen={isWriting} onOpenChange={setWriting} width={520} padding={6} purpose="form">
        {isWriting && <ReviewForm onDone={() => setWriting(false)} />}
      </Dialog>
    </section>
  );
}
