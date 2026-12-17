'use client';

interface YearlyActivityHeaderProps {
  selectedYear: string;
  onYearChange: (year: string) => void;
  years?: number[];
}

function YearlyActivityHeader({
  selectedYear,
  onYearChange,
  years,
}: YearlyActivityHeaderProps) {
  const currentYear = new Date().getFullYear();
  const yearOptions =
    years && years.length > 0
      ? years
      : Array.from({ length: currentYear - 2019 }, (_, i) => currentYear - i);

  return (
    <div className="my-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-semibold">Yearly activity:</h2>
        <select
          aria-label="Filter activity by year"
          className="bg-background text-foreground border border-secondary rounded px-2 py-1"
          value={selectedYear}
          onChange={(e) => onYearChange(e.target.value)}
        >
          <option value="all">All time</option>
          {yearOptions.map((year) => (
            <option key={year} value={String(year)}>
              {year}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default YearlyActivityHeader;
