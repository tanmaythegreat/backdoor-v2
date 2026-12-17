'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover';
import { Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { NotificationStream } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { recentNotificationsQuery } from '@/lib/api/notifications';
import { API_BASE_URL } from '@/lib/constants';

export default function NotificationPopover() {
  const [hasNew, setHasNew] = useState(false);

  const {
    data: notificationsData,
    isLoading,
    refetch,
  } = useQuery(recentNotificationsQuery());

  useEffect(() => {
    const token = Cookies.get('auth');
    if (!token) return;

    let isActive = true;
    let controller = new AbortController();
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleReconnect = () => {
      if (!isActive) return;
      reconnectTimer = setTimeout(() => {
        if (isActive) {
          controller = new AbortController();
          connectStream();
        }
      }, 5000);
    };

    const connectStream = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/notification/stream`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          if (isActive) {
            scheduleReconnect();
          }
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (isActive) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\r?\n\r?\n/);
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            let eventName = 'message';
            const dataLines: string[] = [];

            for (const line of frame.split(/\r?\n/)) {
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLines.push(line.slice(5).trim());
              }
            }

            if (dataLines.length === 0) continue;
            if (eventName === 'ping' || eventName === 'user_connected') {
              continue;
            }

            if (eventName === 'notification' || eventName === 'message') {
              try {
                const payload: NotificationStream = JSON.parse(
                  dataLines.join('\n')
                );
                const title = payload.Title || payload.title || 'Notification';
                const description =
                  payload.Description || payload.description || payload.desc;
                setHasNew(true);
                toast(title, { description });
                refetch();
              } catch {
                // Ignore non-JSON frames
              }
            }
          }
        }

        if (isActive && !controller.signal.aborted) {
          scheduleReconnect();
        }
      } catch (err) {
        if (
          isActive &&
          !controller.signal.aborted &&
          (err as Error)?.name !== 'AbortError'
        ) {
          scheduleReconnect();
        }
      }
    };

    connectStream();

    return () => {
      isActive = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      controller.abort();
    };
  }, [refetch]);

  const fetchRecentNotificationsHandler = (isOpen: boolean) => {
    if (isOpen) {
      setHasNew(false);
      refetch();
    }
  };

  return (
    <Popover onOpenChange={fetchRecentNotificationsHandler}>
      <PopoverTrigger asChild className="relative cursor-pointer">
        <Button size="icon" variant={'navSideAction'} className="rounded-lg">
          <Bell className="size-4" />
          {hasNew && (
            <span className="absolute top-2 right-2 h-2 w-2 bg-highlight rounded-full" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 max-h-96 overflow-y-auto p-3">
        <h4 className="text-sm font-semibold mb-2">Notifications</h4>
        {isLoading ? (
          <ul className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="p-2 border rounded-md bg-muted">
                <div className="space-y-2">
                  <div className="h-4 w-3/4 bg-secondary rounded-md skeleton" />
                  <div className="h-3 w-full bg-secondary rounded-md skeleton" />
                  <div className="h-2 w-1/2 bg-secondary rounded-md skeleton" />
                </div>
              </li>
            ))}
          </ul>
        ) : (notificationsData ?? []).length > 0 ? (
          <ul className="space-y-2">
            {notificationsData?.map((notif, idx) => (
              <li key={idx} className="px-4 py-3 rounded-md shadow-sm bg-muted">
                <p className="font-medium text-primary">{notif.title}</p>
                <p className="text-sm text-secondary-foreground">
                  {notif.desc}
                </p>
                <p className="text-xs text-right text-muted-foreground mt-1">
                  {new Date(notif.updated_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No notifications yet.</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
