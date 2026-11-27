import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import {
  ALL_FOODS,
  CATEGORY_LABELS,
  STORE_MAP,
  getFoodBySlug,
  sortFoods,
} from "@/lib/foods";
import { PfcBar } from "@/components/PfcBar";
import { AffiliateBanner } from "@/components/AffiliateBanner";
import { getAmazonSearchUrl, getRakutenSearchUrl } from "@/lib/affiliate";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_FOODS.map((food) => ({ slug: food.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const food = getFoodBySlug(params.slug);
  if (!food) return {};
  const store = STORE_MAP[food.store];

  return {
    title: `${food.name}（${store.shortName}）のタンパク質1g単価・PFCコスパ`,
    description: `${store.name}「${food.name}」は参考価格${food.price}円・タンパク質${food.protein}g（1gあたり${food.yenPerProtein}円）・${food.calories}kcal（100kcalあたり${food.yenPer100Kcal}円）。PFCバランスとコスパ評価を詳しく解説。`,
    alternates: {
      canonical: `/items/${food.slug}/`,
    },
  };
}

export default function ItemDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const food = getFoodBySlug(params.slug);
  if (!food) {
    notFound();
  }

  const store = STORE_MAP[food.store];
  const allRanked = sortFoods(
    ALL_FOODS.filter((f) => !f.isBenchmark),
    "protein-cospa"
  );
  const rankIndex = allRanked.findIndex((f) => f.slug === food.slug);
  const related = sortFoods(
    ALL_FOODS.filter(
      (f) => f.slug !== food.slug && (f.store === food.store || f.category === food.category)
    ),
    "protein-cospa"
  ).slice(0, 4);

  const amazonUrl = getAmazonSearchUrl(food.searchKeyword);
  const rakutenUrl = getRakutenSearchUrl(food.searchKeyword);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      <div className="flex items-center justify-between text-xs">
        <Link
          href={food.store === "benchmark" ? "/" : `/stores/${food.store}/`}
          className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {food.store === "benchmark"
              ? "ランキングへ戻る"
              : `${store.name}一覧へ戻る`}
          </span>
        </Link>
        {rankIndex >= 0 && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800 border border-emerald-200 tabular-nums">
            全店舗タンパク質コスパ {rankIndex + 1}位 / {allRanked.length}商品
          </span>
        )}
      </div>

      {/* メインカード */}
      <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-bold ${store.badgeClass}`}
          >
            {store.name}
          </span>
          <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {CATEGORY_LABELS[food.category]}
          </span>
          <span className="text-xs text-slate-500">{food.serving}</span>
        </div>

        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
          {food.name}
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{food.note}</p>

        {/* KPI 4分割 */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
            <span className="block text-[11px] font-semibold text-emerald-800">
              タンパク質1gあたり
            </span>
            <span className="mt-1 block text-2xl font-extrabold text-emerald-700">
              {food.yenPerProtein}
              <span className="ml-0.5 text-xs font-semibold">円</span>
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <span className="block text-[11px] font-semibold text-slate-600">
              100kcalあたり
            </span>
            <span className="mt-1 block text-2xl font-extrabold text-slate-900">
              {food.yenPer100Kcal}
              <span className="ml-0.5 text-xs font-semibold">円</span>
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <span className="block text-[11px] font-semibold text-slate-600">
              参考価格（税込）
            </span>
            <span className="mt-1 block text-2xl font-extrabold text-slate-900">
              {food.price.toLocaleString()}
              <span className="ml-0.5 text-xs font-semibold">円</span>
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <span className="block text-[11px] font-semibold text-slate-600">
              エネルギー
            </span>
            <span className="mt-1 block text-2xl font-extrabold text-slate-900">
              {food.calories}
              <span className="ml-0.5 text-xs font-semibold">kcal</span>
            </span>
          </div>
        </div>

        {/* PFC詳細 */}
        <div className="mt-6 rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-slate-900">
              PFCバランス（カロリー構成比）
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              P {food.pPct}% : F {food.fPct}% : C {food.cPct}%
            </span>
          </div>
          <PfcBar
            protein={food.protein}
            fat={food.fat}
            carbs={food.carbs}
            pPct={food.pPct}
            fPct={food.fPct}
            cPct={food.cPct}
          />
          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            100kcalあたりタンパク質: <strong>{food.proteinPer100Kcal}g</strong> ／
            高タンパク低脂質スコア（P/F比）: <strong>{food.pfRatio}pt</strong>
          </p>
        </div>

        {/* まとめ買い・関連アフィリエイトCTA */}
        <div className="mt-6 rounded-2xl bg-slate-50 p-5 border border-slate-200">
          <p className="text-xs font-semibold text-slate-600">
            PR・通販でまとめ買いして単価をさらに下げる
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <a
              href={amazonUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-bold text-white shadow-sm hover:bg-slate-800"
            >
              <span>Amazonで「{food.searchKeyword}」を探す</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={rakutenUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40"
            >
              <span>楽天市場で価格を比較する</span>
              <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>

      {/* 関連商品 */}
      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            あわせて比較したい高コスパ食品
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/items/${item.slug}/`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {STORE_MAP[item.store].shortName}
                  </span>
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {item.price}円 / P {item.protein}g / {item.calories}kcal
                  </p>
                </div>
                <span className="shrink-0 text-right tabular-nums">
                  <span className="block text-lg font-extrabold text-emerald-700">
                    {item.yenPerProtein}円
                  </span>
                  <span className="block text-[10px] text-slate-500">/ P1g</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ガチャ導線 */}
      <div className="flex justify-center">
        <Link
          href="/gacha/"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>予算別PFC組み合わせガチャを回す</span>
        </Link>
      </div>

      <AffiliateBanner />
    </div>
  );
}
