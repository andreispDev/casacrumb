import { useEffect, useMemo, useState } from "react";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Copy, Download, Trash2 } from "lucide-react";
import { deleteSubscriber, listSubscribers } from "../../lib/api/subscribers";
import { dateTime } from "../../lib/format";
import { PageHeader } from "../components/PageHeader";

export default function Subscribers() {
  const showToast = useToast();
  const [rows, setRows] = useState(null);
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const load = () =>
    listSubscribers()
      .then(setRows)
      .catch((e) => showToast({ body: e.message, type: "error" }));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(
    () => (rows || []).filter((r) => r.email.includes(query.trim().toLowerCase())),
    [rows, query],
  );

  const exportCsv = () => {
    const csv = ["email,source,subscribed_at", ...visible.map((r) => `${r.email},${r.source},${r.created_at}`)].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `casacrumb-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(visible.map((r) => r.email).join(", "));
      showToast({ body: `${visible.length} emails copied` });
    } catch {
      showToast({ body: "Couldn't copy to the clipboard", type: "error" });
    }
  };

  return (
    <VStack gap={6}>
      <PageHeader
        title="Subscribers"
        description={rows ? `${rows.length} people want to hear about new flavors.` : "Newsletter sign-ups from your website."}
        actions={
          <>
            <Button label="Copy emails" icon={<Icon icon={Copy} size="sm" />} onClick={copyAll} isDisabled={!visible.length} />
            <Button label="Export CSV" variant="primary" icon={<Icon icon={Download} size="sm" />} onClick={exportCsv} isDisabled={!visible.length} />
          </>
        }
      />
      <Card padding={0}>
        <VStack gap={0}>
          <HStack padding={4}>
            <TextInput
              label="Search subscribers"
              isLabelHidden
              type="search"
              startIcon="search"
              placeholder="Search by email"
              value={query}
              onChange={setQuery}
              hasClear
              width={280}
            />
          </HStack>
          <Table
            data={visible}
            idKey="id"
            hasHover
            columns={[
              { key: "email", header: "Email", width: proportional(1, { minWidth: 220 }) },
              { key: "source", header: "Source", width: pixel(110) },
              {
                key: "created_at",
                header: "Subscribed",
                width: pixel(170),
                renderCell: (r) => <Text color="secondary">{dateTime(r.created_at)}</Text>,
              },
              {
                key: "actions",
                header: "",
                width: pixel(60),
                renderCell: (r) => (
                  <IconButton
                    label={`Remove ${r.email}`}
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Trash2} size="sm" />}
                    onClick={() => setToDelete(r)}
                  />
                ),
              },
            ]}
            emptyState={
              <EmptyState
                title={rows === null ? "Loading…" : "No subscribers yet"}
                description={rows === null ? undefined : "The sign-up form on your home page adds people here."}
                isCompact
              />
            }
          />
        </VStack>
      </Card>
      <AlertDialog
        isOpen={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Remove subscriber?"
        description={`${toDelete?.email ?? ""} will stop receiving updates. This cannot be undone.`}
        actionLabel="Remove"
        onAction={async () => {
          try {
            await deleteSubscriber(toDelete.id);
            setToDelete(null);
            load();
          } catch (e) {
            showToast({ body: e.message, type: "error" });
          }
        }}
      />
    </VStack>
  );
}
