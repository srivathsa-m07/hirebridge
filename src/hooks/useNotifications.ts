import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { notificationService } from '@/services/notification.service';
import { getApiPayload, getApiPayloadArray } from '@/utils/apiPayload';

export interface AppNotification {
  id: string;
  type: string;
  category?: string;
  priority?: 'low' | 'normal' | 'high';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const socketUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000';

export function useNotifications(enabled: boolean, category?: string) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    try {
      const [listRes, countRes] = await Promise.all([
        notificationService.list({ category: category || undefined, limit: 40 }),
        notificationService.unreadCount(),
      ]);
      const list = getApiPayloadArray<{
        _id: string;
        type: string;
        category?: string;
        priority?: 'low' | 'normal' | 'high';
        title: string;
        message: string;
        read: boolean;
        createdAt: string;
      }>(listRes);
      setItems(
        list.map((n) => ({
          id: n._id,
          type: n.type,
          category: n.category,
          priority: n.priority,
          title: n.title,
          message: n.message,
          read: n.read,
          createdAt: n.createdAt,
        }))
      );
      const countData = getApiPayload<{ count: number }>(countRes);
      setUnread(countData.count ?? 0);
    } catch {
      /* silent — UI shows last known state */
    }
  }, [enabled, category]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!enabled) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    const socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 8,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      refresh();
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('notification', () => refresh());

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [enabled, refresh]);

  const markAllRead = async () => {
    await notificationService.markAllRead();
    await refresh();
  };

  return { items, unread, refresh, markAllRead, connected };
};
