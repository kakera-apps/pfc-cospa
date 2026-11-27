import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: "PFCコスパランクのプライバシーポリシー（Cookie・広告配信・アクセス解析について）。",
  alternates: {
    canonical: "/privacy/",
  },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900">
        プライバシーポリシー
      </h1>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-base font-bold text-slate-900">
          1. 広告の配信について
        </h2>
        <p>
          当サイトは、第三者配信の広告サービス（Google
          AdSense、Amazonアソシエイト、楽天アフィリエイト等）を利用しています。広告配信事業者は、ユーザーの興味に応じた広告を表示するためにCookie（クッキー）を使用することがあります。
        </p>
        <p>
          Googleによる広告でのCookie利用を無効にする方法については、Googleの広告設定およびプライバシーポリシーをご確認ください。
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">
          2. アクセス解析ツールについて
        </h2>
        <p>
          当サイトでは、サイト改善のためアクセス解析ツールを使用する場合があります。トラフィックデータ収集のためにCookieが使用されることがありますが、個人を特定するものではありません。ブラウザの設定によりCookieを無効にすることも可能です。
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">
          3. プライバシーポリシーの変更
        </h2>
        <p>
          当サイトは、法令の改正や運営方針の変更に伴い、本プライバシーポリシーを予告なく改定することがあります。改定後の内容は本ページに掲載した時点で効力を生じるものとします。
        </p>
      </section>
    </div>
  );
}
