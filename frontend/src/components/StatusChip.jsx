import { cx } from "../lib/cx";

export default function StatusChip({ status }) {
  const confirmed = status === "confirmed";
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-pill px-2 py-0.5 text-2xs font-semibold uppercase",
        confirmed
          ? "bg-success-soft text-success"
          : "bg-surface-sunken text-ink-muted",
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "size-1.5 rounded-full",
          confirmed ? "bg-success" : "bg-ink-faint",
        )}
      />
      {confirmed ? "Confirmed" : "Cancelled"}
    </span>
  );
}
