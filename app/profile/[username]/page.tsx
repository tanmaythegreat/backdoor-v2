import {
  UserInformation,
  UserInformationSkeleton,
  YearlyActivity,
} from '@/components/profile';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { AxiosError } from 'axios';
import { getQueryClient } from '@/lib/query-client';
import {
  ctfParticipationQuery,
  derivePointsOverTime,
  deriveSolveHistory,
  mapUserProfileResponse,
  pointsOverTimeQuery,
  solveHistoryQuery,
  userProfileQuery,
} from '@/lib/api/profile/queries';
import { dehydrate } from '@tanstack/react-query';

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

async function getCurrentUsernameFromCookie(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth')?.value;
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(Buffer.from(base64, 'base64').toString('utf-8'));
    return payload.usr || payload.username || payload.sub || null;
  } catch {
    return null;
  }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  const queryClient = getQueryClient();

  let rawProfile = null;
  try {
    rawProfile = await queryClient.fetchQuery(userProfileQuery(username));
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 404) {
      notFound();
    }
    throw error;
  }

  if (!rawProfile) {
    notFound();
  }

  const userProfile = mapUserProfileResponse(rawProfile);
  queryClient.setQueryData(
    solveHistoryQuery(username).queryKey,
    deriveSolveHistory(rawProfile)
  );
  queryClient.setQueryData(
    pointsOverTimeQuery(username).queryKey,
    derivePointsOverTime(rawProfile)
  );
  queryClient.setQueryData(ctfParticipationQuery().queryKey, []);

  const currentUsername = await getCurrentUsernameFromCookie();
  const dehydratedState = dehydrate(queryClient);

  return (
    <div className="bg-background text-foreground p-6 min-h-full">
      {/* Profile Header */}
      <Suspense fallback={<UserInformationSkeleton />}>
        <UserInformation
          userProfile={userProfile}
          currentUsername={currentUsername}
        />
      </Suspense>

      {/* Yearly activity with solve history and points graph */}
      <YearlyActivity username={username} dehydratedState={dehydratedState} />
    </div>
  );
}
