'use client';

import { UserProfile } from '@/lib/types/profile';
import { UserStatus } from '@/lib/types/user';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/stores/auth-store';
import { modifyUserStatus } from '@/lib/api/users';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, LogOut } from 'lucide-react';

interface UserInformationProps {
  userProfile: UserProfile;
  currentUsername?: string | null;
}

function UserInformation({
  userProfile,
  currentUsername,
}: UserInformationProps) {
  const { isLoggedIn, role, logout } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAdmin = isLoggedIn && role === 'admin';
  const isOwnProfile = currentUsername === userProfile.username;
  const isHidden = userProfile.status === 2;
  const isBanned = userProfile.status === 1;
  const isUnranked =
    !userProfile.stats.rank || userProfile.stats.rank >= 1_000_000_000;

  const handleLogout = () => {
    queryClient.clear();
    logout();
  };

  const handleToggleHideUser = async () => {
    const action = isHidden ? 'unhide' : 'hide';
    try {
      await modifyUserStatus({
        userIds: [Number(userProfile.id)],
        action,
      });
      toast.success(
        isHidden
          ? `Unhidden user ${userProfile.username}`
          : `Hidden user ${userProfile.username}`
      );
      router.refresh();
    } catch {
      toast.error(`Failed to ${action} user ${userProfile.username}`);
    }
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const firstSolveDate = formatDate(userProfile.createdAt);
  const lastActiveDate = formatDate(userProfile.lastActive);

  return (
    <div className="flex items-start mb-8 my-4">
      <div className="mr-7 mt-2">
        <Image
          src="/profile-placeholder.svg"
          height={80}
          width={80}
          alt="profile"
          priority
        />
      </div>
      <div className="flex-grow">
        <div className="flex justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold my-2">
                {userProfile.username}
              </h1>
              {userProfile.role === 'admin' && (
                <Badge variant="primary" className="uppercase text-xs">
                  Admin
                </Badge>
              )}
              {isHidden && userProfile.role !== 'admin' && (
                <Badge variant="outline" className="uppercase text-xs">
                  {UserStatus[2]}
                </Badge>
              )}
              {isBanned && (
                <Badge variant="destructive" className="uppercase text-xs">
                  {UserStatus[1]}
                </Badge>
              )}
              {/* Show admin visibility toggle only for other users */}
              {isAdmin && !isOwnProfile && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="cursor-pointer"
                  title={isHidden ? 'Unhide user' : 'Hide user'}
                  onClick={handleToggleHideUser}
                >
                  {isHidden ? (
                    <Eye className="size-5 text-muted-foreground" />
                  ) : (
                    <EyeOff className="size-5 text-muted-foreground" />
                  )}
                </Button>
              )}
            </div>
            {userProfile.name && userProfile.name !== userProfile.username && (
              <p className="text-xl font-semibold text-foreground my-2">
                {userProfile.name}
              </p>
            )}
            <div className="text-base font-medium text-secondary-foreground mt-2 space-y-1">
              {firstSolveDate ? (
                <>
                  <p>First Solve - {firstSolveDate}</p>
                  <p>Last Active - {lastActiveDate}</p>
                </>
              ) : (
                <p className="text-muted-foreground">No solves yet</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-highlight my-2">
                {isUnranked ? 'Unranked' : userProfile.stats.rank}
              </div>
              <div className="text-xl text-secondary-foreground font-semibold my-2">
                Rank
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold my-2">
                {userProfile.stats.totalPoints}
              </div>
              <div className="text-xl text-secondary-foreground font-semibold my-2">
                Points
              </div>
            </div>
            {isOwnProfile && (
              <Button
                variant="outline"
                onClick={handleLogout}
                className="cursor-pointer gap-2"
              >
                <LogOut className="size-4" />
                Logout
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserInformation;
