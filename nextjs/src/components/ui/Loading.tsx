interface LoadingProps {
  label?: string;
}

export function Loading({ label = "Loading..." }: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <span className="loading loading-spinner loading-md text-[#E31E24]" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
