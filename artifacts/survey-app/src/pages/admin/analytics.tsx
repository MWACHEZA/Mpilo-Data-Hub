import { useState } from "react";
import {
  useGetSurveySummary,
  getGetSurveySummaryQueryKey,
  useGetDepartmentBreakdown,
  getGetDepartmentBreakdownQueryKey,
  useGetCustomerSurveySummary,
  getGetCustomerSurveySummaryQueryKey,
} from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";

type Tab = "staff" | "customer";

const STAFF_QUESTIONS = [
  "Orientation and induction prepared me adequately for my duties",
  "Communication and support from supervisors are good",
  "My workload and duty schedules are manageable",
  "Staff are treated with respect and teamwork is good",
  "Overall, I am satisfied working at this hospital",
  "I have adequate resources to do my work",
];

const CUSTOMER_QUESTIONS = [
  "The service I received was prompt and efficient",
  "Staff members were polite and professional",
  "The quality of products/services met my expectations",
  "Prices were fair and reasonable",
  "The environment was clean and comfortable",
  "My concerns or questions were handled effectively",
  "I am satisfied with my overall experience",
  "I would recommend this hospital to others",
];

const SCORE_LABELS: Record<number, string> = {
  1: "Very Dissatisfied",
  2: "Dissatisfied",
  3: "Neutral",
  4: "Satisfied",
  5: "Very Satisfied",
};

function HBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-4 bg-muted rounded-sm overflow-hidden">
        <div className={`h-full rounded-sm transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-semibold text-foreground w-12 text-right">{value.toFixed(2)}</span>
    </div>
  );
}

function StaffAnalytics() {
  const { data: summary, isLoading: sumLoading } = useGetSurveySummary(undefined, {
    query: { queryKey: getGetSurveySummaryQueryKey() },
  });
  const { data: breakdown = [], isLoading: brkLoading } = useGetDepartmentBreakdown({
    query: { queryKey: getGetDepartmentBreakdownQueryKey() },
  });

  const qAvgs = summary
    ? [summary.averageQ1, summary.averageQ2, summary.averageQ3, summary.averageQ4, summary.averageQ5, summary.averageQ6]
    : [];

  const barColors = ["bg-blue-500", "bg-cyan-500", "bg-indigo-500", "bg-violet-500", "bg-sky-500", "bg-teal-500"];

  return (
    <div className="space-y-6">
      <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground mb-6 uppercase tracking-wide">
          Average Score per Question (out of 5)
        </h2>
        {sumLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
          <div className="space-y-5">
            {STAFF_QUESTIONS.map((q, i) => (
              <div key={i}>
                <div className="flex items-start justify-between mb-1.5 gap-4">
                  <p className="text-sm text-foreground leading-snug flex-1">
                    <span className="font-bold text-primary mr-1.5">{i + 1}.</span>{q}
                  </p>
                  <span className="text-xs text-muted-foreground flex-shrink-0 mt-0.5">
                    {qAvgs[i] !== undefined ? SCORE_LABELS[Math.round(qAvgs[i])] ?? "" : ""}
                  </span>
                </div>
                <HBar value={qAvgs[i] ?? 0} max={5} color={barColors[i]} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground mb-6 uppercase tracking-wide">
          Average Total Score by Department (out of 30)
        </h2>
        {brkLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : breakdown.filter((d) => d.responseCount > 0).length === 0 ? (
          <p className="text-sm text-muted-foreground">No data available yet.</p>
        ) : (
          <div className="space-y-4">
            {breakdown.filter((d) => d.responseCount > 0).sort((a, b) => b.averageScore - a.averageScore).map((d) => (
              <div key={d.departmentId}>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-medium text-foreground">{d.departmentName}</p>
                  <p className="text-xs text-muted-foreground">{d.responseCount} response{d.responseCount !== 1 ? "s" : ""}</p>
                </div>
                <HBar value={d.averageScore} max={30} color={d.averageScore >= 22 ? "bg-green-500" : d.averageScore >= 15 ? "bg-yellow-500" : "bg-red-500"} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CustomerAnalytics() {
  const { data: summary, isLoading } = useGetCustomerSurveySummary({
    query: { queryKey: getGetCustomerSurveySummaryQueryKey() },
  });

  const qAvgs = summary
    ? [summary.averageQ1, summary.averageQ2, summary.averageQ3, summary.averageQ4, summary.averageQ5, summary.averageQ6, summary.averageQ7, summary.averageQ8]
    : [];

  const barColors = ["bg-teal-500", "bg-emerald-500", "bg-green-500", "bg-lime-500", "bg-cyan-500", "bg-sky-500", "bg-indigo-500", "bg-violet-500"];

  return (
    <div className="space-y-6">
      <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground mb-6 uppercase tracking-wide">
          Average Score per Question (out of 5)
        </h2>
        {isLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
          <div className="space-y-5">
            {CUSTOMER_QUESTIONS.map((q, i) => (
              <div key={i}>
                <div className="flex items-start justify-between mb-1.5 gap-4">
                  <p className="text-sm text-foreground leading-snug flex-1">
                    <span className="font-bold text-accent mr-1.5">{i + 1}.</span>{q}
                  </p>
                  <span className="text-xs text-muted-foreground flex-shrink-0 mt-0.5">
                    {qAvgs[i] !== undefined ? SCORE_LABELS[Math.round(qAvgs[i])] ?? "" : ""}
                  </span>
                </div>
                <HBar value={qAvgs[i] ?? 0} max={5} color={barColors[i]} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-muted/40 border border-border rounded-lg px-5 py-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Scoring Key</p>
        <div className="grid grid-cols-5 gap-2">
          {Object.entries(SCORE_LABELS).map(([v, l]) => (
            <div key={v} className="text-center">
              <p className="text-lg font-bold text-foreground">{v}</p>
              <p className="text-[10px] text-muted-foreground leading-tight">{l}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">Maximum total score: <strong>40</strong> (8 questions × 5)</p>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [tab, setTab] = useState<Tab>("staff");

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Detailed breakdown of satisfaction scores</p>
        </div>

        <div className="flex gap-1 bg-muted rounded-lg p-1 w-fit mb-6">
          {(["staff", "customer"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${tab === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {t === "staff" ? "Staff Satisfaction" : "Customer Satisfaction"}
            </button>
          ))}
        </div>

        {tab === "staff" ? <StaffAnalytics /> : <CustomerAnalytics />}
      </div>
    </AdminLayout>
  );
}
