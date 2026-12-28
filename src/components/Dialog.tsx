import { ReactNode, useLayoutEffect, useRef } from 'react';
import { IconX } from '@tabler/icons-react';

export default function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-label={title} onCancel={onClose}>
      <div className="dialogHeading">
        <h2>{title}</h2>
        <button type="button" aria-label="Close" onClick={onClose}>
          <IconX />
        </button>
      </div>
      {children}
    </dialog>
  );
}
