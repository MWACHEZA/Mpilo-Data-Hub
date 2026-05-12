import {
  useGetSurveySummary,
  getGetSurveySummaryQueryKey,
  useGetDepartmentBreakdown,
  getGetDepartmentBreakdownQueryKey,
} from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";

const QUESTIONS = [
  "Orientation and induction prepared me adequately for my duties",
  "Communication and support from supervisors are good",
  "My workload and duty schedules are manageable",
  "Staff are treated with respect and teamwork is good",
  "Overall, I am satisfied working at this hospital",
  "I have adequate resources to do my work",
];

const SCORE_LABELS: Record<number, string> = {
  1: "Very Dissatisfied",
  2: "Dissatisfied",
  3: "Neutral",
  4: "Satisfied",
  5: "Very Satisfied",
};

function HorizontalBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-4 bg-muted rounded-sm overflow-hidden">
        <div
          className={`h-full rounded-sm transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-foreground w-12 text-right">
        {value.toFixed(2)}
      </span>
    </div>
  );
}

const BAR_COLORS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
  "bg-primary",
];

export default function AdminAnalyticsPage() {
  const { data: summary, isLoading: sumLoading } = useGetSurveySummary(undefined, {
    query: { queryKey: getGetSurveySummaryQueryKey() },
  });
  const { data: breakdown = [], isLoading: brkLoading } = useGetDepartmentBreakdown({
    query: { queryKey: getGetDepartmentBreakdownQueryKey() },
  });

  const qAvgs = summary
    ? [
        summary.averageQ1,
        summary.averageQ2,
        summary.averageQ3,
        summary.averageQ4,
        summary.averageQ5,
        summary.averageQ6,
      ]
    : [];

  const maxDeptScore = Math.max(...breakdown.map((d) => d.averageScore), 1);

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-5xl">
        <div className="mb-7">
          <h1 className="text-xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Detailed breakdown of satisfaction scores
          </p>
        </div>

        {/* Per-question averages */}
        <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm mb-6">
          <h2 className="text-sm font-semibold text-foreground mb-6 uppercase tracking-wide">
            Average Score per Question (out of 5)
          </h2>
          {sumLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : (
            <div className="space-y-5">
              {QUESTIONS.map((q, i) => (
                <div key={i}>
                  <div className="flex items-start justify-between mb-1.5 gap-4">
                    <p className="text-sm text-foreground leading-snug flex-1">
                      <span className="font-bold text-primary mr-1.5">{i + 1}.</span>
                      {q}
                    </p>
                    <span className="text-xs text-muted-foreground flex-shrink-0 mt-0.5">
                      {qAvgs[i] !== undefined
                        ? SCORE_LABELS[Math.round(qAvgs[i])] ?? ""
                        : ""}
                    </span>
                  </div>
                  <HorizontalBar value={qAvgs[i] ?? 0} max={5} color={BAR_COLORS[i]} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Department averages */}
        <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground mb-6 uppercase tracking-wide">
            Average Total Score by Department (out of 30)
          </h2>
          {brkLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : breakdown.filter((d) => d.responseCount > 0).length === 0 ? (
            <p className="text-sm text-muted-foreground">No data available yet.</p>
          ) : (
            <div className="space-y-4">
              {breakdown
                .filter((d) => d.responseCount > 0)
                .sort((a, b) => b.averageScore - a.averageScore)
                .map((d, i) => (
                  <div key={d.departmentId}>
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-sm font-medium text-foreground">{d.departmentName}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.responseCount} response{d.responseCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <HorizontalBar
                      value={d.averageScore}
                      max={30}
                      color={
                        d.averageScore >= 22
                          ? "bg-green-500"
                          : d.averageScore >= 15
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }
                    />
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Score legend */}
        <div className="bg-muted/40 border border-border rounded-lg px-5 py-4 mt-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Scoring Key
          </p>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(SCORE_LABELS).map(([v, l]) => (
              <div key={v} className="text-center">
                <p className="text-lg font-bold text-foreground">{v}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
