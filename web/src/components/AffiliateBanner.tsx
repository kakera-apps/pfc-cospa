import { ExternalLink, ShoppingBag, Utensils } from "lucide-react";
import { getDeliveryOfferUrl, getProteinOfferUrl } from "@/lib/affiliate";

export function AffiliateBanner() {
  const proteinUrl = getProteinOfferUrl();
  const deliveryUrl = getDeliveryOfferUrl();

  return (
    <section
      aria-label="コスパ改善のおすすめ比較"
      className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
          PR・食費節約の目安
        </span>
        <span className="text-xs text-slate-500">
          毎日コンビニでタンパク質30g摂ると月約1万円〜
        </span>
      </div>

      <h2 className="mt-2 text-lg font-bold text-slate-900">
        コンビニより圧倒的に安くタンパク質を摂る2つの選択肢
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        コンビニのサラダチキンはタンパク質1gあたり約10円。一方で通販のプロテインなら
        <strong className="text-emerald-700">1gあたり約2.7〜4.0円</strong>
        まで圧縮できます。自炊が面倒な日は高タンパク冷凍弁当との併用も人気です。
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <a
          href={proteinUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="flex min-h-[48px] items-center justify-between gap-3 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>コスパ最強プロテイン（1kg）を見る</span>
          </span>
          <ExternalLink className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
        </a>

        <a
          href={deliveryUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="flex min-h-[48px] items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <span className="flex items-center gap-2">
            <Utensils className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>レンジで完結・高タンパク冷凍弁当を比較</span>
          </span>
          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
