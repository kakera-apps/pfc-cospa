interface PfcBarProps {
  protein: number;
  fat: number;
  carbs: number;
  pPct: number;
  fPct: number;
  cPct: number;
  compact?: boolean;
}

export function PfcBar({
  protein,
  fat,
  carbs,
  pPct,
  fPct,
  cPct,
  compact = false,
}: PfcBarProps) {
  return (
    <div className="w-full">
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={`PFCバランス タンパク質${pPct}% 脂質${fPct}% 炭水化物${cPct}%`}
      >
        <div
          className="bg-emerald-500"
          style={{ width: `${pPct}%` }}
          title={`タンパク質 ${pPct}%`}
        />
        <div
          className="bg-amber-400"
          style={{ width: `${fPct}%` }}
          title={`脂質 ${fPct}%`}
        />
        <div
          className="bg-sky-400"
          style={{ width: `${cPct}%` }}
          title={`炭水化物 ${cPct}%`}
        />
      </div>
      <div
        className={`mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums ${
          compact ? "text-[11px]" : "text-xs"
        } text-slate-600`}
      >
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <strong className="font-semibold text-slate-800">P {protein}g</strong>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
          <span>F {fat}g</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-400" aria-hidden="true" />
          <span>C {carbs}g</span>
        </span>
      </div>
    </div>
  );
}
