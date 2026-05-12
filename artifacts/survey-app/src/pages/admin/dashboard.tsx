import {
  useGetSurveySummary,
  getGetSurveySummaryQueryKey,
  useGetDepartmentBreakdown,
  getGetDepartmentBreakdownQueryKey,
  useGetCustomerSurveySummary,
  getGetCustomerSurveySummaryQueryKey,
} from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";

const STAFF_QUESTIONS_SHORT = [
  "Orientation & Induction",
  "Supervisor Communication",
  "Workload & Schedules",
  "Respect & Teamwork",
  "Overall Satisfaction",
  "Adequate Resources",
];

const CUSTOMER_QUESTIONS_SHORT = [
  "Prompt & Efficient Service",
  "Polite & Professional Staff",
  "Quality of Services",
  "Fair Prices",
  "Clean Environment",
  "Concerns Handled Effectively",
  "Overall Experience",
  "Would Recommend",
];

function ScoreBar({ value, max = 5 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100);
  const color =
    value >= max * 0.8 ? "bg-green-500" : value >= max * 0.6 ? "bg-yellow-500" : "bg-red-500";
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

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-5 shadow-sm border ${accent ? "bg-accent/10 border-accent/20" : "bg-card border-card-border"}`}
    >
      <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-2">{label}</p>
      <p className="text-3xl font-bold text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: staffSummary, isLoading: staffLoading } = useGetSurveySummary(undefined, {
    query: { queryKey: getGetSurveySummaryQueryKey() },
  });
  const { data: customerSummary, isLoading: customerLoading } = useGetCustomerSurveySummary({
    query: { queryKey: getGetCustomerSurveySummaryQueryKey() },
  });
  const { data: breakdown = [], isLoading: brkLoading } = useGetDepartmentBreakdown({
    query: { queryKey: getGetDepartmentBreakdownQueryKey() },
  });

  const staffQAvgs = staffSummary
    ? [staffSummary.averageQ1, staffSummary.averageQ2, staffSummary.averageQ3, staffSummary.averageQ4, staffSummary.averageQ5, staffSummary.averageQ6]
    : [];

  const customerQAvgs = customerSummary
    ? [customerSummary.averageQ1, customerSummary.averageQ2, customerSummary.averageQ3, customerSummary.averageQ4, customerSummary.averageQ5, customerSummary.averageQ6, customerSummary.averageQ7, customerSummary.averageQ8]
    : [];

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-5xl">
        <div className="mb-7">
          <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Overview of staff and customer satisfaction survey results
          </p>
        </div>

        {/* Staff stats */}
        <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
          Staff Satisfaction
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Responses" value={staffLoading ? "..." : (staffSummary?.totalResponses ?? 0)} />
          <StatCard label="Average Score" value={staffLoading ? "..." : (staffSummary?.averageTotal?.toFixed(1) ?? "0.0")} sub="out of 30" />
          <StatCard
            label="Satisfaction Rate"
            value={staffLoading ? "..." : staffSummary ? `${Math.round((staffSummary.averageTotal / 30) * 100)}%` : "0%"}
            sub="of max possible"
          />
        </div>

        {/* Customer stats */}
        <p className="text-xs font-bold text-accent uppercase tracking-widest mb-3">
          Customer Satisfaction
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Responses" value={customerLoading ? "..." : (customerSummary?.totalResponses ?? 0)} accent />
          <StatCard label="Average Score" value={customerLoading ? "..." : (customerSummary?.averageTotal?.toFixed(1) ?? "0.0")} sub="out of 40" accent />
          <StatCard
            label="Satisfaction Rate"
            value={customerLoading ? "..." : customerSummary ? `${Math.round((customerSummary.averageTotal / 40) * 100)}%` : "0%"}
            sub="of max possible"
            accent
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Staff per-question */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-5 uppercase tracking-wide">
              Staff — Avg Score by Question
            </h2>
            {staffLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : (
              <div className="space-y-4">
                {STAFF_QUESTIONS_SHORT.map((q, i) => (
                  <div key={i}>
                    <p className="text-xs text-muted-foreground mb-1">{i + 1}. {q}</p>
                    <ScoreBar value={staffQAvgs[i] ?? 0} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Customer per-question */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-5 uppercase tracking-wide">
              Customer — Avg Score by Question
            </h2>
            {customerLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : (
              <div className="space-y-3">
                {CUSTOMER_QUESTIONS_SHORT.map((q, i) => (
                  <div key={i}>
                    <p className="text-xs text-muted-foreground mb-1">{i + 1}. {q}</p>
                    <ScoreBar value={customerQAvgs[i] ?? 0} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Department breakdown */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm lg:col-span-2">
            <h2 className="text-sm font-semibold text-foreground mb-5 uppercase tracking-wide">
              Staff Responses by Department
            </h2>
            {brkLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : breakdown.filter((d) => d.responseCount > 0).length === 0 ? (
              <p className="text-sm text-muted-foreground">No staff responses yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {breakdown
                  .filter((d) => d.responseCount > 0)
                  .sort((a, b) => b.responseCount - a.responseCount)
                  .map((d) => (
                    <div key={d.departmentId} className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground font-medium truncate">{d.departmentName}</p>
                        <p className="text-xs text-muted-foreground">{d.responseCount} response{d.responseCount !== 1 ? "s" : ""}</p>
                      </div>
                      <span className={`ml-4 text-sm font-bold ${d.averageScore >= 20 ? "text-green-600" : d.averageScore >= 15 ? "text-yellow-600" : "text-red-600"}`}>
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
