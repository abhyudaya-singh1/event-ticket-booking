const styles = {
  error: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  info: "border-sky-500/40 bg-sky-500/10 text-sky-200",
};

export default function Alert({ variant = "error", children }) {
  if (!children) return null;
  return (
    <div role="alert" className={`rounded-lg border px-4 py-3 text-sm ${styles[variant]}`}>
      {children}
    </div>
  );
}
