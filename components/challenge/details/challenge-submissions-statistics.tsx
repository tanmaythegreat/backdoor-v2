'use client';

import { challengeDetailsQuery } from '@/lib/api/challenge';
import { submissionsByChallengeTableQuery } from '@/lib/api/submissions';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from 'recharts';

const chartConfig = {
  submissions: {
    label: 'Submissions',
    color: 'var(--primary)',
  },
} satisfies ChartConfig;

const ChallengeSubmissionsStatistics = ({ name }: { name: string }) => {
  const { data: challenge } = useSuspenseQuery(challengeDetailsQuery(name));
  const { data: submissions } = useSuspenseQuery(
    submissionsByChallengeTableQuery({ challengeId: String(challenge.id) })
  );
  const totalSolves = submissions.total;
  const correctSolves = challenge.solvesNumber;
  const metadata = [
    {
      label: 'Total Submissions',
      value: totalSolves,
    },
    {
      label: 'Correct Solves',
      value: correctSolves,
    },
    {
      label: 'Solve Rate (%)',
      value: `${Math.round((correctSolves / totalSolves) * 100) || 0}`,
    },
  ];

  const chartData = [
    {
      submissions: submissions.total,
      fill: 'var(--color-submissions)',
    },
  ];

  return (
    <div className="bg-accent rounded-xl p-4 flex flex-col justify-between h-full">
      <div className="grid grid-cols-3 gap-4 mb-6">
        {metadata.map((item, index) => (
          <div key={index} className="bg-accent/40 rounded-lg p-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              {item.label}
            </p>
            <p className="text-lg font-bold text-foreground font-mono">
              {item.value}
            </p>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-center w-full">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square w-full max-w-[240px] max-h-[240px]"
        >
          <RadialBarChart
            data={chartData}
            startAngle={90}
            endAngle={450}
            innerRadius={80}
            outerRadius={100}
          >
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                content={({ viewBox }) => {
                  if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold font-mono"
                        >
                          {chartData[0].submissions.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground text-xs uppercase tracking-wider"
                        >
                          Submissions
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </PolarRadiusAxis>
            <RadialBar
              dataKey="submissions"
              background
              cornerRadius={10}
              className="fill-primary"
            />
          </RadialBarChart>
        </ChartContainer>
      </div>
    </div>
  );
};

export { ChallengeSubmissionsStatistics };
