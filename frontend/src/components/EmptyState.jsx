export default function EmptyState({ title, description, action }) {
  return (
    <div className="motion-rise rounded-card border border-dashed border-line-strong px-6 py-14 text-center">
      <p className="text-base font-medium text-ink">{title}</p>
      {description && (
        <p className="mx-auto mt-1.5 max-w-[38ch] text-sm text-ink-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
