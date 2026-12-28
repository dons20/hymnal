import { Ref, useRef } from 'react';
import styles from './Results.module.scss';
import { IconSearch } from '@tabler/icons-react';
import { useMergedRef, useWindowEvent } from '@mantine/hooks';
import { useMainContext } from '@/utils/context';
import { clampNumber } from './search';

export default function SearchBox({
  ref,
  query,
  onChange,
  onEnter,
  label,
  placeholder,
  quickNumbers = false,
}: {
  ref?: Ref<HTMLInputElement>;
  query: string;
  onChange: (value: string) => void;
  onEnter: () => void;
  label: string;
  placeholder?: string;
  quickNumbers?: boolean;
}) {
  const { songs } = useMainContext();
  const input = useRef<HTMLInputElement>(null);
  const merged = useMergedRef(ref, input);
  useWindowEvent('keydown', (event) => {
    if (
      !quickNumbers ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      !/^\d$/.test(event.key)
    ) {
      return;
    }
    if (
      input.current?.closest('[inert]') ||
      (event.target instanceof Element && event.target.closest('input,select,dialog'))
    ) {
      return;
    }
    event.preventDefault();
    input.current?.focus();
    onChange(event.key);
  });
  return (
    <div className={styles.find}>
      <IconSearch />
      <input
        ref={merged}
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
