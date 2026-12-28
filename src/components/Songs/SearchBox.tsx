import { Ref } from 'react';
import styles from './Results.module.scss';
import { IconSearch } from '@tabler/icons-react';
import { useMainContext } from '@/utils/context';
import { clampNumber } from './search';

export default function SearchBox({
  ref,
  query,
  onChange,
  onEnter,
  label,
  placeholder,
}: {
  ref?: Ref<HTMLInputElement>;
  query: string;
  onChange: (value: string) => void;
  onEnter: () => void;
  label: string;
  placeholder?: string;
}) {
  const { songs } = useMainContext();
  return (
    <div className={styles.find}>
      <IconSearch />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={query}
        enterKeyHint="search"
        autoComplete="off"
        placeholder={placeholder ?? 'Number, title or words'}
        onChange={(event) => onChange(clampNumber(event.target.value, songs.length))}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            event.preventDefault();
            onEnter();
          }
        }}
      />
    </div>
  );
}
