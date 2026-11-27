import Link from "next/link";
import { STORE_LIST } from "@/lib/foods";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-sm font-bold text-slate-900">PFCコスパランク</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              コンビニ・スーパーの定番食品を「タンパク質1gあたり単価」「100kcalあたり単価」「PFCバランス」で比較できる無料データベースです。
            </p>
            <p className="mt-2 text-[11px] text-slate-500">
              ※Amazonのアソシエイトとして、PFCコスパランクは適格販売により収入を得ています。その他アフィリエイト広告（楽天・もしも等）を利用しています。
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              店舗別ランキング
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {STORE_LIST.filter((s) => s.id !== "benchmark").map((store) => (
                <li key={store.id}>
                  <Link
                    href={`/stores/${store.id}/`}
                    className="text-slate-600 hover:text-emerald-700 hover:underline"
                  >
                    {store.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              ツール・サイト情報
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/gacha/"
                  className="text-slate-600 hover:text-emerald-700 hover:underline"
                >
                  予算別PFC組み合わせガチャ
                </Link>
              </li>
              <li>
                <Link
                  href="/about/"
                  className="text-slate-600 hover:text-emerald-700 hover:underline"
                >
                  運営者情報・免責事項
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy/"
                  className="text-slate-600 hover:text-emerald-700 hover:underline"
                >
                  プライバシーポリシー
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
          <p>
            ※価格・栄養成分は参考値です。地域・時期・リニューアルにより異なる場合があります。
          </p>
          <p>© {new Date().getFullYear()} PFCコスパランク</p>
        </div>
      </div>
    </footer>
  );
}
