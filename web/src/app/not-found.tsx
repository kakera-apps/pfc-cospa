import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <p className="text-sm font-bold text-emerald-700">404 Not Found</p>
      <h1 className="text-2xl font-extrabold text-slate-900">
        ページが見つかりませんでした
      </h1>
      <p className="text-sm text-slate-600">
        お探しの商品またはページは移動・削除された可能性があります。
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white hover:bg-emerald-700"
        >
          トップページのランキングへ戻る
        </Link>
      </div>
    </div>
  );
}
