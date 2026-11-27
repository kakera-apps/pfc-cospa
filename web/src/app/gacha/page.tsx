import type { Metadata } from "next";
import { ALL_FOODS } from "@/lib/foods";
import { ComboGachaClient } from "@/components/ComboGachaClient";
import { AffiliateBanner } from "@/components/AffiliateBanner";

export const metadata: Metadata = {
  title: "予算×目標タンパク質「最強組み合わせガチャ」",
  description:
    "セブン・ローソン・ファミマ・業務スーパーの中から、指定した予算と目標タンパク質（20g〜60g）を満たす高コスパな組み合わせを自動提案します。",
  alternates: {
    canonical: "/gacha/",
  },
};

export default function GachaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-8">
      <section>
        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
          無料シミュレーター
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
          予算×目標タンパク質「最強組み合わせガチャ」
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          お店・上限予算・目標タンパク質量を選ぶだけで、コスパの良い組み合わせをランダム提案します。今日のコンビニ飯や買い出しメニュー決めにどうぞ。
        </p>
      </section>

      <ComboGachaClient foods={ALL_FOODS} />

      <AffiliateBanner />
    </div>
  );
}
