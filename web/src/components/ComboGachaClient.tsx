"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, RefreshCw, Share2, Sparkles } from "lucide-react";
import { FoodItem, STORE_LIST, STORE_MAP, StoreId } from "@/lib/foods";
import { PfcBar } from "@/components/PfcBar";

interface ComboGachaClientProps {
  foods: FoodItem[];
}

interface ComboResult {
  items: FoodItem[];
  totalPrice: number;
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  yenPerProtein: number;
  pPct: number;
  fPct: number;
  cPct: number;
}

function pickOptimalCombo(
  pool: FoodItem[],
  budget: number,
  targetProtein: number,
  deterministic = false
): ComboResult | null {
  const candidates = pool.filter((f) => !f.isBenchmark && f.price <= budget);
  if (candidates.length === 0) return null;

  let bestItems: FoodItem[] = [];
  let bestScore = -1;

  if (deterministic) {
    // 初回SSR/Hydration一致のため、コスパ順で決定論的に組み合わせを作成
    const sorted = [...candidates].sort(
      (a, b) => a.yenPerProtein - b.yenPerProtein
    );
    let spent = 0;
    let protein = 0;
    for (const item of sorted) {
      if (bestItems.length >= 4) break;
      if (spent + item.price <= budget) {
        bestItems.push(item);
        spent += item.price;
        protein += item.protein;
        if (protein >= targetProtein && bestItems.length >= 2) break;
      }
    }
  } else {
    // ガチャ実行時はランダム性を入れつつ予算内でタンパク質を最大化
    for (let trial = 0; trial < 120; trial++) {
      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      const chosen: FoodItem[] = [];
      let spent = 0;
      let protein = 0;

      for (const item of shuffled) {
        if (chosen.length >= 4) break;
        if (spent + item.price <= budget) {
          chosen.push(item);
          spent += item.price;
          protein += item.protein;
          if (protein >= targetProtein && chosen.length >= 2) break;
        }
      }

      if (chosen.length === 0) continue;

      const reached = protein >= targetProtein ? 1000 : 0;
      const proteinDiffPenalty = Math.abs(protein - targetProtein) * 2;
      const cospaScore = (protein / Math.max(spent, 1)) * 500;
      const score = reached + cospaScore - proteinDiffPenalty;

      if (score > bestScore) {
        bestScore = score;
        bestItems = chosen;
      }
    }
  }

  if (bestItems.length === 0) return null;

  const totalPrice = bestItems.reduce((s, i) => s + i.price, 0);
  const totalCalories = Math.round(
    bestItems.reduce((s, i) => s + i.calories, 0)
  );
  const totalProtein = Number(
    bestItems.reduce((s, i) => s + i.protein, 0).toFixed(1)
  );
  const totalFat = Number(bestItems.reduce((s, i) => s + i.fat, 0).toFixed(1));
  const totalCarbs = Number(
    bestItems.reduce((s, i) => s + i.carbs, 0).toFixed(1)
  );

  const pCal = totalProtein * 4;
  const fCal = totalFat * 9;
  const cCal = totalCarbs * 4;
  const sumCal = pCal + fCal + cCal || 1;
  const pPct = Math.round((pCal / sumCal) * 100);
  const fPct = Math.round((fCal / sumCal) * 100);
  const cPct = Math.max(0, 100 - pPct - fPct);

  return {
    items: bestItems,
    totalPrice,
    totalCalories,
    totalProtein,
    totalFat,
    totalCarbs,
    yenPerProtein: Number((totalPrice / Math.max(totalProtein, 1)).toFixed(1)),
    pPct,
    fPct,
    cPct,
  };
}

export function ComboGachaClient({ foods }: ComboGachaClientProps) {
  const [store, setStore] = useState<StoreId | "all">("seven-eleven");
  const [budget, setBudget] = useState<number>(600);
  const [targetProtein, setTargetProtein] = useState<number>(35);
  const [result, setResult] = useState<ComboResult | null>(() =>
    pickOptimalCombo(
      foods.filter((f) => f.store === "seven-eleven"),
      600,
      35,
      true
    )
  );
  const [copied, setCopied] = useState(false);

  const runGacha = () => {
    const pool =
      store === "all"
        ? foods.filter((f) => !f.isBenchmark)
        : foods.filter((f) => f.store === store);
    setResult(pickOptimalCombo(pool, budget, targetProtein));
    setCopied(false);
  };

  const storeLabel = store === "all" ? "コンビニ・スーパーMIX" : STORE_MAP[store].name;

  const shareText = result
    ? `【${storeLabel} 予算${budget}円ガチャ】\n` +
      result.items.map((i) => `・${i.name}（${i.price}円）`).join("\n") +
      `\n合計 ${result.totalPrice}円 / タンパク質 ${result.totalProtein}g（1gあたり${result.yenPerProtein}円）\n#PFCコスパランク`
    : "";

  const handleCopy = async () => {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}`;

  return (
    <div className="space-y-6">
      {/* 設定パネル */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <span className="block text-xs font-semibold text-slate-600 mb-2">
            1. お店を選ぶ
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStore("all")}
              className={`min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition ${
                store === "all"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              全店舗MIX
            </button>
            {STORE_LIST.filter((s) => s.id !== "benchmark").map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStore(s.id)}
                className={`min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition ${
                  store === s.id
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="budget-range">2. 上限予算</label>
              <span className="text-base font-extrabold text-emerald-700 tabular-nums">
                {budget.toLocaleString()}円
              </span>
            </div>
            <input
              id="budget-range"
              type="range"
              min={300}
              max={1500}
              step={50}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>300円</span>
              <span>900円</span>
              <span>1,500円</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="protein-range">3. 目標タンパク質</label>
              <span className="text-base font-extrabold text-emerald-700 tabular-nums">
                {targetProtein}g以上
              </span>
            </div>
            <input
              id="protein-range"
              type="range"
              min={20}
              max={60}
              step={5}
              value={targetProtein}
              onChange={(e) => setTargetProtein(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>20g</span>
              <span>40g</span>
              <span>60g</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={runGacha}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>この条件で最強セットをガチャる</span>
        </button>
      </div>

      {/* 結果カード */}
      {result ? (
        <div className="rounded-2xl border-2 border-emerald-500/40 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {storeLabel}・おすすめセット
            </span>
            <button
              type="button"
              onClick={runGacha}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>別パターンを見る</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-center tabular-nums">
            <div>
              <span className="block text-[11px] text-slate-500">合計金額</span>
              <span className="text-xl font-extrabold text-slate-900">
                {result.totalPrice.toLocaleString()}
                <span className="text-xs font-semibold">円</span>
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500">合計タンパク質</span>
              <span className="text-xl font-extrabold text-emerald-700">
                {result.totalProtein}
                <span className="text-xs font-semibold">g</span>
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500">1gあたり</span>
              <span className="text-xl font-extrabold text-slate-900">
                {result.yenPerProtein}
                <span className="text-xs font-semibold">円</span>
              </span>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>合計PFCバランス</span>
              <span className="tabular-nums">{result.totalCalories} kcal</span>
            </div>
            <PfcBar
              protein={result.totalProtein}
              fat={result.totalFat}
              carbs={result.totalCarbs}
              pPct={result.pPct}
              fPct={result.fPct}
              cPct={result.cPct}
            />
          </div>

          <ul className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
            {result.items.map((item, i) => (
              <li
                key={`${item.slug}-${i}`}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <Link
                    href={`/items/${item.slug}/`}
                    className="text-sm font-bold text-slate-900 hover:text-emerald-700 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {STORE_MAP[item.store].shortName} / P {item.protein}g /{" "}
                    {item.calories}kcal
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-slate-800 tabular-nums">
                  {item.price.toLocaleString()}円
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-2.5 pt-4 border-t border-slate-100">
            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xで結果をシェア</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>コピーしました</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>結果をテキストコピー</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          この予算内では組み合わせを作れませんでした。予算を少し上げてお試しください。
        </div>
      )}
    </div>
  );
}
