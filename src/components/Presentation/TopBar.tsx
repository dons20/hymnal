import { ReactNode } from 'react';
import styles from './Presentation.module.scss';
import { IconX } from '@tabler/icons-react';

export default function TopBar({
  children,
  onLeave,
}: {
  children: ReactNode;
  onLeave: () => void;
}) {
  return (
    <div className={styles.top}>
      {children}
      <button
        type="button"
        aria-label="Leave presentation"
        title="Leave presentation"
        onClick={onLeave}
      >
        <IconX />
      </button>
    </div>
  );
}
