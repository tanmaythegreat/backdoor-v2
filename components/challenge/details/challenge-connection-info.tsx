'use client';

import React, { useState } from 'react';
import { Challenge } from '@/lib/types/challenge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  userInstanceByChallengeQuery,
  spawnInstance,
  extendInstance,
  terminateInstance,
} from '@/lib/api/instances';
import { useCountdown } from '@/lib/hooks/use-countdown';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Server,
  ExternalLink,
  Copy,
  Check,
  Play,
  RotateCw,
  Square,
  Clock,
  Terminal,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface ChallengeConnectionInfoProps {
  challenge: Challenge;
  isAdmin?: boolean;
}

export const ChallengeConnectionInfo: React.FC<
  ChallengeConnectionInfoProps
> = ({ challenge, isAdmin = false }) => {
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);

  // For instanced challenges, query for any existing running container instance
  const isInstanced = Boolean(challenge.instanced);
  const { data: activeInstance, isLoading: isInstanceLoading } = useQuery({
    ...userInstanceByChallengeQuery(challenge.name),
    enabled: isInstanced,
  });

  // Effective ports and host based on whether an instance is active
  const hasActiveInstance = Boolean(
    activeInstance && activeInstance.port?.length > 0
  );
  const host = activeInstance?.hosted_address || challenge.deployedLink || '';
  const ports =
    activeInstance?.port && activeInstance.port.length > 0
      ? activeInstance.port
      : challenge.ports || [];
  const primaryPort = ports[0];

  // Invalidate related queries after mutation
  const handleQueryInvalidation = () => {
    queryClient.invalidateQueries({
      queryKey: ['user-instance', challenge.name],
    });
    queryClient.invalidateQueries({
      queryKey: ['challenge', challenge.name],
    });
    queryClient.invalidateQueries({
      queryKey: ['challenge-details', challenge.name],
    });
    queryClient.invalidateQueries({
      queryKey: ['user-instances'],
    });
  };

  // Live countdown timer for active container
  const { formattedTime, urgency } = useCountdown({
    expiresAt: activeInstance?.expires_at,
    ttlSeconds: activeInstance?.ttl_seconds,
    onExpire: () => {
      toast.info('Challenge instance has expired.');
      handleQueryInvalidation();
    },
  });

  // Spawn instance mutation
  const spawnMutation = useMutation({
    mutationFn: () => spawnInstance(challenge.name),
    onSuccess: () => {
      toast.success('Instance launched successfully!');
      handleQueryInvalidation();
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to start instance');
    },
  });

  // Extend instance mutation
  const extendMutation = useMutation({
    mutationFn: () => extendInstance(challenge.name, 300),
    onSuccess: () => {
      toast.success('Instance extended by 5 minutes');
      handleQueryInvalidation();
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to extend instance');
    },
  });

  // Stop instance mutation
  const terminateMutation = useMutation({
    mutationFn: () => terminateInstance(challenge.name),
    onSuccess: () => {
      toast.success('Instance stopped');
      handleQueryInvalidation();
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to stop instance');
    },
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine connection string formatting
  const isWebCategory =
    challenge.category === 'web' || challenge.category?.toLowerCase() === 'web';
  const connectionUrl =
    primaryPort && host ? `http://${host}:${primaryPort}` : null;
  const netcatCommand =
    primaryPort && host ? `nc ${host} ${primaryPort}` : null;

  const isUndeployed =
    challenge.deployedStatus &&
    challenge.deployedStatus.toLowerCase() === 'undeployed';

  if (isUndeployed) {
    return (
      <div className="rounded-lg border border-border/60 bg-muted/30 p-3.5 my-3 text-sm text-muted-foreground flex items-center gap-2">
        <AlertCircle size={16} className="text-amber-500 shrink-0" />
        <span>This challenge service is currently offline or undeployed.</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm p-4 my-3 space-y-3">
      {/* Header info */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Server size={17} className="text-primary" />
          <span className="font-semibold text-sm tracking-wide">
            {isInstanced ? 'Dedicated Container' : 'Connection Details'}
          </span>
          {isInstanced && (
            <Badge
              variant="outline"
              className="text-[10px] uppercase font-mono"
            >
              On-Demand
            </Badge>
          )}
          {isAdmin && (
            <Badge
              variant="default"
              className="text-[10px] uppercase font-mono"
            >
              Admin View
            </Badge>
          )}
        </div>

        {/* Instanced countdown timer badge if active */}
        {isInstanced && hasActiveInstance && (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium border ${
              urgency === 'danger'
                ? 'bg-red-500/10 text-red-500 border-red-500/30 animate-pulse'
                : urgency === 'warning'
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : 'bg-primary/10 text-primary border-primary/30'
            }`}
          >
            <Clock size={13} />
            <span>Expires in {formattedTime}</span>
          </div>
        )}
      </div>

      {/* Dynamic Instance: Not Running State */}
      {isInstanced && !hasActiveInstance && (
        <div className="space-y-3 py-1">
          <p className="text-xs text-muted-foreground">
            This challenge requires an isolated container. Launch an instance to
            get your dedicated connection port.
            {challenge.instanceExpiration && (
              <span className="ml-1 text-foreground/80">
                Lifetime: {Math.floor(challenge.instanceExpiration / 60)}{' '}
                minutes.
              </span>
            )}
          </p>
          <Button
            size="sm"
            onClick={() => spawnMutation.mutate()}
            disabled={spawnMutation.isPending || isInstanceLoading}
            className="flex items-center gap-2 font-medium"
          >
            {spawnMutation.isPending ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Launching Instance...</span>
              </>
            ) : (
              <>
                <Play size={15} />
                <span>Start Instance</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* Active Connection (Non-instanced OR Running Instanced container) */}
      {(!isInstanced || hasActiveInstance) && (
        <div className="space-y-3">
          {primaryPort && host ? (
            <div className="space-y-2">
              {isWebCategory && connectionUrl ? (
                /* Web Challenge Connection */
                <div className="flex items-center gap-2 bg-background/80 border border-border/80 rounded-lg p-2 px-3">
                  <span className="text-xs font-mono text-muted-foreground shrink-0">
                    URL:
                  </span>
                  <a
                    href={connectionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-primary hover:underline truncate flex-1 flex items-center gap-1"
                  >
                    <span>{connectionUrl}</span>
                    <ExternalLink size={13} className="shrink-0" />
                  </a>
                  <Button
                    size="iconSm"
                    variant="ghost"
                    onClick={() => handleCopy(connectionUrl)}
                    title="Copy URL"
                  >
                    {copied ? (
                      <Check size={14} className="text-green-500" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </Button>
                </div>
              ) : (
                /* Service / Netcat Connection */
                <div className="flex items-center gap-2 bg-background/80 border border-border/80 rounded-lg p-2 px-3">
                  <Terminal size={14} className="text-primary shrink-0" />
                  <code className="text-xs font-mono text-foreground select-all flex-1 truncate">
                    {netcatCommand}
                  </code>
                  <Button
                    size="iconSm"
                    variant="ghost"
                    onClick={() => netcatCommand && handleCopy(netcatCommand)}
                    title="Copy Command"
                  >
                    {copied ? (
                      <Check size={14} className="text-green-500" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </Button>
                </div>
              )}

              {/* Host and Port overview chips */}
              <div className="flex items-center gap-2 flex-wrap text-xs font-mono text-muted-foreground pt-1">
                <span>
                  Host: <strong className="text-foreground">{host}</strong>
                </span>
                <span>•</span>
                <span>
                  Port{ports.length > 1 ? 's' : ''}:{' '}
                  <strong className="text-foreground">
                    {ports.join(', ')}
                  </strong>
                </span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground italic">
              No active port assigned yet.
            </div>
          )}

          {/* Container controls for active instances */}
          {isInstanced && hasActiveInstance && (
            <div className="flex items-center gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => extendMutation.mutate()}
                disabled={extendMutation.isPending}
                className="flex items-center gap-1.5 text-xs h-8"
              >
                {extendMutation.isPending ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <RotateCw size={13} />
                )}
                <span>Extend (+5m)</span>
              </Button>

              <Button
                size="sm"
                variant="destructive"
                onClick={() => terminateMutation.mutate()}
                disabled={terminateMutation.isPending}
                className="flex items-center gap-1.5 text-xs h-8"
              >
                {terminateMutation.isPending ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Square size={13} />
                )}
                <span>Stop Instance</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
