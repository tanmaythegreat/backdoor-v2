import React from 'react';
import { Button } from '../ui/button';
import { Table } from '@tanstack/react-table';
import { Submission } from '@/lib/types';

const SubmissionsActions = ({ table }: { table: Table<Submission> }) => {
  const cheatingColumn = table.getColumn('cheating');
  const isFilteringCheat = cheatingColumn?.getFilterValue() === true;

  const toggleCheatFilter = () => {
    cheatingColumn?.setFilterValue(isFilteringCheat ? undefined : true);
  };

  return (
    <div className="bg-muted rounded-t-lg flex flex-row items-center justify-between py-3 px-4">
      <h2 className="text-xl">Submissions Log</h2>
      <div className="flex items-center gap-2">
        <Button
          variant={isFilteringCheat ? 'destructive' : 'default'}
          onClick={toggleCheatFilter}
        >
          {isFilteringCheat ? 'Showing: Cheat' : 'All / Cheat'}
        </Button>
      </div>
    </div>
  );
};

export default SubmissionsActions;
