import { useState, useMemo } from "react";
import {
  useGetSurveySummary,
  getGetSurveySummaryQueryKey,
  useGetDepartmentBreakdown,
  getGetDepartmentBreakdownQueryKey,
  useGetCustomerSurveySummary,
  getGetCustomerSurveySummaryQueryKey,
  useListSurveys,
  getListSurveysQueryKey,
  useListCustomerSurveys,
  getListCustomerSurveysQueryKey,
} from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";
import type { TooltipProps } from "recharts";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Line,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Area,
} from "recharts";

type Tab = "staff" | "customer";

const STAFF_QUESTIONS_SHORT = ["Orientation", "Supervisor", "Workload", "Teamwork", "Satisfaction", "Resources"];
const STAFF_QUESTIONS_FULL = [
  "Orientation and induction prepared me adequately for my duties",
  "Communication and support from supervisors are good",
  "My workload and duty schedules are manageable",
  "Staff are treated with respect and teamwork is good",
  "Overall, I am satisfied working at this hospital",
  "I have adequate resources to do my work",
];
const CUSTOMER_QUESTIONS_SHORT = ["Prompt Service", "Polite Staff", "Quality", "Pricing", "Clean Env.", "Concerns Handled", "Overall", "Recommend"];
const CUSTOMER_QUESTIONS_FULL = [
  "The service I received was prompt and efficient",
  "Staff members were polite and professional",
  "The quality of products/services met my expectations",
  "Prices were fair and reasonable",
  "The environment was clean and comfortable",
  "My concerns or questions were handled effectively",
  "I am satisfied with my overall experience",
  "I would recommend this hospital to others",
];

const STAFF_COLORS = ["#4f86c6", "#64b5f6", "#7c4dff", "#26c6da", "#66bb6a", "#ffa726"];
const CUSTOMER_COLORS = ["#26a69a", "#42bd9f", "#66bb6a", "#d4e157", "#4dd0e1", "#42a5f5", "#7e57c2", "#ef5350"];
const PIE_COLORS_STAFF = ["#ef5350", "#ffa726", "#ffee58", "#66bb6a", "#26c6da"];
const PIE_COLORS_CUSTOMER = ["#ef5350", "#ffa726", "#ffee58", "#66bb6a", "#26c6da"];

function ChartCard({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-card-border rounded-xl p-5 shadow-sm ${className}`}>
      <div className="mb-4">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function groupByWeek(dates: string[]): { week: string; count: number }[] {
  const map: Record<string, number> = {};
  for (const d of dates) {
    const date = new Date(d);
    const year = date.getFullYear();
    const week = getISOWeek(date);
    const key = `${year}-W${String(week).padStart(2, "0")}`;
    map[key] = (map[key] ?? 0) + 1;
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, count]) => ({ week, count }));
}

function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function bucketScores(scores: number[], max: number): { name: string; count: number; fill: string }[] {
  const low = Math.round(max * 0.2);
  const midLow = Math.round(max * 0.4);
  const mid = Math.round(max * 0.6);
  const high = Math.round(max * 0.8);
  const buckets = [
    { name: "Very Low", min: 0, max: low, fill: "#ef5350" },
    { name: "Low", min: low, max: midLow, fill: "#ffa726" },
    { name: "Moderate", min: midLow, max: mid, fill: "#ffee58" },
    { name: "Good", min: mid, max: high, fill: "#66bb6a" },
    { name: "Excellent", min: high, max: max + 1, fill: "#26c6da" },
  ];
  return buckets.map((b) => ({
    name: b.name,
    count: scores.filter((s) => s >= b.min && s < b.max).length,
    fill: b.fill,
  }));
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2.5 shadow-lg text-xs">
      {label && <p className="font-semibold text-foreground mb-1.5">{String(label)}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-semibold text-foreground">
            {typeof p.value === "number" ? p.value.toFixed(2) : p.value}
          </span>
        </div>
      ))}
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
  const { data: responses = [], isLoading: respLoading } = useListSurveys(undefined, {
    query: { queryKey: getListSurveysQueryKey() },
  });

  const qAvgs = useMemo(() => summary
    ? [summary.averageQ1, summary.averageQ2, summary.averageQ3, summary.averageQ4, summary.averageQ5, summary.averageQ6]
    : Array(6).fill(0), [summary]);

  const radarData = useMemo(() => STAFF_QUESTIONS_SHORT.map((q, i) => ({
    question: q,
    score: parseFloat((qAvgs[i] ?? 0).toFixed(2)),
    fullMark: 5,
  })), [qAvgs]);

  const barData = useMemo(() => STAFF_QUESTIONS_SHORT.map((q, i) => ({
    question: q,
    score: parseFloat((qAvgs[i] ?? 0).toFixed(2)),
  })), [qAvgs]);

  const deptData = useMemo(() =>
    [...breakdown]
      .filter((d) => d.responseCount > 0)
      .sort((a, b) => b.averageScore - a.averageScore)
      .slice(0, 12)
      .map((d) => ({
        name: d.departmentName.length > 14 ? d.departmentName.slice(0, 13) + "…" : d.departmentName,
        fullName: d.departmentName,
        avgScore: parseFloat(d.averageScore.toFixed(1)),
        responses: d.responseCount,
      })), [breakdown]);

  const weeklyData = useMemo(() =>
    groupByWeek(responses.map((r) => r.submittedAt)), [responses]);

  const distributionData = useMemo(() =>
    bucketScores(responses.map((r) => r.totalScore), 30), [responses]);

  const qDistData = useMemo(() => STAFF_QUESTIONS_SHORT.map((q, i) => {
    const vals = responses.map((r) => [r.q1Score, r.q2Score, r.q3Score, r.q4Score, r.q5Score, r.q6Score][i]);
    const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    vals.forEach((v) => { dist[v] = (dist[v] ?? 0) + 1; });
    return { question: q, ...dist };
  }), [responses]);

  const noData = !sumLoading && (summary?.totalResponses ?? 0) === 0;

  if (noData) {
    return (
      <div className="bg-card border border-card-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground text-sm">No staff survey responses yet. Charts will appear here once data comes in.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Responses", value: summary?.totalResponses ?? 0, sub: "staff submissions" },
          { label: "Average Total Score", value: `${(summary?.averageTotal ?? 0).toFixed(1)} / 30`, sub: `${Math.round(((summary?.averageTotal ?? 0) / 30) * 100)}% satisfaction` },
          { label: "Best Rated Area", value: STAFF_QUESTIONS_SHORT[qAvgs.indexOf(Math.max(...qAvgs))] ?? "–", sub: `avg ${Math.max(...qAvgs).toFixed(2)} / 5` },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Radar + Bar side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Question Score Profile" subtitle="Radar view of average scores per question (out of 5)">
          {sumLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="question" tick={{ fontSize: 11, fill: "#6b7280" }} />
                <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fontSize: 10, fill: "#9ca3af" }} tickCount={6} />
                <Radar name="Avg Score" dataKey="score" stroke="#4f86c6" fill="#4f86c6" fillOpacity={0.3} strokeWidth={2} dot={{ r: 4, fill: "#4f86c6" }} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Average Score by Question" subtitle="Horizontal bar chart — hover for exact values">
          {sumLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11, fill: "#9ca3af" }} tickCount={6} />
                <YAxis dataKey="question" type="category" tick={{ fontSize: 11, fill: "#6b7280" }} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Avg Score" radius={[0, 4, 4, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={STAFF_COLORS[i % STAFF_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Score distribution pie + weekly trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Total Score Distribution" subtitle="How responses are spread across satisfaction bands">
          {respLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="name"
                  label={({ name, percent }) => percent > 0.04 ? `${name} (${(percent * 100).toFixed(0)}%)` : ""}
                  labelLine={false}
                >
                  {distributionData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} response${Number(value) !== 1 ? "s" : ""}`, name]} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Weekly Submission Trend" subtitle="Number of staff responses submitted per week">
          {respLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : weeklyData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">Not enough data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={weeklyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" name="Responses" fill="#4f86c620" stroke="#4f86c6" strokeWidth={2} />
                <Line type="monotone" dataKey="count" name="Responses" stroke="#4f86c6" strokeWidth={2} dot={{ r: 4, fill: "#4f86c6" }} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Stacked bar: score distribution per question */}
      <ChartCard title="Score Breakdown per Question" subtitle="Distribution of ratings (1–5) across all responses for each question">
        {respLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : responses.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={qDistData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="question" tick={{ fontSize: 11, fill: "#6b7280" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey={1} name="1 – Very Dissatisfied" stackId="a" fill={PIE_COLORS_STAFF[0]} />
              <Bar dataKey={2} name="2 – Dissatisfied" stackId="a" fill={PIE_COLORS_STAFF[1]} />
              <Bar dataKey={3} name="3 – Neutral" stackId="a" fill={PIE_COLORS_STAFF[2]} />
              <Bar dataKey={4} name="4 – Satisfied" stackId="a" fill={PIE_COLORS_STAFF[3]} />
              <Bar dataKey={5} name="5 – Very Satisfied" stackId="a" fill={PIE_COLORS_STAFF[4]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      {/* Department comparison */}
      <ChartCard title="Department Performance Comparison" subtitle="Average total score per department (out of 30) — sorted highest to lowest">
        {brkLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : deptData.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No department data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(300, deptData.length * 38)}>
            <BarChart data={deptData} layout="vertical" margin={{ top: 0, right: 60, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
              <XAxis type="number" domain={[0, 30]} tick={{ fontSize: 11, fill: "#9ca3af" }} tickCount={7} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#6b7280" }} width={90} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload as { fullName: string; avgScore: number; responses: number };
                  return (
                    <div className="bg-card border border-border rounded-lg px-3 py-2.5 shadow-lg text-xs">
                      <p className="font-semibold text-foreground mb-1">{d.fullName}</p>
                      <p className="text-muted-foreground">Avg score: <strong className="text-foreground">{d.avgScore} / 30</strong></p>
                      <p className="text-muted-foreground">{d.responses} response{d.responses !== 1 ? "s" : ""}</p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="avgScore" name="Avg Score" radius={[0, 4, 4, 0]}>
                {deptData.map((d) => (
                  <Cell
                    key={d.name}
                    fill={d.avgScore >= 22 ? "#66bb6a" : d.avgScore >= 15 ? "#ffa726" : "#ef5350"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </div>
  );
}

function CustomerAnalytics() {
  const { data: summary, isLoading: sumLoading } = useGetCustomerSurveySummary({
    query: { queryKey: getGetCustomerSurveySummaryQueryKey() },
  });
  const { data: responses = [], isLoading: respLoading } = useListCustomerSurveys({
    query: { queryKey: getListCustomerSurveysQueryKey() },
  });

  const qAvgs = useMemo(() => summary
    ? [summary.averageQ1, summary.averageQ2, summary.averageQ3, summary.averageQ4, summary.averageQ5, summary.averageQ6, summary.averageQ7, summary.averageQ8]
    : Array(8).fill(0), [summary]);

  const radarData = useMemo(() => CUSTOMER_QUESTIONS_SHORT.map((q, i) => ({
    question: q,
    score: parseFloat((qAvgs[i] ?? 0).toFixed(2)),
    fullMark: 5,
  })), [qAvgs]);

  const barData = useMemo(() => CUSTOMER_QUESTIONS_SHORT.map((q, i) => ({
    question: q,
    score: parseFloat((qAvgs[i] ?? 0).toFixed(2)),
  })), [qAvgs]);

  const weeklyData = useMemo(() =>
    groupByWeek(responses.map((r) => r.submittedAt)), [responses]);

  const distributionData = useMemo(() =>
    bucketScores(responses.map((r) => r.totalScore), 40), [responses]);

  const qDistData = useMemo(() => CUSTOMER_QUESTIONS_SHORT.map((q, i) => {
    const vals = responses.map((r) => [r.q1Score, r.q2Score, r.q3Score, r.q4Score, r.q5Score, r.q6Score, r.q7Score, r.q8Score][i]);
    const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    vals.forEach((v) => { dist[v] = (dist[v] ?? 0) + 1; });
    return { question: q, ...dist };
  }), [responses]);

  const bestIdx = qAvgs.indexOf(Math.max(...qAvgs));
  const worstIdx = qAvgs.indexOf(Math.min(...qAvgs.filter((v) => v > 0)));

  const noData = !sumLoading && (summary?.totalResponses ?? 0) === 0;

  if (noData) {
    return (
      <div className="bg-card border border-card-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground text-sm">No customer survey responses yet. Charts will appear here once data comes in.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Responses", value: summary?.totalResponses ?? 0, sub: "customer submissions" },
          { label: "Average Total Score", value: `${(summary?.averageTotal ?? 0).toFixed(1)} / 40`, sub: `${Math.round(((summary?.averageTotal ?? 0) / 40) * 100)}% satisfaction` },
          { label: "Highest Rated", value: CUSTOMER_QUESTIONS_SHORT[bestIdx] ?? "–", sub: `avg ${Math.max(...qAvgs).toFixed(2)} / 5` },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Radar + Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Service Quality Profile" subtitle="Radar view of average scores per question (out of 5)">
          {sumLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="question" tick={{ fontSize: 10, fill: "#6b7280" }} />
                <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fontSize: 10, fill: "#9ca3af" }} tickCount={6} />
                <Radar name="Avg Score" dataKey="score" stroke="#26a69a" fill="#26a69a" fillOpacity={0.3} strokeWidth={2} dot={{ r: 4, fill: "#26a69a" }} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Average Score by Question" subtitle="Horizontal bar chart — hover for exact values">
          {sumLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11, fill: "#9ca3af" }} tickCount={6} />
                <YAxis dataKey="question" type="category" tick={{ fontSize: 10, fill: "#6b7280" }} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Avg Score" radius={[0, 4, 4, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={CUSTOMER_COLORS[i % CUSTOMER_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Pie + weekly trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Satisfaction Score Distribution" subtitle="How customer responses fall across satisfaction bands (out of 40)">
          {respLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="name"
                  label={({ name, percent }) => percent > 0.04 ? `${name} (${(percent * 100).toFixed(0)}%)` : ""}
                  labelLine={false}
                >
                  {distributionData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} response${Number(value) !== 1 ? "s" : ""}`, name]} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Weekly Submission Trend" subtitle="Customer responses submitted per week">
          {respLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : weeklyData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">Not enough data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={weeklyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" name="Responses" fill="#26a69a20" stroke="#26a69a" strokeWidth={2} />
                <Line type="monotone" dataKey="count" name="Responses" stroke="#26a69a" strokeWidth={2} dot={{ r: 4, fill: "#26a69a" }} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Stacked bar per question */}
      <ChartCard title="Rating Breakdown per Question" subtitle="Distribution of ratings (1–5) across all customer responses for each question">
        {respLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : responses.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={qDistData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="question" tick={{ fontSize: 10, fill: "#6b7280" }} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey={1} name="1 – Very Dissatisfied" stackId="a" fill={PIE_COLORS_CUSTOMER[0]} />
              <Bar dataKey={2} name="2 – Dissatisfied" stackId="a" fill={PIE_COLORS_CUSTOMER[1]} />
              <Bar dataKey={3} name="3 – Neutral" stackId="a" fill={PIE_COLORS_CUSTOMER[2]} />
              <Bar dataKey={4} name="4 – Satisfied" stackId="a" fill={PIE_COLORS_CUSTOMER[3]} />
              <Bar dataKey={5} name="5 – Very Satisfied" stackId="a" fill={PIE_COLORS_CUSTOMER[4]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      {/* Strengths & Weaknesses */}
      {!sumLoading && responses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <ChartCard title="Highest Rated Area" subtitle="Top performing service dimension">
            <div className="flex items-center gap-4 mt-2">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-green-600">{(qAvgs[bestIdx] ?? 0).toFixed(1)}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{CUSTOMER_QUESTIONS_SHORT[bestIdx]}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{CUSTOMER_QUESTIONS_FULL[bestIdx]}</p>
              </div>
            </div>
          </ChartCard>
          <ChartCard title="Lowest Rated Area" subtitle="Area with most room for improvement">
            <div className="flex items-center gap-4 mt-2">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-red-600">{(qAvgs[worstIdx] ?? 0).toFixed(1)}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{CUSTOMER_QUESTIONS_SHORT[worstIdx]}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{CUSTOMER_QUESTIONS_FULL[worstIdx]}</p>
              </div>
            </div>
          </ChartCard>
        </div>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [tab, setTab] = useState<Tab>("staff");

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Interactive charts and visualisations for both survey types
          </p>
        </div>

        <div className="flex gap-1 bg-muted rounded-lg p-1 w-fit mb-8">
          {(["staff", "customer"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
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
