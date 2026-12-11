import { cx } from "../lib/cx";

const TONES = {
  error: "bg-danger-soft text-danger",
  success: "bg-success-soft text-success",
  info: "bg-accent-soft text-accent",
};

/** Inline feedback. Errors announce themselves; successes are polite. */
export default function Notice({ tone = "error", children }) {
  if (!children) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "motion-rise rounded-control px-3.5 py-2.5 text-sm leading-snug",
        TONES[tone],
      )}
    >
      {children}
    </div>
  );
}
