import React from 'react';
import { ArrowUpDownIcon, ChevronDownIcon, ChevronUpIcon } from '../icons/LucideIcons';
import { type Coin } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface SortableHeaderProps {
  label: string;
  align?: 'left' | 'right' | 'center';
  field: keyof Coin;
  className?: string;
}

const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  align = 'left',
  field,
  className = '',
}) => {
  const { sortField, setSortField, sortDirection, setSortDirection } = useAppContext();
  const isActive = sortField === field;
  const justifyClass = align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start';

  const onSort = () => {
    if (isActive) {
      setSortDirection(sortDirection === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <th className={`py-4 font-medium ${className} ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'}`}>
      <button
        type="button"
        onClick={onSort}
        className={`inline-flex items-center gap-1.5 transition-colors hover:text-white ${justifyClass} w-full ${
          isActive ? 'text-emerald-300' : ''
        }`}
      >
        <span>{label}</span>
        {isActive ? (
          sortDirection === 'desc' ? (
            <ChevronDownIcon className="w-3.5 h-3.5" />
          ) : (
            <ChevronUpIcon className="w-3.5 h-3.5" />
          )
        ) : (
          <ArrowUpDownIcon className="w-3.5 h-3.5 opacity-60" />
        )}
      </button>
    </th>
  );
};

export function TableHeader() {
  return (
    <thead>
      <tr className="text-xs text-zinc-400 border-b border-zinc-800/50 bg-zinc-950/20">
        <th className="text-left pl-8 py-4 font-semibold uppercase tracking-wider">KOIN</th>
        <SortableHeader label="LAUNCH" field="ageMinutes" />
        <SortableHeader label="BONDING" align="center" field="curveProgress" className="hidden sm:table-cell" />
        <SortableHeader label="MCAP" align="right" field="mc" className="hidden md:table-cell" />
        <th className="text-right py-4 font-semibold uppercase tracking-wider hidden lg:table-cell text-zinc-400">TOP 10</th>
        <SortableHeader label="LIQ" align="right" field="liq" className="hidden lg:table-cell" />
        <SortableHeader label="SCORE" align="center" field="score" />
        <th className="w-10" />
      </tr>
    </thead>
  );
}
