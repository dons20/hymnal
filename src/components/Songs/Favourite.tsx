import styles from './Results.module.scss';
import { IconHeart } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { favouriteKeys } from '@/data/catalogue';
import { saveFavourite } from '@/helpers';
import { useMainContext } from '@/utils/context';

export default function Favourite({ song }: { song: Song }) {
  const { favourites, setFavourites } = useMainContext();
  const keys = favouriteKeys(song);
  const index = keys[0];
  const saved = keys.some((key) => favourites.includes(key));
  async function toggle() {
    try {
      if (saved) await Promise.all(keys.map((key) => saveFavourite(key, false)));
      else await saveFavourite(index, true);
    } catch {
      notifications.show({
        id: 'favourite-storage',
        message: 'Storage is unavailable. Changes to favourites will last until you reload.',
        color: 'orange',
      });
    }
    setFavourites((current) =>
      saved
        ? current.filter((i) => !keys.includes(i))
        : current.includes(index)
          ? current
          : [...current, index]
    );
  }
  return (
    <button
      type="button"
      className={styles.heart}
      aria-label={`Favourite hymn ${song.number}`}
      aria-pressed={saved}
      title={saved ? 'Remove from favourites' : 'Add to favourites'}
      onClick={toggle}
    >
      <IconHeart fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
