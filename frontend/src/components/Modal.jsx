import { useEffect, useRef } from "react";
import { animateDialogIn, animateDialogOut } from "../lib/motion";

/**
 * A native <dialog> opened with showModal(), so the focus trap, Escape, the
 * inert background and the backdrop are the platform's job. GSAP runs the
 * open and close timeline, because a dialog has no exit animation of its own.
 *
 * The parent owns `open`; when it turns false the panel animates out and only
 * then is the dialog removed from the top layer and `onClose` called.
 */
export default function Modal({ open, onRequestClose, onClose, labelledBy, children }) {
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const closingRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (open && !dialog.open) {
      closingRef.current = false;
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
      animateDialogIn(panelRef.current);
      return undefined;
    }

    if (!open && dialog.open && !closingRef.current) {
      closingRef.current = true;
      animateDialogOut(panelRef.current, () => {
        if (dialog.open) dialog.close();
        document.documentElement.style.overflow = "";
        closingRef.current = false;
        onClose?.();
      });
    }

    return undefined;
  }, [open, onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    function handleCancel(event) {
      // Escape: let the panel animate out instead of vanishing.
      event.preventDefault();
      onRequestClose?.();
    }

    dialog.addEventListener("cancel", handleCancel);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      document.documentElement.style.overflow = "";
    };
  }, [onRequestClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      className="modal"
      onClick={(event) => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) onRequestClose?.();
      }}
    >
      <div ref={panelRef}>{children}</div>
    </dialog>
  );
}
