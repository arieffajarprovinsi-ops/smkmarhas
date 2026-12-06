"use client";

import { Cell, Pie, PieChart } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export interface ReadinessSegment {
  key: "perhatian" | "publikasi" | "karier" | "profil";
  label: string;
  count: number;
}

const DEFAULT_SEGMENTS: ReadinessSegment[] = [
  { key: "perhatian", label: "Perlu Tindak Lanjut", count: 0 },
  { key: "publikasi", label: "Publikasi Aktif", count: 0 },
  { key: "karier", label: "BKK & Industri", count: 0 },
  { key: "profil", label: "Profil & Akademik", count: 0 },
];

const chartConfig = {
  count: { label: "Item" },
  perhatian: { label: "Tindak Lanjut", color: "var(--destructive)" },
  karier: { label: "BKK & Industri", color: "var(--chart-4)" },
  publikasi: { label: "Publikasi", color: "var(--chart-3)" },
  profil: { label: "Profil Sekolah", color: "var(--chart-5)" },
} satisfies ChartConfig;

export function Pattern({
  segments = DEFAULT_SEGMENTS,
  readinessPct = 100,
  totalEntities = 0,
  className = "",
}: {
  segments?: ReadinessSegment[];
  readinessPct?: number;
  totalEntities?: number;
  className?: string;
}) {
  const fillMap: Record<ReadinessSegment["key"], string> = {
    perhatian: "url(#chart22-critical-pattern)",
    karier: "var(--color-karier)",
    publikasi: "url(#chart22-medium-pattern)",
    profil: "var(--color-profil)",
  };

  const chartData = segments.map((seg) => ({
    segment: seg.key,
    label: seg.label,
    count: seg.count,
    fill: fillMap[seg.key],
  }));

  const nonZeroTotal = chartData.reduce((acc, s) => acc + s.count, 0);
  const activePieData = chartData.filter((s) => s.count > 0);

  return (
    <Card className={`w-full border-0 bg-transparent shadow-none ${className}`}>
      <CardHeader className="items-center px-0 pt-0 pb-2 text-center">
        <CardTitle className="font-[family-name:var(--font-bricolage)] text-base font-bold">
          {readinessPct}% Modul Siap Tayang
        </CardTitle>
        <CardDescription className="text-xs text-[#42574d] dark:text-slate-400">
          Distribusi {totalEntities.toLocaleString("id-ID")} entitas sekolah aktif &amp; antrean
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 px-0 pb-0">
        {nonZeroTotal === 0 ? (
          <div className="flex h-[220px] items-center justify-center rounded-2xl border border-dashed border-[#111315]/20 text-xs font-medium text-[#42574d]">
            Belum ada data modul tercatat.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="mx-auto h-[245px] w-full max-w-[300px]"
          >
            <PieChart accessibilityLayer>
              <defs>
                <pattern
                  id="chart22-critical-pattern"
                  patternUnits="userSpaceOnUse"
                  width="6"
                  height="6"
                >
                  <rect
                    width="6"
                    height="6"
                    fill="var(--destructive)"
                    opacity="0.3"
                  />
                  <path
                    d="M0,6 L6,0 M-2,2 L2,-2 M4,8 L8,4"
                    stroke="var(--destructive)"
                    strokeWidth="1.5"
                    opacity="0.9"
                  />
                </pattern>
                <pattern
                  id="chart22-medium-pattern"
                  patternUnits="userSpaceOnUse"
                  width="5"
                  height="5"
                >
                  <rect
                    width="5"
                    height="5"
                    fill="var(--chart-3)"
                    opacity="0.22"
                  />
                  <circle
                    cx="2.5"
                    cy="2.5"
                    r="1.2"
                    fill="var(--chart-3)"
                    opacity="0.75"
                  />
                </pattern>
              </defs>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    className="min-w-44 gap-2.5"
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <div
                            className="h-2.5 w-2.5 shrink-0 rounded-xs"
                            style={{
                              backgroundColor: `var(--color-${name}, var(--chart-1))`,
                            }}
                          />
                          <span className="text-muted-foreground">
                            {chartConfig[name as keyof typeof chartConfig]
                              ?.label || name}
                          </span>
                        </div>
                        <span className="text-foreground font-semibold tabular-nums">
                          {Number(value).toLocaleString("id-ID")} data
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <ChartLegend
                content={
                  <ChartLegendContent
                    nameKey="segment"
                    className="-translate-y-1"
                  />
                }
              />
              <Pie
                data={activePieData}
                dataKey="count"
                nameKey="segment"
                innerRadius={42}
                outerRadius={76}
                cornerRadius={4}
                paddingAngle={activePieData.length > 1 ? 3 : 0}
                stroke="var(--background)"
                strokeWidth={3}
              >
                {activePieData.map((entry) => (
                  <Cell key={entry.segment} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default Pattern;
