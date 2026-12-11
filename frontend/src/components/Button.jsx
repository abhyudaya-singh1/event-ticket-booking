import { cx } from "../lib/cx";

const VARIANTS = {
  primary:
    "bg-ink text-paper shadow-[0_1px_2px_rgb(25_21_18/0.18)] hover:bg-ink-soft",
  accent:
    "bg-accent text-accent-ink shadow-[0_1px_2px_rgb(25_21_18/0.14)] hover:bg-accent-hover",
  secondary: "bg-surface text-ink shadow-hairline hover:bg-surface-sunken/70",
  ghost: "bg-transparent text-ink-soft hover:bg-ink/5",
  danger: "bg-transparent text-danger hover:bg-danger-soft",
};

const SIZES = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

/**
 * One button, four intents, three sizes. Press feedback lives in `.press`
 * so every pressable control in the app responds the same way.
 */
export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className,
  children,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cx(
        "press inline-flex select-none items-center justify-center gap-2 rounded-control font-medium",
        "disabled:pointer-events-none disabled:opacity-45",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="spinner size-3.5 rounded-full border-2 border-current border-t-transparent opacity-70"
        />
      )}
      {children}
    </button>
  );
}
