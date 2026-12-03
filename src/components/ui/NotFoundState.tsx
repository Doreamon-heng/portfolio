export function NotFoundState({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/70 bg-slate-900/30 px-5 text-center"
    >
      <p className="text-sm font-semibold text-slate-200">Not Found</p>
      <p className="mt-1 text-xs text-slate-400">{message}</p>
    </div>
  );
}
