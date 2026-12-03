import { IosSpinner } from "@/components/ui/IosSpinner";

export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-[55vh] items-center justify-center px-6 text-slate-300"
    >
      <div className="flex items-center gap-3">
        <IosSpinner label="Loading website" className="size-6 text-cyan-300" />
        <span aria-hidden="true" className="text-sm">
          Loading...
        </span>
      </div>
    </main>
  );
}
