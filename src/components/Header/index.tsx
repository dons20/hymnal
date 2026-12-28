import styles from './Header.module.scss';
import { IconAdjustments, IconBook, IconHeart } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router';

export default function Header({ onSettings }: { onSettings: () => void }) {
  const { pathname } = useLocation();
  const saved = pathname === '/songs/favourites';
  return (
    <header className={styles.header}>
      <div>
        <Link className={styles.brand} to="/songs/index">
          <IconBook />
          Hymns for All Times
        </Link>
        <Link
          className={styles.favourites}
          aria-current={saved ? 'page' : undefined}
          aria-label="Favourites"
          title="Favourites"
          to={saved ? '/songs/index' : '/songs/favourites'}
        >
          <IconHeart />
          <span>Favourites</span>
        </Link>
        <button type="button" aria-label="Settings" title="Settings" onClick={onSettings}>
          <IconAdjustments />
        </button>
      </div>
    </header>
  );
}
