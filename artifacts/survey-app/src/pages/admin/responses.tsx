import { useState } from "react";
import {
  useListSurveys,
  getListSurveysQueryKey,
  useListCustomerSurveys,
  getListCustomerSurveysQueryKey,
} from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";

type Tab = "staff" | "customer";

function ScoreBadge({ score, max }: { score: number; max: number }) {
  const pct = score / max;
  const cls =
    pct >= 0.8 ? "bg-green-100 text-green-700" : pct >= 0.6 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {score}/{max}
    </span>
  );
}

function StaffResponsesList() {
  const [search, setSearch] = useState("");
  const { data: responses = [], isLoading } = useListSurveys(undefined, {
    query: { queryKey: getListSurveysQueryKey() },
  });
  const filtered = responses.filter(
    (r) =>
      r.departmentName.toLowerCase().includes(search.toLowerCase()) ||
      r.position.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-muted-foreground">{responses.length} total response{responses.length !== 1 ? "s" : ""}</p>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by department or position..."
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-64"
        />
      </div>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-card-border rounded-lg p-10 text-center">
          <p className="text-muted-foreground text-sm">{search ? "No results match your filter." : "No responses submitted yet."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.departmentName}</p>
                  <p className="text-xs text-muted-foreground">{r.position}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <ScoreBadge score={r.totalScore} max={30} />
                  <span className="text-xs text-muted-foreground">
                    {new Date(r.submittedAt).toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                {[r.q1Score, r.q2Score, r.q3Score, r.q4Score, r.q5Score, r.q6Score].map((score, i) => (
                  <div key={i} className="text-center">
                    <p className="text-[10px] text-muted-foreground mb-0.5">Q{i + 1}</p>
                    <span className={`text-sm font-bold ${score >= 4 ? "text-green-600" : score >= 3 ? "text-yellow-600" : "text-red-600"}`}>{score}</span>
                  </div>
                ))}
              </div>
              {r.comments && (
                <div className="bg-muted/50 rounded-md px-3 py-2">
                  <p className="text-xs text-muted-foreground italic">"{r.comments}"</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomerResponsesList() {
  const [search, setSearch] = useState("");
  const { data: responses = [], isLoading } = useListCustomerSurveys({
    query: { queryKey: getListCustomerSurveysQueryKey() },
  });
  const filtered = responses.filter(
    (r) =>
      (r.customerName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (r.branchLocation ?? "").toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-muted-foreground">{responses.length} total response{responses.length !== 1 ? "s" : ""}</p>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name or location..."
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-64"
        />
      </div>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-card-border rounded-lg p-10 text-center">
          <p className="text-muted-foreground text-sm">{search ? "No results match your filter." : "No customer responses submitted yet."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.customerName ?? "Anonymous"}</p>
                  <p className="text-xs text-muted-foreground">
                    {[r.branchLocation, r.contactInfo].filter(Boolean).join(" · ") || "No contact info"}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <ScoreBadge score={r.totalScore} max={40} />
                  <span className="text-xs text-muted-foreground">
                    {new Date(r.submittedAt).toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-3">
                {[r.q1Score, r.q2Score, r.q3Score, r.q4Score, r.q5Score, r.q6Score, r.q7Score, r.q8Score].map((score, i) => (
                  <div key={i} className="text-center">
                    <p className="text-[10px] text-muted-foreground mb-0.5">Q{i + 1}</p>
                    <span className={`text-sm font-bold ${score >= 4 ? "text-green-600" : score >= 3 ? "text-yellow-600" : "text-red-600"}`}>{score}</span>
                  </div>
                ))}
              </div>
              {r.comments && (
                <div className="bg-muted/50 rounded-md px-3 py-2">
                  <p className="text-xs text-muted-foreground italic">"{r.comments}"</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminResponsesPage() {
  const [tab, setTab] = useState<Tab>("staff");

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">Survey Responses</h1>
        </div>

        {/* Tabs */}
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

        {tab === "staff" ? <StaffResponsesList /> : <CustomerResponsesList />}
      </div>
    </AdminLayout>
  );
}
