export default function AccountLoading() {
  return (
    <div className="grid animate-pulse gap-4">
      <div className="h-36 rounded-2xl bg-[var(--surface)]" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-28 rounded-2xl bg-[var(--surface)]" />
        <div className="h-28 rounded-2xl bg-[var(--surface)]" />
        <div className="h-28 rounded-2xl bg-[var(--surface)]" />
      </div>
    </div>
  );
}
