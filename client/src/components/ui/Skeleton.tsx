export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-subtle ${className}`}
      aria-hidden="true"
    />
  );
}
