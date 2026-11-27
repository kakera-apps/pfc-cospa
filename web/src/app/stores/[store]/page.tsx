import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  ALL_FOODS,
  STORE_LIST,
  STORE_MAP,
  StoreId,
  getFoodsByStore,
  sortFoods,
} from "@/lib/foods";
import { RankingExplorer } from "@/components/RankingExplorer";
import { AffiliateBanner } from "@/components/AffiliateBanner";

export const dynamicParams = false;

export function generateStaticParams() {
  return STORE_LIST.filter((s) => s.id !== "benchmark").map((store) => ({
    store: store.id,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { store: string };
}): Metadata {
  const storeMeta = STORE_MAP[params.store as StoreId];
  if (!storeMeta) return {};

  return {
    title: `${storeMeta.name} タンパク質1g＆100kcalコスパ最強ランキング`,
    description: storeMeta.description,
    alternates: {
      canonical: `/stores/${storeMeta.id}/`,
    },
  };
}

export default function StorePage({ params }: { params: { store: string } }) {
  const storeId = params.store as StoreId;
  const storeMeta = STORE_MAP[storeId];
  if (!storeMeta || storeId === "benchmark") {
    notFound();
  }

  const storeFoods = getFoodsByStore(storeId);
  const sorted = sortFoods(storeFoods, "protein-cospa");
  const cheapest = sorted[0];
  const avgYenPerProtein = Number(
    (
      storeFoods.reduce((sum, f) => sum + f.yenPerProtein, 0) /
      Math.max(storeFoods.length, 1)
    ).toFixed(1)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>全店舗ランキングへ戻る</span>
        </Link>

        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <span
            className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-bold ${storeMeta.badgeClass}`}
          >
            店舗別ランキング
          </span>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {storeMeta.name}のタンパク質＆カロリーコスパ最強ランキング
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {storeMeta.description}
          </p>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4 tabular-nums">
            <div>
              <span className="block text-[11px] text-slate-500">掲載商品数</span>
              <span className="text-xl font-extrabold text-slate-900">
                {storeFoods.length}
                <span className="ml-0.5 text-xs font-semibold">品</span>
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500">
                タンパク質1g平均
              </span>
              <span className="text-xl font-extrabold text-slate-900">
                {avgYenPerProtein}
                <span className="ml-0.5 text-xs font-semibold">円</span>
              </span>
            </div>
            {cheapest && (
              <div className="col-span-2 sm:col-span-1">
                <span className="block text-[11px] text-slate-500">店舗内最安</span>
                <span className="text-sm font-bold text-emerald-700 line-clamp-1">
                  {cheapest.name}（{cheapest.yenPerProtein}円/g）
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <RankingExplorer foods={ALL_FOODS} fixedStore={storeId} />

      <AffiliateBanner />

      {/* 他店舗への内部リンク */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900">他の店舗ランキングを見る</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {STORE_LIST.filter(
            (s) => s.id !== "benchmark" && s.id !== storeId
          ).map((other) => (
            <Link
              key={other.id}
              href={`/stores/${other.id}/`}
              className="inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {other.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
