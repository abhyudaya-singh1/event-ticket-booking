import { cx } from "../lib/cx";

/** A labelled control. The label wraps the input, so the pairing is implicit. */
export default function Field({ label, hint, error, className, children }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-xs font-medium tracking-[0.01em] text-ink-soft">
        {label}
      </span>
      {children}
      {hint && !error && (
        <span className="mt-1.5 block text-xs text-ink-faint">{hint}</span>
      )}
      {error && <span className="mt-1.5 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function TextInput({ className, ...props }) {
  return <input className={cx("field-input", className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cx("field-input appearance-none pr-8", className)} {...props}>
      {children}
    </select>
  );
}
