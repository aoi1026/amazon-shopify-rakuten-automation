// エージェント別アクセント。動的クラス名はTailwindに拾われないため、
// 完全なクラス文字列を明示的に定義する。

export interface Accent {
  text: string;
  bg: string;
  bgSoft: string;
  border: string;
  ring: string;
  gradient: string;
  dot: string;
}

export const ACCENTS: Record<string, Accent> = {
  emerald: { text: "text-emerald-600", bg: "bg-emerald-500", bgSoft: "bg-emerald-50", border: "border-emerald-200", ring: "ring-emerald-200", gradient: "from-emerald-500 to-teal-500", dot: "bg-emerald-500" },
  blue: { text: "text-blue-600", bg: "bg-blue-500", bgSoft: "bg-blue-50", border: "border-blue-200", ring: "ring-blue-200", gradient: "from-blue-500 to-indigo-500", dot: "bg-blue-500" },
  violet: { text: "text-violet-600", bg: "bg-violet-500", bgSoft: "bg-violet-50", border: "border-violet-200", ring: "ring-violet-200", gradient: "from-violet-500 to-purple-500", dot: "bg-violet-500" },
  amber: { text: "text-amber-600", bg: "bg-amber-500", bgSoft: "bg-amber-50", border: "border-amber-200", ring: "ring-amber-200", gradient: "from-amber-500 to-orange-500", dot: "bg-amber-500" },
  rose: { text: "text-rose-600", bg: "bg-rose-500", bgSoft: "bg-rose-50", border: "border-rose-200", ring: "ring-rose-200", gradient: "from-rose-500 to-pink-500", dot: "bg-rose-500" },
  cyan: { text: "text-cyan-600", bg: "bg-cyan-500", bgSoft: "bg-cyan-50", border: "border-cyan-200", ring: "ring-cyan-200", gradient: "from-cyan-500 to-sky-500", dot: "bg-cyan-500" },
};

export function accent(name: string): Accent {
  return ACCENTS[name] ?? ACCENTS.blue;
}
