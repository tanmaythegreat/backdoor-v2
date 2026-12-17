import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy } from 'lucide-react';

const NewCompetitionNotification = () => {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 py-6 text-muted-foreground">
        <Trophy className="size-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            New Competition Notifications (Coming Soon)
          </p>
          <p className="text-sm">
            Dedicated backend support for competition announcements is not yet
            configured. Use Background Notification to broadcast announcements
            now.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default NewCompetitionNotification;
