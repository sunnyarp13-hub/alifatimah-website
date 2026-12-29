/** Kontrol bersama Studio dan form buat undangan (ramah sentuhan: tinggi minimal 44px). */
export const chip = (on: boolean) => `min-h-11 rounded-xl border px-3 py-2 text-sm ${on ? "border-violet bg-violet text-white" : "border-[#d9c7e0] bg-white"}`;
export const field = "w-full min-h-11 rounded-xl border border-[#d9c7e0] bg-white px-3 text-base";
export const primary = "min-h-12 rounded-full bg-deep px-6 text-sm font-semibold text-white disabled:opacity-50";
export const secondary = "inline-flex min-h-12 items-center justify-center rounded-full border border-deep px-5 text-sm font-semibold text-deep";

export function Choice<T extends string>({ label, options, value, onPick }: { label: string; options: Record<T, string>; value: T; onPick: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.entries(options) as [T, string][]).map(([k, name]) => <button key={k} type="button" aria-pressed={value === k} className={chip(value === k)} onClick={() => onPick(k)}>{name}</button>)}
      </div>
    </fieldset>
  );
}
