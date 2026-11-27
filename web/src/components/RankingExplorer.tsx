"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronRight,
  ExternalLink,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CategoryId,
  FoodItem,
  STORE_LIST,
  STORE_MAP,
  SortMetric,
  StoreId,
  sortFoods,
} from "@/lib/foods";
import { PfcBar } from "@/components/PfcBar";
import { getAmazonSearchUrl, getRakutenSearchUrl } from "@/lib/affiliate";

interface RankingExplorerProps {
  foods: FoodItem[];
  fixedStore?: StoreId;
}

const METRIC_OPTIONS: {
  id: SortMetric;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: "protein-cospa",
    label: "タンパク質1g最安",
    shortDesc: "円 / タンパク質1g が安い順",
  },
  {
    id: "calorie-cospa",
    label: "100kcal最安",
    shortDesc: "円 / 100kcal が安い順",
  },
  {
    id: "pf-ratio",
    label: "高タンパク・低脂質",
    shortDesc: "脂質に対してタンパク質が多い順",
  },
];

export function RankingExplorer({ foods, fixedStore }: RankingExplorerProps) {
  const [metric, setMetric] = useState<SortMetric>("protein-cospa");
  const [selectedStore, setSelectedStore] = useState<StoreId | "all">(
    fixedStore ?? "all"
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    "all"
  );
  const [includeBenchmark, setIncludeBenchmark] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = foods.filter((item) => {
      if (fixedStore) {
        if (item.store !== fixedStore && !(includeBenchmark && item.isBenchmark)) {
          return false;
        }
      } else {
        if (selectedStore !== "all" && item.store !== selectedStore) {
          if (!(includeBenchmark && item.isBenchmark && selectedStore !== "benchmark")) {
            return false;
          }
        }
        if (!includeBenchmark && item.isBenchmark && selectedStore !== "benchmark") {
          return false;
        }
      }

      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        if (!(includeBenchmark && item.isBenchmark)) {
          return false;
        }
      }

      if (q) {
        const hay = `${item.name} ${item.note} ${STORE_MAP[item.store].name} ${
          CATEGORY_LABELS[item.category]
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return sortFoods(list, metric);
  }, [foods, fixedStore, selectedStore, selectedCategory, includeBenchmark, query, metric]);

  const activeMetricMeta = METRIC_OPTIONS.find((m) => m.id === metric)!;

  return (
    <div className="space-y-5">
      {/* 指標切り替えタブ */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <ArrowUpDown className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>並び替え基準</span>
          </div>
          <span className="text-xs text-slate-500">{activeMetricMeta.shortDesc}</span>
        </div>

        <div
          role="tablist"
          aria-label="ランキング基準"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          {METRIC_OPTIONS.map((opt) => {
            const active = metric === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMetric(opt.id)}
                className={`min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* フィルター群 */}
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
          {!fixedStore && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="店舗フィルター">
              <button
                type="button"
                onClick={() => setSelectedStore("all")}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold border transition ${
                  selectedStore === "all"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                すべて
              </button>
              {STORE_LIST.filter((s) => s.id !== "benchmark").map((store) => {
                const active = selectedStore === store.id;
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => setSelectedStore(store.id)}
                    className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold border transition ${
                      active
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {store.shortName}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-12 items-center">
            <div className="sm:col-span-5 relative">
              <label htmlFor="food-search" className="sr-only">
                商品名で検索
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="food-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="商品名・キーワードで絞り込み（例: チくわ, 納豆）"
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="sm:col-span-3 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <label htmlFor="category-filter" className="sr-only">
                カテゴリ絞り込み
              </label>
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as CategoryId | "all")
                }
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="all">全カテゴリ</option>
                {(Object.keys(CATEGORY_LABELS) as CategoryId[])
                  .filter((k) => k !== "benchmark")
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
              </select>
            </div>

            <div className="sm:col-span-4 flex items-center justify-end">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={includeBenchmark}
                  onChange={(e) => setIncludeBenchmark(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                <span>プロテイン・通販比較を混ぜる</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* 件数表示 */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-600">
        <p>
          表示件数: <strong className="text-slate-900 tabular-nums">{filtered.length}</strong> 件
        </p>
        <p>※価格は税込参考価格</p>
      </div>

      {/* ランキングリスト */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            条件に一致する食品が見つかりませんでした
          </p>
          <p className="mt-1 text-xs text-slate-500">
            検索キーワードやカテゴリをリセットしてお試しください。
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
              if (!fixedStore) setSelectedStore("all");
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
          >
            条件をリセット
          </button>
        </div>
      ) : (
        <ol className="space-y-3">
          {filtered.map((item, idx) => {
            const storeMeta = STORE_MAP[item.store];
            const rank = idx + 1;
            const rankBadge =
              rank === 1
                ? "bg-amber-400 text-amber-950"
                : rank === 2
                ? "bg-slate-300 text-slate-900"
                : rank === 3
                ? "bg-orange-300 text-orange-950"
                : "bg-slate-100 text-slate-700";

            return (
              <li
                key={item.slug}
                className={`rounded-2xl border p-4 sm:p-5 transition hover:shadow-md ${
                  item.isBenchmark
                    ? "border-rose-200 bg-rose-50/40"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  {/* 左：順位＋商品情報 */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums ${rankBadge}`}
                    >
                      {rank}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${storeMeta.badgeClass}`}
                        >
                          {storeMeta.shortName}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {CATEGORY_LABELS[item.category]}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {item.serving}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-base font-bold text-slate-900 leading-snug">
                        <Link
                          href={`/items/${item.slug}/`}
                          className="hover:text-emerald-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
                        >
                          {item.name}
                        </Link>
                      </h3>

                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                        {item.note}
                      </p>

                      <div className="mt-3 max-w-md">
                        <PfcBar
                          protein={item.protein}
                          fat={item.fat}
                          carbs={item.carbs}
                          pPct={item.pPct}
                          fPct={item.fPct}
                          cPct={item.cPct}
                          compact
                        />
                      </div>
                    </div>
                  </div>

                  {/* 右：主要KPIと導線 */}
                  <div className="flex flex-row sm:flex-col items-end justify-between sm:justify-center gap-3 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0 sm:pl-4 sm:min-w-[190px]">
                    <div className="text-left sm:text-right">
                      {metric === "protein-cospa" && (
                        <>
                          <span className="block text-[11px] font-medium text-slate-500">
                            タンパク質1gあたり
                          </span>
                          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                            {item.yenPerProtein}
                            <span className="ml-0.5 text-xs font-semibold">円</span>
                          </span>
                        </>
                      )}
                      {metric === "calorie-cospa" && (
                        <>
                          <span className="block text-[11px] font-medium text-slate-500">
                            100kcalあたり
                          </span>
                          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                            {item.yenPer100Kcal}
                            <span className="ml-0.5 text-xs font-semibold">円</span>
                          </span>
                        </>
                      )}
                      {metric === "pf-ratio" && (
                        <>
                          <span className="block text-[11px] font-medium text-slate-500">
                            高タンパク低脂質スコア
                          </span>
                          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                            {item.pfRatio}
                            <span className="ml-0.5 text-xs font-semibold">pt</span>
                          </span>
                        </>
                      )}

                      <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {item.price.toLocaleString()}円 / {item.calories}kcal
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.isBenchmark ? (
                        <a
                          href={getAmazonSearchUrl(item.searchKeyword)}
                          target="_blank"
                          rel="sponsored nofollow noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
                        >
                          <span>最安を見る</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <a
                          href={getRakutenSearchUrl(item.searchKeyword)}
                          target="_blank"
                          rel="sponsored nofollow noopener noreferrer"
                          className="hidden sm:inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                        >
                          <span>まとめ買い</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      <Link
                        href={`/items/${item.slug}/`}
                        className="inline-flex min-h-[36px] items-center gap-0.5 rounded-lg bg-slate-100 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <span>詳細</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
