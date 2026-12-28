import styles from './Results.module.scss';
import { IconHeart } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { saveFavourite } from '@/helpers';
import { useMainContext } from '@/utils/context';

export default function Favourite({ number }: { number: number }) {
  const { favourites, setFavourites } = useMainContext();
  const index = number - 1;
  const saved = favourites.includes(index);
  async function toggle() {
    try {
      await saveFavourite(index, !saved);
    } catch {
      notifications.show({
        id: 'favourite-storage',
        message: 'Storage is unavailable. Changes to favourites will last until you reload.',
        color: 'orange',
      });
    }
    setFavourites((current) =>
      saved
        ? current.filter((i) => i !== index)
        : current.includes(index)
          ? current
          : [...current, index]
    );
  }
  return (
    <button
      type="button"
      className={styles.heart}
      aria-label={`Favourite hymn ${number}`}
      aria-pressed={saved}
      title={saved ? 'Remove from favourites' : 'Add to favourites'}
      onClick={toggle}
    >
      <IconHeart fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
