'use client';

import { useState } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import {
  challengeDetailsQuery,
  challengeDownloadAssets,
  manageChallengeByName,
  updateChallengeInfo,
} from '@/lib/api/challenge';
import {
  DownloadIcon,
  PenIcon,
  PowerIcon,
  PowerOffIcon,
  TrashIcon,
  KeyRound,
} from 'lucide-react';
import { DifficultyRating } from '@/components/ui/difficulty-rating';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { HintButtons } from '@/components/challenge/details/hint-button-with-modal';
import { ChallengeConnectionInfo } from '@/components/challenge/details/challenge-connection-info';

const ChallengeDetailsWithActions = ({ name }: { name: string }) => {
  const queryClient = useQueryClient();
  const { data: challenge } = useSuspenseQuery(challengeDetailsQuery(name));
  const isDeployed = challenge.deployedStatus?.toLowerCase() === 'deployed';

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editDesc, setEditDesc] = useState(challenge.description || '');
  const [editPoints, setEditPoints] = useState(String(challenge.points ?? 0));
  const [editFlag, setEditFlag] = useState(challenge.flag || '');
  const [editTags, setEditTags] = useState((challenge.tags || []).join(', '));

  const openEditModal = () => {
    setEditDesc(challenge.description || '');
    setEditPoints(String(challenge.points ?? 0));
    setEditFlag(challenge.flag || '');
    setEditTags((challenge.tags || []).join(', '));
    setIsEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const parsedPoints = Number(editPoints);
      const res = await updateChallengeInfo({
        name: challenge.name,
        desc: editDesc,
        points: Number.isFinite(parsedPoints) ? parsedPoints : undefined,
        flag: editFlag || undefined,
        tags: editTags,
      });
      toast.success(res.message || 'Challenge updated successfully');
      setIsEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['challenge-details', name] });
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
    } catch (err) {
      toast.error(`Failed to update challenge: ${err}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleManageChallengeState = async ({ action }: { action: string }) => {
    try {
      if (
        action.toLowerCase() === 'purge' &&
        !window.confirm(`Are you sure you want to purge "${challenge.name}"?`)
      ) {
        return;
      }
      const res = await manageChallengeByName({
        name: challenge.name,
        action: action.toUpperCase(),
      });
      toast.success(res.message);
      queryClient.invalidateQueries({
        queryKey: ['challenge-details', name],
      });
      queryClient.invalidateQueries({
        queryKey: ['challenges'],
      });
    } catch (err) {
      toast.error(`Some error occurred: ${err}`);
    }
  };

  return (
    <div className="bg-accent p-6 rounded-xl w-full space-y-4">
      {/* Header with actions */}
      <div className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-display">{challenge.name}</h2>
          <Badge variant={isDeployed ? 'primary' : 'default'}>
            {challenge.deployedStatus}
          </Badge>
          {challenge.instanced && (
            <Badge variant="outline" className="text-xs uppercase font-mono">
              Instanced
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Button
            size="iconSm"
            variant={'ghost'}
            title={isDeployed ? 'Undeploy challenge' : 'Deploy challenge'}
            onClick={() => {
              if (isDeployed) {
                handleManageChallengeState({ action: 'undeploy' });
              } else {
                handleManageChallengeState({ action: 'deploy' });
              }
            }}
          >
            {isDeployed ? <PowerOffIcon size={16} /> : <PowerIcon size={16} />}
          </Button>
          <Button
            size="iconSm"
            variant={'ghost'}
            title="Edit challenge"
            onClick={openEditModal}
          >
            <PenIcon size={16} />
          </Button>
          <Button
            size="iconSm"
            variant={'ghost'}
            title="Purge challenge"
            onClick={() => {
              handleManageChallengeState({
                action: 'purge',
              });
            }}
          >
            <TrashIcon size={16} />
          </Button>
        </div>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {challenge.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-desc">Description</Label>
              <Textarea
                id="edit-desc"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-points">Points</Label>
                <Input
                  id="edit-points"
                  type="number"
                  value={editPoints}
                  onChange={(e) => setEditPoints(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
                <Input
                  id="edit-tags"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-flag">Flag</Label>
              <Input
                id="edit-flag"
                value={editFlag}
                onChange={(e) => setEditFlag(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Tags with metadata */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {challenge.tags.map((tag) => (
            <Badge key={tag} variant={'default'}>
              {tag}
            </Badge>
          ))}
        </div>
        <div className="flex items-center">
          <span className="inline-flex gap-2 pr-2 border-r border-muted-foreground">
            <DifficultyRating difficulty={challenge.difficulty} />{' '}
            {challenge.difficulty}
          </span>
          <span className="px-2 border-r border-muted-foreground">
            {challenge.points} points
          </span>
          <span className="pl-2">{challenge.solvesNumber} solves</span>
        </div>
      </div>

      <p className="text-accent-foreground">{challenge.description}</p>

      {/* Connection and Container Details */}
      <ChallengeConnectionInfo challenge={challenge} isAdmin={true} />

      {/* Admin Flag Information */}
      {(challenge.flag || challenge.dynamicFlag) && (
        <div className="flex items-center gap-2 p-3 bg-background/60 border border-border/80 rounded-lg text-sm font-mono">
          <KeyRound size={16} className="text-primary shrink-0" />
          <span className="text-muted-foreground">Secret Flag:</span>
          <code className="text-foreground font-semibold select-all">
            {challenge.flag || '(Dynamic per user container)'}
          </code>
          {challenge.dynamicFlag && (
            <Badge variant="outline" className="text-[10px] ml-auto">
              Dynamic Flag
            </Badge>
          )}
        </div>
      )}

      {challenge.assets && challenge.assets.length > 0 && (
        <div className="mb-4">
          {challenge.assets.map((asset) => (
            <div key={asset} className="flex items-center mb-2">
              <button
                type="button"
                onClick={() => challengeDownloadAssets(challenge.name, asset)}
                className="text-primary hover:underline flex items-center cursor-pointer"
              >
                {asset}
                <DownloadIcon size={16} className="ml-2" />
              </button>
            </div>
          ))}
        </div>
      )}

      {challenge.hints && challenge.hints.length > 0 && (
        <HintButtons hints={challenge.hints} />
      )}
    </div>
  );
};

export { ChallengeDetailsWithActions };
