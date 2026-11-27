import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSiteUrl } from "@/lib/foods";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "PFCコスパランク｜コンビニ・スーパーのタンパク質1g＆100kcal最安ランキング",
    template: "%s｜PFCコスパランク",
  },
  description:
    "セブン・ローソン・ファミマ・業務スーパー・一般スーパーの定番食品を「タンパク質1gあたり何円」「100kcalあたり何円」「高タンパク低脂質（P/F比）」で徹底比較。予算別の最強組み合わせガチャも無料。",
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: siteUrl,
    siteName: "PFCコスパランク",
    title:
      "PFCコスパランク｜コンビニ・スーパーのタンパク質1g＆100kcal最安ランキング",
    description:
      "タンパク質1gあたり最安・100kcalあたり最安が一目でわかる比較データベース。",
  },
  twitter: {
    card: "summary_large_image",
    title: "PFCコスパランク｜コンビニ・スーパー高タンパク最安ランキング",
    description:
      "セブン・ローソン・ファミマ・業務スーパーのタンパク質1g単価を徹底比較。",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();

  return (
    <html lang="ja">
      <head>
        {adsenseClient && (
          <>
            <meta name="google-adsense-account" content={adsenseClient} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
              crossOrigin="anonymous"
            />
          </>
        )}
      </head>
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
