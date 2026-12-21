import { useLayoutEffect, useRef, type ReactNode } from 'react';
import './Dialog.css';

interface Props {
  /** Leave out when the player has to choose something. */
  onClose?: () => void;
  children: ReactNode;
}

export function Dialog({ onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  // Closing before the element is removed gives focus back to the button that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const closed = () => {
    if (ref.current?.open) return; // a late event from React mounting twice in development
    if (onClose) onClose();
    else ref.current?.showModal(); // Chrome closes on a second Escape no matter what, so a required choice opens again
  };

  return (
    <dialog
      ref={ref}
      onCancel={e => {
        e.preventDefault();
        onClose?.();
      }}
      onClose={closed}
    >
      {children}
    </dialog>
  );
}
