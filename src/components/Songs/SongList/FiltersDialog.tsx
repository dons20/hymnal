import { useState } from 'react';
import Dialog from '@/components/Dialog';
import { useMainContext } from '@/utils/context';
import { Filters, normalize } from '../search';

export const noFilters = { letter: '', range: '' };

export default function FiltersDialog({
  filters,
  apply,
  onClose,
}: {
  filters: Filters;
  apply: (filters: Filters) => void;
  onClose: () => void;
}) {
  const { songs } = useMainContext();
  const [letter, setLetter] = useState(filters.letter);
  const [range, setRange] = useState(filters.range);
  const letters = [...new Set(songs.map((s) => normalize(s.title)[0]))].sort();
  return (
    <Dialog title="Filter hymns" onClose={onClose}>
      <label>
        Title starts with
        <select value={letter} onChange={(e) => setLetter(e.target.value)}>
          <option value="">Any letter</option>
          {letters.map((value) => (
            <option key={value} value={value}>
              {value.toUpperCase()}
            </option>
          ))}
        </select>
      </label>
      <label>
        Hymn numbers
        <select value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="">All numbers</option>
          {Array.from({ length: Math.ceil(songs.length / 100) }, (_, i) => (
            <option key={i} value={i}>
              {i * 100 + 1} – {Math.min((i + 1) * 100, songs.length)}
            </option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button type="button" onClick={() => apply(noFilters)}>
          Clear filters
        </button>
        <button type="button" className="primary" onClick={() => apply({ letter, range })}>
          Apply
        </button>
      </div>
    </Dialog>
  );
}
