import styles from './Header.module.scss';
import { IconAdjustments, IconBook, IconHeart, IconListNumbers } from '@tabler/icons-react';
import { Link, NavLink, useLocation } from 'react-router';

export default function Header({ onSettings }: { onSettings: () => void }) {
  const { pathname } = useLocation();
  return (
    <header className={styles.header}>
      <nav aria-label="Library">
        <Link className={styles.brand} to="/home">
          <IconBook />
          Hymns for All Times
        </Link>
        <Link
          className={styles.index}
          to="/songs/index"
          aria-label="Index"
          title="Index"
          aria-current={
            ['/songs', '/songs/index', '/search'].includes(pathname) ? 'page' : undefined
          }
        >
          <IconListNumbers />
          <span>Index</span>
        </Link>
        <NavLink
          className={styles.favourites}
          aria-label="Favourites"
          title="Favourites"
          to="/songs/favourites"
        >
          <IconHeart />
          <span>Favourites</span>
        </NavLink>
        <button type="button" aria-label="Settings" title="Settings" onClick={onSettings}>
          <IconAdjustments />
        </button>
      </nav>
    </header>
  );
}
