import { ColumnDef } from '@tanstack/react-table';
import { Submission } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

export const submissionColumns: ColumnDef<Submission>[] = [
  {
    accessorKey: 'solvedAt',
    header: 'Time',
    cell: ({ row }) => {
      const date = row.getValue('solvedAt') as Date;
      if (!date || isNaN(date.getTime())) return '-';
      return date.toLocaleString();
    },
  },
  {
    accessorKey: 'username',
    header: 'Player',
  },
  {
    accessorKey: 'name',
    header: 'Challenge',
  },
  {
    accessorKey: 'flag',
    header: 'Flag',
    cell: ({ row }) => (
      <code className="text-xs font-mono">{row.original.flag}</code>
    ),
  },
  {
    accessorKey: 'correct',
    header: 'Status',
    cell: ({ row }) => {
      const correct = row.original.correct;
      return (
        <Badge variant={correct ? 'primary' : 'destructive'}>
          {correct ? 'Correct' : 'Incorrect'}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'cheating',
    header: 'Cheating',
    filterFn: (row, id, filterValue) => {
      if (filterValue === undefined || filterValue === null) return true;
      return row.getValue(id) === filterValue;
    },
    cell: ({ row }) => {
      const cheating = row.original.cheating;
      return (
        <Badge variant={cheating ? 'destructive' : 'outline'}>
          {cheating ? 'Cheating' : 'Clean'}
        </Badge>
      );
    },
  },
];
