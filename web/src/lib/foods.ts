import rawFoods from "@/data/foods.json";

export type StoreId =
  | "seven-eleven"
  | "lawson"
  | "familymart"
  | "gyomu-super"
  | "supermarket"
  | "benchmark";

export type CategoryId =
  | "chicken"
  | "fish"
  | "egg-dairy"
  | "soy"
  | "bento-deli"
  | "snack-bar"
  | "staple"
  | "benchmark";

export interface RawFoodItem {
  slug: string;
  name: string;
  store: StoreId;
  category: CategoryId;
  price: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  serving: string;
  note: string;
  searchKeyword: string;
  isBenchmark?: boolean;
  benchmarkType?: "protein" | "bulk" | "delivery";
}

export interface FoodItem extends RawFoodItem {
  yenPerProtein: number; // タンパク質1gあたりの価格（円）
  yenPer100Kcal: number; // 100kcalあたりの価格（円）
  proteinPer100Kcal: number; // 100kcalあたりのタンパク質（g）
  pfRatio: number; // P / (F + 0.5) 高タンパク低脂質スコア
  pPct: number; // カロリー構成比 P (%)
  fPct: number; // カロリー構成比 F (%)
  cPct: number; // カロリー構成比 C (%)
}

export interface StoreMeta {
  id: StoreId;
  name: string;
  shortName: string;
  description: string;
  badgeClass: string;
  accentHex: string;
}

export const STORE_LIST: StoreMeta[] = [
  {
    id: "seven-eleven",
    name: "セブン-イレブン",
    shortName: "セブン",
    description:
      "サラダチキン・豆腐バー・焼ちくわ・納豆など、セブン-イレブンで買える高タンパク＆高コスパ食品を徹底比較。",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    accentHex: "#059669",
  },
  {
    id: "lawson",
    name: "ローソン",
    shortName: "ローソン",
    description:
      "ブランパン・サラダチキン・からあげクン・したらばなど、ローソンのPFC優秀＆コスパ最強商品をランキング化。",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    accentHex: "#0284c7",
  },
  {
    id: "familymart",
    name: "ファミリーマート",
    shortName: "ファミマ",
    description:
      "グリルチキン・国産大豆もめん豆腐・さば水煮缶など、ファミマで買える高コスパ食品をタンパク質1g単価で比較。",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    accentHex: "#0d9488",
  },
  {
    id: "gyomu-super",
    name: "業務スーパー",
    shortName: "業スー",
    description:
      "冷凍鶏むね肉2kg・オートミール・スパゲッティなど、筋トレ・節約勢に絶大な人気を誇る業務スーパーの最強コスパ食品。",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    accentHex: "#d97706",
  },
  {
    id: "supermarket",
    name: "一般スーパー定番",
    shortName: "スーパー",
    description:
      "卵・木綿豆腐・納豆・低脂肪乳・ノンオイルツナ缶など、近所のスーパーで毎日買える定番食材のコスパを数値化。",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    accentHex: "#4f46e5",
  },
  {
    id: "benchmark",
    name: "通販・ベンチマーク比較",
    shortName: "通販比較",
    description:
      "コンビニ・スーパー食品と比較するための参考値（ホエイ/ソイプロテイン、缶詰まとめ買い、高タンパク宅配弁当）。",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    accentHex: "#e11d48",
  },
];

export const STORE_MAP: Record<StoreId, StoreMeta> = STORE_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<StoreId, StoreMeta>
);

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  chicken: "鶏肉・サラダチキン",
  fish: "魚・ちくわ・缶詰",
  "egg-dairy": "卵・乳製品",
  soy: "豆腐・納豆・大豆",
  "bento-deli": "惣菜・おにぎり",
  "snack-bar": "バー・飲料",
  staple: "主食・パン・麺",
  benchmark: "通販・比較参考",
};

function enrichFood(raw: RawFoodItem): FoodItem {
  const yenPerProtein = raw.protein > 0 ? raw.price / raw.protein : 999;
  const yenPer100Kcal = raw.calories > 0 ? (raw.price / raw.calories) * 100 : 999;
  const proteinPer100Kcal =
    raw.calories > 0 ? (raw.protein / raw.calories) * 100 : 0;
  const pfRatio = raw.protein / (raw.fat + 0.5);

  const pCal = raw.protein * 4;
  const fCal = raw.fat * 9;
  const cCal = raw.carbs * 4;
  const totalPfcCal = pCal + fCal + cCal || 1;

  const pPct = Math.round((pCal / totalPfcCal) * 100);
  const fPct = Math.round((fCal / totalPfcCal) * 100);
  const cPct = Math.max(0, 100 - pPct - fPct);

  return {
    ...raw,
    yenPerProtein: Number(yenPerProtein.toFixed(1)),
    yenPer100Kcal: Number(yenPer100Kcal.toFixed(1)),
    proteinPer100Kcal: Number(proteinPer100Kcal.toFixed(1)),
    pfRatio: Number(pfRatio.toFixed(1)),
    pPct,
    fPct,
    cPct,
  };
}

export const ALL_FOODS: FoodItem[] = (rawFoods as RawFoodItem[]).map(enrichFood);

export function getFoodBySlug(slug: string): FoodItem | undefined {
  return ALL_FOODS.find((item) => item.slug === slug);
}

export function getFoodsByStore(store: StoreId): FoodItem[] {
  return ALL_FOODS.filter((item) => item.store === store);
}

export type SortMetric = "protein-cospa" | "calorie-cospa" | "pf-ratio";

export function sortFoods(items: FoodItem[], metric: SortMetric): FoodItem[] {
  const cloned = [...items];
  switch (metric) {
    case "protein-cospa":
      return cloned.sort((a, b) => a.yenPerProtein - b.yenPerProtein);
    case "calorie-cospa":
      return cloned.sort((a, b) => a.yenPer100Kcal - b.yenPer100Kcal);
    case "pf-ratio":
      return cloned.sort((a, b) => b.pfRatio - a.pfRatio);
  }
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://pfc-cospa.example.com";
  return raw.replace(/\/+$/, "");
}
