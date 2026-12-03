import { IosSpinner } from "@/components/ui/IosSpinner";

export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-64 items-center justify-center text-slate-300"
    >
      <div className="flex items-center gap-3">
        <IosSpinner label="Loading admin page" className="size-6 text-cyan-300" />
        <span aria-hidden="true" className="text-sm">
          Loading...
        </span>
      </div>
    </div>
  );
}
