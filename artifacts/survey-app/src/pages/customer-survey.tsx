import { useState } from "react";
import { useLocation } from "wouter";
import { useSubmitCustomerSurvey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { QRCodeSVG } from "qrcode.react";

const QUESTIONS = [
  "The service I received was prompt and efficient.",
  "Staff members were polite and professional.",
  "The quality of products/services met my expectations.",
  "Prices were fair and reasonable.",
  "The environment was clean and comfortable.",
  "My concerns or questions were handled effectively.",
  "I am satisfied with my overall experience.",
  "I would recommend this hospital to others.",
];

const LABELS = [
  { value: 1, label: "Very Dissatisfied" },
  { value: 2, label: "Dissatisfied" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Satisfied" },
  { value: 5, label: "Very Satisfied" },
];

const SCORE_COLORS: Record<number, string> = {
  1: "border-red-400 bg-red-50 text-red-700 data-[selected=true]:bg-red-500 data-[selected=true]:text-white data-[selected=true]:border-red-500",
  2: "border-orange-400 bg-orange-50 text-orange-700 data-[selected=true]:bg-orange-500 data-[selected=true]:text-white data-[selected=true]:border-orange-500",
  3: "border-yellow-400 bg-yellow-50 text-yellow-700 data-[selected=true]:bg-yellow-500 data-[selected=true]:text-white data-[selected=true]:border-yellow-500",
  4: "border-blue-400 bg-blue-50 text-blue-700 data-[selected=true]:bg-blue-500 data-[selected=true]:text-white data-[selected=true]:border-blue-500",
  5: "border-green-400 bg-green-50 text-green-700 data-[selected=true]:bg-green-500 data-[selected=true]:text-white data-[selected=true]:border-green-500",
};

export default function CustomerSurveyPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const submitSurvey = useSubmitCustomerSurvey();

  const [customerName, setCustomerName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [branchLocation, setBranchLocation] = useState("");
  const [scores, setScores] = useState<Record<number, number>>({});
  const [comments, setComments] = useState("");

  const customerUrl =
    window.location.origin +
    import.meta.env.BASE_URL.replace(/\/$/, "") +
    "/customer";

  const allAnswered = Object.keys(scores).length === QUESTIONS.length;

  function handleScore(questionIndex: number, value: number) {
    setScores((prev) => ({ ...prev, [questionIndex]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allAnswered) return;

    try {
      await submitSurvey.mutateAsync({
        data: {
          customerName: customerName.trim() || null,
          contactInfo: contactInfo.trim() || null,
          branchLocation: branchLocation.trim() || null,
          q1Score: scores[0],
          q2Score: scores[1],
          q3Score: scores[2],
          q4Score: scores[3],
          q5Score: scores[4],
          q6Score: scores[5],
          q7Score: scores[6],
          q8Score: scores[7],
          comments: comments.trim() || null,
        },
      });
      navigate("/customer/thank-you");
    } catch {
      toast({
        title: "Submission failed",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-accent text-accent-foreground shadow-md">
        <div className="max-w-3xl mx-auto px-6 py-5 flex items-start justify-between gap-6">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-widest text-accent-foreground/60 font-medium mb-1">
              Mpilo Central Hospital
            </p>
            <h1 className="text-xl font-bold leading-tight">Customer Satisfaction Survey</h1>
            <p className="text-sm text-accent-foreground/75 mt-1">
              Thank you for your feedback — it helps us serve you better.
            </p>
          </div>
          {/* QR code */}
          <div className="flex-shrink-0 flex flex-col items-center gap-1.5 bg-white/10 rounded-lg px-3 py-2.5">
            <div className="bg-white rounded p-1">
              <QRCodeSVG
                value={customerUrl}
                size={72}
                bgColor="#ffffff"
                fgColor="#276749"
                level="M"
                includeMargin={false}
              />
            </div>
            <p className="text-[10px] text-accent-foreground/70 text-center leading-tight">
              Scan to fill<br />on your phone
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Customer Info */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Your Information <span className="text-muted-foreground font-normal normal-case">(optional)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Phone / Email
                </label>
                <input
                  type="text"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Contact info (optional)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Branch / Location
              </label>
              <input
                type="text"
                value={branchLocation}
                onChange={(e) => setBranchLocation(e.target.value)}
                placeholder="e.g. Outpatients, Emergency, Maternity..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Date</label>
              <input
                type="text"
                value={new Date().toLocaleDateString("en-ZA", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
                readOnly
                className="w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground"
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-accent/10 border border-accent/20 rounded-lg px-5 py-4">
            <p className="text-sm text-accent-foreground font-medium">
              Please tick one answer for each statement.
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              {LABELS.map((l) => (
                <span key={l.value} className="text-xs font-medium text-muted-foreground">
                  <strong>{l.value}</strong> = {l.label}
                </span>
              ))}
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            {QUESTIONS.map((question, idx) => (
              <div key={idx} className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
                <p className="text-sm font-medium text-foreground mb-4 leading-snug">
                  <span className="text-accent font-bold mr-2">{idx + 1}.</span>
                  {question}
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {LABELS.map((label) => (
                    <button
                      key={label.value}
                      type="button"
                      data-selected={scores[idx] === label.value}
                      onClick={() => handleScore(idx, label.value)}
                      className={`flex flex-col items-center justify-center rounded-md border-2 py-2.5 px-1 text-xs font-semibold transition-all cursor-pointer ${SCORE_COLORS[label.value]}`}
                    >
                      <span className="text-base font-bold">{label.value}</span>
                      <span className="text-[10px] leading-tight text-center mt-0.5 hidden sm:block">
                        {label.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Comments */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
            <label className="block text-sm font-semibold text-foreground mb-3">
              Additional Comments / Suggestions
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              placeholder="Share any additional feedback..."
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Your feedback helps us improve our service.
            </p>
            <button
              type="submit"
              disabled={!allAnswered || submitSurvey.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {submitSurvey.isPending ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
