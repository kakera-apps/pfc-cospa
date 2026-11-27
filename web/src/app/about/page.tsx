import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "運営者情報・免責事項",
  description: "PFCコスパランクの運営者情報、PR・アフィリエイト表記、免責事項について。",
  alternates: {
    canonical: "/about/",
  },
};

export default function AboutPage() {
  const contactUrl = process.env.NEXT_PUBLIC_CONTACT_URL?.trim();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900">
        運営者情報・免責事項
      </h1>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-base font-bold text-slate-900">当サイトについて</h2>
        <p>
          「PFCコスパランク」は、コンビニエンスストアやスーパーマーケットで販売されている定番食品の参考価格および栄養成分（カロリー・タンパク質・脂質・炭水化物）をもとに、タンパク質1gあたり単価や100kcalあたり単価を比較できる情報サイトです。
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">
          広告・アフィリエイトプログラムについて（PR表記）
        </h2>
        <p>
          Amazonのアソシエイトとして、PFCコスパランクは適格販売により収入を得ています。また、当サイトは楽天アフィリエイト、もしもアフィリエイト、各種ASPのアフィリエイト広告、ならびにGoogle
          AdSenseによる第三者配信広告を利用しています。リンク経由で商品購入やサービス申込が行われた場合、運営者に紹介料が支払われることがあります。
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">免責事項</h2>
        <p>
          掲載している価格・容量・栄養成分表示は執筆時点の参考値です。店舗・地域・時期・商品リニューアル等により実際の販売価格や成分が異なる場合があります。ご購入・お召し上がりの際は、必ず店頭表示および商品パッケージ記載の最新情報をご確認ください。当サイトの情報を利用したことにより生じた損害について、運営者は一切の責任を負いません。
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">お問い合わせ</h2>
        <p>
          掲載データの修正依頼・お問い合わせは、以下の窓口よりご連絡ください。
        </p>
        {contactUrl ? (
          <a
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            お問い合わせフォームを開く
          </a>
        ) : (
          <p className="text-xs text-slate-500">
            ※お問い合わせフォームURLは環境変数{" "}
            <code>NEXT_PUBLIC_CONTACT_URL</code> に設定することで表示されます。
          </p>
        )}
      </section>
    </div>
  );
}
