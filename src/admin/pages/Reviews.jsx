import { useEffect, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { Badge } from "@astryxdesign/core/Badge";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { MessageSquareQuote, Trash2 } from "lucide-react";
import { deleteReview, listAllReviews, setReviewApproved } from "../../lib/api/reviews";
import { dateTime } from "../../lib/format";
import { Stars } from "../../store/components/Stars";
import { PageHeader } from "../components/PageHeader";

export default function Reviews() {
  const showToast = useToast();
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState("waiting");
  const [toDelete, setToDelete] = useState(null);

  const load = () =>
    listAllReviews()
      .then(setRows)
      .catch((e) => showToast({ body: e.message, type: "error" }));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approve = async (r, is_approved) => {
    try {
      await setReviewApproved(r.id, is_approved);
      showToast({ body: is_approved ? `${r.name}'s review is on the site` : `${r.name}'s review is hidden` });
      load();
    } catch (e) {
      showToast({ body: e.message, type: "error" });
    }
  };

  const remove = async () => {
    try {
      await deleteReview(toDelete.id);
      showToast({ body: "Review deleted" });
      setToDelete(null);
      load();
    } catch (e) {
      showToast({ body: e.message, type: "error" });
    }
  };

  const all = rows || [];
  const waiting = all.filter((r) => !r.is_approved);
  const shown = tab === "waiting" ? waiting : tab === "live" ? all.filter((r) => r.is_approved) : all;

  return (
    <VStack gap={6}>
      <PageHeader
        title="Reviews"
        description="Customers send reviews from the home page. They show on the site only after you approve them."
      />
      <span className="block">
        <SegmentedControl label="Show reviews" value={tab} onChange={setTab}>
          <SegmentedControlItem value="waiting" label={`Waiting${waiting.length ? ` (${waiting.length})` : ""}`} />
          <SegmentedControlItem value="live" label="On the site" />
          <SegmentedControlItem value="all" label="All" />
        </SegmentedControl>
      </span>
      <Card padding={0}>
        {rows && shown.length === 0 ? (
          <EmptyState
            icon={<Icon icon={MessageSquareQuote} size="lg" />}
            title={tab === "waiting" ? "No reviews waiting" : "No reviews here yet"}
            description="New reviews from the home page land in Waiting."
          />
        ) : (
          <Table
            data={shown}
            idKey="id"
            hasHover
            columns={[
              {
                key: "rating",
                header: "Stars",
                width: pixel(120),
                renderCell: (r) =>
                  r.rating ? (
                    <Stars value={r.rating} size="sm" />
                  ) : (
                    <Text type="supporting" color="secondary">
                      No stars
                    </Text>
                  ),
              },
              {
                key: "body",
                header: "Review",
                width: proportional(2, { minWidth: 280 }),
                renderCell: (r) => (
                  <VStack gap={1}>
                    <Text>{r.body}</Text>
                    <Text type="supporting" color="secondary">
                      {r.name}
                      {r.town ? `, ${r.town}` : ""} · {dateTime(r.created_at)}
                    </Text>
                  </VStack>
                ),
              },
              {
                key: "status",
                header: "Status",
                width: pixel(120),
                renderCell: (r) =>
                  r.is_approved ? <Badge label="On the site" variant="success" /> : <Badge label="Waiting" variant="warning" />,
              },
              {
                key: "actions",
                header: "",
                width: pixel(170),
                renderCell: (r) => (
                  <HStack gap={1} justify="end" align="center">
                    {r.is_approved ? (
                      <Button label="Hide" size="sm" onClick={() => approve(r, false)} />
                    ) : (
                      <Button label="Approve" size="sm" variant="primary" onClick={() => approve(r, true)} />
                    )}
                    <IconButton
                      label={`Delete ${r.name}'s review`}
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={Trash2} size="sm" />}
                      onClick={() => setToDelete(r)}
                    />
                  </HStack>
                ),
              },
            ]}
          />
        )}
      </Card>
      <AlertDialog
        isOpen={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this review?"
        description="It's removed for good. To take it off the site but keep it, hide it instead."
        actionLabel="Delete review"
        onAction={remove}
      />
    </VStack>
  );
}
