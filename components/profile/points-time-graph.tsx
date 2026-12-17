'use client';

import { Card, CardContent } from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { pointsOverTimeQuery } from '@/lib/api/profile/queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';

const chartConfig = {
  points: {
    label: 'Points',
    color: 'var(--primary)',
  },
} satisfies ChartConfig;

interface PointsTimeGraphProps {
  username?: string;
  selectedYear?: string;
}

function PointsTimeGraph({
  username,
  selectedYear = 'all',
}: PointsTimeGraphProps) {
  const { data: rawChartData } = useSuspenseQuery(
    pointsOverTimeQuery(username)
  );

  const chartData = (rawChartData || []).filter((item) => {
    if (selectedYear === 'all') return true;
    return new Date(item.date).getFullYear().toString() === selectedYear;
  });

  if (chartData.length === 0) {
    return (
      <Card className="my-4">
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <p className="text-base font-medium">No points activity yet</p>
          <p className="text-sm mt-1">
            {selectedYear === 'all'
              ? 'Points over time will appear once challenges are solved.'
              : `No solves recorded in ${selectedYear}.`}
          </p>
        </CardContent>
      </Card>
    );
  }

  const timestamps = chartData
    .map((d) => new Date(d.date).getTime())
    .filter((t) => !isNaN(t));
  const spanMs =
    timestamps.length > 1
      ? Math.max(...timestamps) - Math.min(...timestamps)
      : 0;
  const oneDayMs = 24 * 60 * 60 * 1000;

  const formatTick = (value: unknown) => {
    const date = value instanceof Date ? value : new Date(String(value));
    if (isNaN(date.getTime())) return '';
    if (spanMs <= oneDayMs) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    if (spanMs <= 30 * oneDayMs) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
    return date.toLocaleDateString('en-US', { month: 'short' });
  };

  return (
    <Card className="my-4">
      <CardContent>
        <ChartContainer config={chartConfig}>
          <AreaChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
              tickFormatter={formatTick}
            />
            <YAxis />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    const date =
                      value instanceof Date ? value : new Date(String(value));
                    return isNaN(date.getTime())
                      ? String(value)
                      : date.toLocaleString();
                  }}
                />
              }
            />
            <defs>
              <linearGradient id="fillPoints" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="1%"
                  stopColor="var(--primary)"
                  stopOpacity={0.9}
                />
                <stop offset="80%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>

            <Area
              dataKey="points"
              type="linear"
              fill="url(#fillPoints)"
              fillOpacity={0.4}
              stroke="var(--primary)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default PointsTimeGraph;
