import { useState, useCallback, useContext, useEffect } from "react";
import { SocketContext } from "../context/Socket/SocketContext";
import api from "../services/api";
import toastError from "../errors/toastError";

export default function useAnnouncements({
  status,
  searchParam = "",
  unreadOnly
}) {
  const feed = status === undefined;
  const manager = useContext(SocketContext);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ records: [], count: 0, unreadCount: 0 });
  const refresh = useCallback(() => setVersion(n => n + 1), []);
  useEffect(() => {
    const socket = manager.GetSocket();
    socket.on("company-announcement", refresh);
    socket.on("wsRefreshRequired", active => {
      if (active) refresh();
    });
    if (feed) socket.on("announcement-read", refresh);
    const revalidate = () => {
      if (!document.hidden) refresh();
    };
    const timer = feed ? setInterval(revalidate, 60000) : null;
    document.addEventListener("visibilitychange", revalidate);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", revalidate);
      socket.disconnect();
    };
  }, [manager, feed, refresh]);

  useEffect(() => {
    setPage(1);
  }, [status, searchParam, unreadOnly]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(
      async () => {
        try {
          const result = await api.get(
            feed ? "/announcements/feed" : "/announcements",
            { params: { pageNumber: page, status, unreadOnly, searchParam } }
          );
          if (!active) return;
          const last = Math.max(1, Math.ceil(result.data.count / 20));
          if (page > last) {
            setPage(last);
            return;
          }
          setData(result.data);
        } catch (err) {
          if (active) toastError(err);
        } finally {
          if (active) setLoading(false);
        }
      },
      feed ? 50 : 250
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [feed, status, unreadOnly, page, searchParam, version]);
  return { ...data, page, setPage, refresh, loading, version };
}
