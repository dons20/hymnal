import { ReactNode } from 'react';
import styles from './Presentation.module.scss';
import { IconX } from '@tabler/icons-react';

export function SongTitle({ song }: { song: Song }) {
  return (
    <div className={styles.song}>
      <strong>{song.number}</strong>
      <span>{song.title}</span>
    </div>
  );
}

export default function TopBar({
  children,
  themeToggle,
  onLeave,
}: {
  children: ReactNode;
  themeToggle: ReactNode;
  onLeave: () => void;
}) {
  return (
    <header className={styles.top}>
      {children}
      <div className={styles.actions}>
        {themeToggle}
        <button
          type="button"
          aria-label="Leave presentation"
          title="Leave presentation"
          onClick={onLeave}
        >
          <IconX />
        </button>
      </div>
    </header>
  );
}
