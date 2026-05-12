import { useGetSurveySummary, getGetSurveySummaryQueryKey, useGetDepartmentBreakdown, getGetDepartmentBreakdownQueryKey } from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";

const QUESTIONS_SHORT = [
  "Orientation & Induction",
  "Supervisor Communication",
  "Workload & Schedules",
  "Respect & Teamwork",
  "Overall Satisfaction",
  "Adequate Resources",
];

function ScoreBar({ value, max = 5 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100);
  const color =
    value >= 4 ? "bg-green-500" : value >= 3 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-semibold text-foreground w-8 text-right">
        {value.toFixed(1)}
      </span>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-2">{label}</p>
      <p className="text-3xl font-bold text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboardPage() {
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

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-5xl">
        <div className="mb-7">
          <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Overview of staff satisfaction survey results
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            label="Total Responses"
            value={sumLoading ? "..." : (summary?.totalResponses ?? 0)}
          />
          <StatCard
            label="Average Score"
            value={sumLoading ? "..." : (summary?.averageTotal?.toFixed(1) ?? "0.0")}
            sub="out of 30"
          />
          <StatCard
            label="Satisfaction Rate"
            value={
              sumLoading
                ? "..."
                : summary
                ? `${Math.round((summary.averageTotal / 30) * 100)}%`
                : "0%"
            }
            sub="percentage of max possible"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Per-question breakdown */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-5 uppercase tracking-wide">
              Average Score by Question
            </h2>
            {sumLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : (
              <div className="space-y-4">
                {QUESTIONS_SHORT.map((q, i) => (
                  <div key={i}>
                    <div className="flex justify-between mb-1">
                      <p className="text-xs text-muted-foreground">{i + 1}. {q}</p>
                    </div>
                    <ScoreBar value={qAvgs[i] ?? 0} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Department breakdown */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-5 uppercase tracking-wide">
              Responses by Department
            </h2>
            {brkLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : breakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">No responses yet.</p>
            ) : (
              <div className="space-y-3">
                {breakdown
                  .filter((d) => d.responseCount > 0)
                  .sort((a, b) => b.responseCount - a.responseCount)
                  .map((d) => (
                    <div key={d.departmentId} className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground font-medium truncate">{d.departmentName}</p>
                        <p className="text-xs text-muted-foreground">{d.responseCount} response{d.responseCount !== 1 ? "s" : ""}</p>
                      </div>
                      <span
                        className={`ml-4 text-sm font-bold ${
                          d.averageScore >= 20
                            ? "text-green-600"
                            : d.averageScore >= 15
                            ? "text-yellow-600"
                            : "text-red-600"
                        }`}
                      >
                        {d.averageScore.toFixed(1)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
