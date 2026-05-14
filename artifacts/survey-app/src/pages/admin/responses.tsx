import { useState } from "react";
import {
  useListSurveys,
  getListSurveysQueryKey,
  useListCustomerSurveys,
  getListCustomerSurveysQueryKey,
} from "@workspace/api-client-react";
import AdminLayout from "@/components/admin/AdminLayout";

type Tab = "staff" | "customer";

const LANG_LABELS: Record<string, string> = {
  en: "English",
  sn: "ChiShona",
  nd: "isiNdebele",
};

const LANG_COLORS: Record<string, string> = {
  en: "bg-blue-100 text-blue-700",
  sn: "bg-green-100 text-green-700",
  nd: "bg-purple-100 text-purple-700",
};

const SENTIMENT_CONFIG: Record<string, { label: string; cls: string }> = {
  positive: { label: "Positive", cls: "bg-green-100 text-green-700" },
  neutral: { label: "Neutral", cls: "bg-yellow-100 text-yellow-700" },
  negative: { label: "Negative", cls: "bg-red-100 text-red-700" },
};

function ScoreBadge({ score, max }: { score: number; max: number }) {
  const pct = score / max;
  const cls = pct >= 0.8 ? "bg-green-100 text-green-700" : pct >= 0.6 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700";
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
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by department or position..."
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-64" />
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
  const [langFilter, setLangFilter] = useState<string>("all");
  const [sentimentFilter, setSentimentFilter] = useState<string>("all");

  const { data: responses = [], isLoading } = useListCustomerSurveys({
    query: { queryKey: getListCustomerSurveysQueryKey() },
  });

  const filtered = responses.filter((r) => {
    const matchSearch =
      (r.customerName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (r.branchLocation ?? "").toLowerCase().includes(search.toLowerCase());
    const matchLang = langFilter === "all" || r.language === langFilter;
    const matchSentiment = sentimentFilter === "all" || r.commentSentiment === sentimentFilter;
    return matchSearch && matchLang && matchSentiment;
  });

  const langCounts = responses.reduce<Record<string, number>>((acc, r) => {
    const l = r.language ?? "en";
    acc[l] = (acc[l] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <p className="text-sm text-muted-foreground flex-1">
          {responses.length} total · {filtered.length} shown
        </p>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name or location..."
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-52" />
        <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="all">All languages</option>
          <option value="en">English ({langCounts.en ?? 0})</option>
          <option value="sn">ChiShona ({langCounts.sn ?? 0})</option>
          <option value="nd">isiNdebele ({langCounts.nd ?? 0})</option>
        </select>
        <select value={sentimentFilter} onChange={(e) => setSentimentFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="all">All sentiments</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-card-border rounded-lg p-10 text-center">
          <p className="text-muted-foreground text-sm">{search || langFilter !== "all" || sentimentFilter !== "all" ? "No results match your filters." : "No customer responses submitted yet."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => {
            const lang = r.language ?? "en";
            const detectedLang = r.commentLanguageDetected;
            const sentiment = r.commentSentiment;
            const sentimentCfg = sentiment ? SENTIMENT_CONFIG[sentiment] : null;

            return (
              <div key={r.id} className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
                {/* Header row */}
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="text-sm font-semibold text-foreground">{r.customerName ?? "Anonymous"}</p>
                      {/* Language badge */}
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${LANG_COLORS[lang] ?? "bg-gray-100 text-gray-600"}`}>
                        {LANG_LABELS[lang] ?? lang}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {[r.branchLocation, r.contactInfo].filter(Boolean).join(" · ") || "No contact info"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <ScoreBadge score={r.totalScore} max={40} />
                    <span className="text-xs text-muted-foreground">
                      {new Date(r.submittedAt).toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>

                {/* Scores */}
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-3">
                  {[r.q1Score, r.q2Score, r.q3Score, r.q4Score, r.q5Score, r.q6Score, r.q7Score, r.q8Score].map((score, i) => (
                    <div key={i} className="text-center">
                      <p className="text-[10px] text-muted-foreground mb-0.5">Q{i + 1}</p>
                      <span className={`text-sm font-bold ${score >= 4 ? "text-green-600" : score >= 3 ? "text-yellow-600" : "text-red-600"}`}>{score}</span>
                    </div>
                  ))}
                </div>

                {/* Comment block with NLP info */}
                {r.comments && (
                  <div className="rounded-lg border border-border overflow-hidden">
                    <div className="bg-muted/40 px-3 py-2 flex items-center gap-2 flex-wrap border-b border-border">
                      <span className="text-xs font-semibold text-muted-foreground">Comment</span>
                      {detectedLang && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${LANG_COLORS[detectedLang] ?? "bg-gray-100 text-gray-600"}`}>
                          Detected: {LANG_LABELS[detectedLang] ?? detectedLang}
                        </span>
                      )}
                      {sentimentCfg && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${sentimentCfg.cls}`}>
                          {sentimentCfg.label}
                        </span>
                      )}
                    </div>
                    <div className="px-3 py-2.5 space-y-2">
                      <p className="text-xs text-foreground italic">"{r.comments}"</p>
                      {r.commentTranslation && (
                        <div className="border-t border-border pt-2">
                          <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">
                            English Translation
                          </p>
                          <p className="text-xs text-muted-foreground">"{r.commentTranslation}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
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

        <div className="flex gap-1 bg-muted rounded-lg p-1 w-fit mb-6">
          {(["staff", "customer"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${tab === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {t === "staff" ? "Staff Satisfaction" : "Customer Satisfaction"}
            </button>
          ))}
        </div>

        {tab === "staff" ? <StaffResponsesList /> : <CustomerResponsesList />}
      </div>
    </AdminLayout>
  );
}
