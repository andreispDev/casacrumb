import { useCallback, useEffect, useState } from "react";
import { useToast } from "@astryxdesign/core/Toast";
import {
  listNotifications,
  markAllRead,
  markRead,
  subscribeNotifications,
} from "../lib/api/notifications";

/** Live admin notifications: list, unread count, and a toast for each new one. */
export function useNotifications() {
  const showToast = useToast();
  const [items, setItems] = useState([]);

  const refresh = useCallback(
    () => listNotifications().then(setItems).catch(() => {}),
    [],
  );

  useEffect(() => {
    let alive = true;
    listNotifications()
      .then((rows) => alive && setItems(rows))
      .catch(() => {});
    const unsubscribe = subscribeNotifications((n) => {
      setItems((rows) => (rows.some((r) => r.id === n.id) ? rows : [n, ...rows]));
      showToast({ body: `${n.title}${n.body ? ` — ${n.body}` : ""}`, uniqueID: n.id });
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [showToast]);

  const unread = items.filter((n) => !n.is_read).length;

  useEffect(() => {
    const base = "Casa Crumb admin";
    document.title = unread ? `(${unread}) ${base}` : base;
    return () => {
      document.title = "Casa Crumb — Artisan Cookies";
    };
  }, [unread]);

  return {
    items,
    unread,
    refresh,
    async read(id) {
      setItems((rows) => rows.map((r) => (r.id === id ? { ...r, is_read: true } : r)));
      await markRead(id).catch(() => {});
    },
    async readAll() {
      setItems((rows) => rows.map((r) => ({ ...r, is_read: true })));
      await markAllRead().catch(() => {});
    },
  };
}
