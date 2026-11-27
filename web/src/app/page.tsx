import Link from "next/link";
import { ChevronRight, Sparkles, TrendingDown } from "lucide-react";
import { ALL_FOODS, STORE_LIST, sortFoods } from "@/lib/foods";
import { RankingExplorer } from "@/components/RankingExplorer";
import { AffiliateBanner } from "@/components/AffiliateBanner";

export default function HomePage() {
  const nonBenchmarks = ALL_FOODS.filter((f) => !f.isBenchmark);
  const topProtein = sortFoods(nonBenchmarks, "protein-cospa")[0];
  const topKcal = sortFoods(nonBenchmarks, "calorie-cospa")[0];
  const topPf = sortFoods(nonBenchmarks, "pf-ratio")[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10 space-y-10">
      {/* ヒーロー */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
          <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>全{ALL_FOODS.length}商品をタンパク質1g単価＆100kcal単価で比較</span>
        </div>

        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
          コンビニ・スーパーの
          <span className="text-emerald-600">タンパク質1gあたり最安</span>
          ランキング
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
          セブン・ローソン・ファミマ・業務スーパー・一般スーパーの定番食品を「タンパク質1g何円」「100kcal何円」「高タンパク低脂質」で一発比較。筋トレ・ダイエット・食費節約の最適解が見つかります。
        </p>

        {/* 部門別No.1 サマリー */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Link
            href={`/items/${topProtein.slug}/`}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
          >
            <span className="text-[11px] font-semibold text-emerald-700">
              タンパク質1g最安 No.1
            </span>
            <p className="mt-1 text-sm font-bold text-slate-900 line-clamp-1">
              {topProtein.name}
            </p>
            <p className="mt-1 text-xl font-extrabold text-emerald-700 tabular-nums">
              {topProtein.yenPerProtein}
              <span className="ml-0.5 text-xs font-semibold">円 / g</span>
            </p>
          </Link>

          <Link
            href={`/items/${topKcal.slug}/`}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
          >
            <span className="text-[11px] font-semibold text-sky-700">
              100kcal最安 No.1
            </span>
            <p className="mt-1 text-sm font-bold text-slate-900 line-clamp-1">
              {topKcal.name}
            </p>
            <p className="mt-1 text-xl font-extrabold text-sky-700 tabular-nums">
              {topKcal.yenPer100Kcal}
              <span className="ml-0.5 text-xs font-semibold">円 / 100kcal</span>
            </p>
          </Link>

          <Link
            href={`/items/${topPf.slug}/`}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
          >
            <span className="text-[11px] font-semibold text-amber-700">
              高タンパク低脂質 No.1
            </span>
            <p className="mt-1 text-sm font-bold text-slate-900 line-clamp-1">
              {topPf.name}
            </p>
            <p className="mt-1 text-xl font-extrabold text-amber-700 tabular-nums">
              P {topPf.protein}g / F {topPf.fat}g
            </p>
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href="/gacha/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>予算×目標タンパク質で最強セットをガチャる</span>
          </Link>
        </div>
      </section>

      {/* メインランキング */}
      <section aria-labelledby="ranking-heading">
        <h2 id="ranking-heading" className="sr-only">
          コスパ最強食品ランキング
        </h2>
        <RankingExplorer foods={ALL_FOODS} />
      </section>

      {/* アフィリエイト比較バナー */}
      <AffiliateBanner />

      {/* 店舗別SEOリンク集 */}
      <section aria-labelledby="stores-heading" className="space-y-4">
        <h2 id="stores-heading" className="text-lg font-bold text-slate-900">
          店舗別コスパ最強ランキング
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STORE_LIST.filter((s) => s.id !== "benchmark").map((store) => {
            const count = ALL_FOODS.filter((f) => f.store === store.id).length;
            return (
              <Link
                key={store.id}
                href={`/stores/${store.id}/`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-bold ${store.badgeClass}`}
                    >
                      {store.name}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {count}商品
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {store.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 group-hover:underline">
                  <span>{store.shortName}のランキングを見る</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
