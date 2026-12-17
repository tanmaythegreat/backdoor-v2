'use client';

import { solveHistoryQuery } from '@/lib/api/profile/queries';
import {
  DehydratedState,
  HydrationBoundary,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { Suspense, useMemo, useState } from 'react';
import PointsTimeGraph from './points-time-graph';
import PointsTimeGraphSkeleton from './skeletons/points-time-graph-skeleton';
import SolveHistorySkeleton from './skeletons/solve-history-skeleton';
import SolveHistoryComponent from './solve-history';
import YearlyActivityHeader from './yearly-activity-header';

interface YearlyActivityProps {
  username?: string;
  dehydratedState?: DehydratedState;
}

function YearlyActivityInner({ username }: { username?: string }) {
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear().toString()
  );
  const { data: solveHistory } = useSuspenseQuery(solveHistoryQuery(username));

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const yearSet = new Set<number>([currentYear]);
    for (const item of solveHistory || []) {
      const y = new Date(item.solvedAt).getFullYear();
      if (!isNaN(y)) yearSet.add(y);
    }
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [solveHistory]);

  return (
    <div>
      <YearlyActivityHeader
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        years={years}
      />
      <Suspense fallback={<SolveHistorySkeleton />}>
        <SolveHistoryComponent
          username={username}
          selectedYear={selectedYear}
        />
      </Suspense>
      <Suspense fallback={<PointsTimeGraphSkeleton />}>
        <PointsTimeGraph username={username} selectedYear={selectedYear} />
      </Suspense>
    </div>
  );
}

function YearlyActivity({ username, dehydratedState }: YearlyActivityProps) {
  return (
    <HydrationBoundary state={dehydratedState}>
      <Suspense
        fallback={
          <div>
            <SolveHistorySkeleton />
            <PointsTimeGraphSkeleton />
          </div>
        }
      >
        <YearlyActivityInner username={username} />
      </Suspense>
    </HydrationBoundary>
  );
}

export default YearlyActivity;
