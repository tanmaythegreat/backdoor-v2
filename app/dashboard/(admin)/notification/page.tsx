'use client';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import React, { useState } from 'react';
import {
  AlertNotification,
  BackgroundNotification,
  NewCompetitionNotification,
} from '@/components/notification';
import { useQuery } from '@tanstack/react-query';
import { recentNotificationsQuery } from '@/lib/api/notifications';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const NOTIFICATION_TABS = [
  {
    id: 1,
    name: 'Background Notification',
    value: 'background',
    Component: BackgroundNotification,
  },
  {
    id: 2,
    name: 'New Competition',
    value: 'competition',
    Component: NewCompetitionNotification,
  },
  {
    id: 3,
    name: 'Alert',
    value: 'alert',
    Component: AlertNotification,
  },
];

const NotificationPage = () => {
  const [selectedTab, setSelectedTab] = useState('background');
  const { data: recentNotifications = [], isLoading } = useQuery(
    recentNotificationsQuery()
  );

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center gap-4 w-full">
        <h1 className="text-lg font-bold">Type of Notification:</h1>
        <RadioGroup
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="flex flex-wrap gap-4"
        >
          {NOTIFICATION_TABS.map((tab) => (
            <div className="flex items-center space-x-2" key={tab.id}>
              <RadioGroupItem value={tab.value} id={tab.value} />
              <Label htmlFor={tab.value} className="cursor-pointer">
                {tab.name}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <div>
        {NOTIFICATION_TABS.map((tab) => {
          if (tab.value !== selectedTab) return null;
          return <tab.Component key={tab.id} />;
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading notifications...
            </p>
          ) : recentNotifications.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No notifications sent yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {recentNotifications.map((notif, idx) => (
                <li
                  key={notif.id ?? idx}
                  className="px-4 py-3 rounded-md bg-muted"
                >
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
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationPage;
