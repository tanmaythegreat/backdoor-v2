import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

const AlertNotification = () => {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 py-6 text-muted-foreground">
        <AlertTriangle className="size-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            Alert Notifications (Coming Soon)
          </p>
          <p className="text-sm">
            Dedicated backend support for alert-level notifications is not yet
            configured. Use Background Notification to broadcast messages now.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default AlertNotification;
