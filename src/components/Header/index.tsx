import { ReactNode } from 'react';
import styles from './Header.module.scss';
import { IconAdjustments, IconBook, IconHeart, IconMusic } from '@tabler/icons-react';
import { Link, NavLink, useLocation } from 'react-router';

export default function Header({
  themeToggle,
  onSettings,
}: {
  themeToggle: ReactNode;
  onSettings: () => void;
}) {
  const { pathname } = useLocation();
  return (
    <header className={styles.header}>
      <nav aria-label="Library">
        <Link className={styles.brand} to="/home">
          <IconBook />
          Hymns for All Times
        </Link>
        <Link
          className={styles.songs}
          to="/songs/index"
          aria-label="Songs"
          title="Songs"
          aria-current={
            ['/songs', '/songs/index', '/search'].includes(pathname) ? 'page' : undefined
          }
        >
          <IconMusic />
          <span>Songs</span>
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
        {themeToggle}
        <button type="button" aria-label="Settings" title="Settings" onClick={onSettings}>
          <IconAdjustments />
        </button>
      </nav>
    </header>
  );
}
