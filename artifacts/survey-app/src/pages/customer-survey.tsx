import { useState } from "react";
import { useLocation } from "wouter";
import { useSubmitCustomerSurvey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { QRCodeSVG } from "qrcode.react";

type Lang = "en" | "sn" | "nd";

const TRANSLATIONS: Record<Lang, {
  langLabel: string;
  title: string;
  subtitle: string;
  scanLabel: string;
  infoTitle: string;
  infoOptional: string;
  nameLabel: string;
  namePlaceholder: string;
  contactLabel: string;
  contactPlaceholder: string;
  branchLabel: string;
  branchPlaceholder: string;
  dateLabel: string;
  instructionTitle: string;
  ratingLabels: [string, string, string, string, string];
  questions: [string, string, string, string, string, string, string, string];
  commentsLabel: string;
  commentsPlaceholder: string;
  footerNote: string;
  submitBtn: string;
  submittingBtn: string;
}> = {
  en: {
    langLabel: "English",
    title: "Customer Satisfaction Survey",
    subtitle: "Thank you for your feedback — it helps us serve you better.",
    scanLabel: "Scan to fill\non your phone",
    infoTitle: "Your Information",
    infoOptional: "(optional)",
    nameLabel: "Customer Name",
    namePlaceholder: "Your name (optional)",
    contactLabel: "Phone / Email",
    contactPlaceholder: "Contact info (optional)",
    branchLabel: "Branch / Location",
    branchPlaceholder: "e.g. Outpatients, Emergency, Maternity...",
    dateLabel: "Date",
    instructionTitle: "Please tick one answer for each statement.",
    ratingLabels: ["Very Dissatisfied", "Dissatisfied", "Neutral", "Satisfied", "Very Satisfied"],
    questions: [
      "The service I received was prompt and efficient.",
      "Staff members were polite and professional.",
      "The quality of products/services met my expectations.",
      "Prices were fair and reasonable.",
      "The environment was clean and comfortable.",
      "My concerns or questions were handled effectively.",
      "I am satisfied with my overall experience.",
      "I would recommend this hospital to others.",
    ],
    commentsLabel: "Additional Comments / Suggestions",
    commentsPlaceholder: "Share any additional feedback...",
    footerNote: "Your feedback helps us improve our service.",
    submitBtn: "Submit Feedback",
    submittingBtn: "Submitting...",
  },
  sn: {
    langLabel: "ChiShona",
    title: "Ongororo Yokugutsa Vatengi",
    subtitle: "Tinotenda mhinduro yako — inoburitsa kushumira kwatinoita.",
    scanLabel: "Dhawunisai\nparunhare rwako",
    infoTitle: "Ruzivo Rwako",
    infoOptional: "(zvisarudwa)",
    nameLabel: "Zita Renyu",
    namePlaceholder: "Zita renyu (zvisarudwa)",
    contactLabel: "Runhare / Imero",
    contactPlaceholder: "Ruzivo rwekubata (zvisarudwa)",
    branchLabel: "Bazi / Nzvimbo",
    branchPlaceholder: "somuenzaniso: Outpatients, Emergency, Maternity...",
    dateLabel: "Zuva",
    instructionTitle: "Sarudza mhinduro imwe chete pamutemo wega wega.",
    ratingLabels: ["Handifari Zvikuru", "Handifari", "Pakati", "Ndinofara", "Ndinofara Zvikuru"],
    questions: [
      "Sevhisi yandakagamuchira yakanga yakakurumidza uye inoita basa zvakanaka.",
      "Vashandi vakanga vane tsika uye vakaita basa zvakanaka.",
      "Mhando yezvigadzirwa / sevhisi yakakwana zvaitarisirwa.",
      "Mutengo wakanga wakakodzera.",
      "Nzvimbo yakanga yakachena uye yakagadzikana.",
      "Zvinetso zvanguI / mibvunzo yangu zvakaendeswa zvakanaka.",
      "Ndinofara pazvimaruva zvose zvandakawana.",
      "Ndingaisa rimwe nzvimbo iri kuvanhu vangu.",
    ],
    commentsLabel: "Zvimwe Zvinotaurwa / Mazano",
    commentsPlaceholder: "Govera zvimwe zvinotaurwa...",
    footerNote: "Mhinduro yako inoburitsa kushumira kwatinoita.",
    submitBtn: "Tumira Mhinduro",
    submittingBtn: "Kutumira...",
  },
  nd: {
    langLabel: "isiNdebele",
    title: "Ukuhlolwa Kokunanzelela Amakhasimende",
    subtitle: "Siyabonga impendulo yakho — isisiza ukusebenza kwaethu.",
    scanLabel: "Skena ukugcwalisa\nemafowunini wakho",
    infoTitle: "Ulwazi Lwakho",
    infoOptional: "(kuzithanda)",
    nameLabel: "Ibizo Lakho",
    namePlaceholder: "Ibizo lakho (kuzithanda)",
    contactLabel: "Ucingo / Imeyili",
    contactPlaceholder: "Ulwazi lokuxhumana (kuzithanda)",
    branchLabel: "Igatsha / Indawo",
    branchPlaceholder: "isib. Outpatients, Emergency, Maternity...",
    dateLabel: "Usuku",
    instructionTitle: "Khetha impendulo eyodwa ngesitatimende ngasinye.",
    ratingLabels: ["Angijabuli Nhlobo", "Angijabuli", "Phakathi", "Ngiyajabula", "Ngiyajabula Kakhulu"],
    questions: [
      "Inkonzo engayithekelayo yayikhawuleza futhi isebenza kahle.",
      "Abasebenzi babehlonipha futhi bephethe izidingo zabo.",
      "Izinga lemikhiqizo / inkonzo lehlangana nalokho engalindele.",
      "Amanani ayafaneleka.",
      "Indawo yayihlanzekile futhi ikhululekile.",
      "Izinkinga zami / imibuzo yalunywa ngendlela efanele.",
      "Ngiyajabula ngawo wonke amava ami.",
      "Ngingancoma le ndawo kubanye.",
    ],
    commentsLabel: "Eminye Imibono / Iziphakamiso",
    commentsPlaceholder: "Yabelana neminye imibono...",
    footerNote: "Impendulo yakho isisiza ukusebenza kwaethu.",
    submitBtn: "Thumela Impendulo",
    submittingBtn: "Iyathunywa...",
  },
};

const SCORE_COLORS: Record<number, string> = {
  1: "border-red-400 bg-red-50 text-red-700 data-[selected=true]:bg-red-500 data-[selected=true]:text-white data-[selected=true]:border-red-500",
  2: "border-orange-400 bg-orange-50 text-orange-700 data-[selected=true]:bg-orange-500 data-[selected=true]:text-white data-[selected=true]:border-orange-500",
  3: "border-yellow-400 bg-yellow-50 text-yellow-700 data-[selected=true]:bg-yellow-500 data-[selected=true]:text-white data-[selected=true]:border-yellow-500",
  4: "border-blue-400 bg-blue-50 text-blue-700 data-[selected=true]:bg-blue-500 data-[selected=true]:text-white data-[selected=true]:border-blue-500",
  5: "border-green-400 bg-green-50 text-green-700 data-[selected=true]:bg-green-500 data-[selected=true]:text-white data-[selected=true]:border-green-500",
};

const LANG_FLAGS: Record<Lang, string> = { en: "🇬🇧", sn: "🇿🇼", nd: "🇿🇼" };

export default function CustomerSurveyPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const submitSurvey = useSubmitCustomerSurvey();

  const [lang, setLang] = useState<Lang>("en");
  const t = TRANSLATIONS[lang];

  const [customerName, setCustomerName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [branchLocation, setBranchLocation] = useState("");
  const [scores, setScores] = useState<Record<number, number>>({});
  const [comments, setComments] = useState("");

  const customerUrl =
    window.location.origin +
    import.meta.env.BASE_URL.replace(/\/$/, "") +
    "/customer";

  const allAnswered = Object.keys(scores).length === t.questions.length;

  function handleScore(idx: number, value: number) {
    setScores((prev) => ({ ...prev, [idx]: value }));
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
          language: lang,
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
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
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
            <h1 className="text-xl font-bold leading-tight">{t.title}</h1>
            <p className="text-sm text-accent-foreground/75 mt-1">{t.subtitle}</p>

            {/* Language selector */}
            <div className="flex gap-2 mt-3">
              {(["en", "sn", "nd"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    lang === l
                      ? "bg-white text-accent border-white shadow-sm"
                      : "bg-white/10 text-accent-foreground/80 border-white/20 hover:bg-white/20"
                  }`}
                >
                  <span>{LANG_FLAGS[l]}</span>
                  {TRANSLATIONS[l].langLabel}
                </button>
              ))}
            </div>
          </div>

          {/* QR code */}
          <div className="flex-shrink-0 flex flex-col items-center gap-1.5 bg-white/10 rounded-lg px-3 py-2.5">
            <div className="bg-white rounded p-1">
              <QRCodeSVG value={customerUrl} size={72} bgColor="#ffffff" fgColor="#276749" level="M" includeMargin={false} />
            </div>
            <p className="text-[10px] text-accent-foreground/70 text-center leading-tight whitespace-pre-line">
              {t.scanLabel}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Customer Info */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              {t.infoTitle} <span className="text-muted-foreground font-normal normal-case">{t.infoOptional}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">{t.nameLabel}</label>
                <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">{t.contactLabel}</label>
                <input type="text" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)}
                  placeholder={t.contactPlaceholder}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">{t.branchLabel}</label>
              <input type="text" value={branchLocation} onChange={(e) => setBranchLocation(e.target.value)}
                placeholder={t.branchPlaceholder}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">{t.dateLabel}</label>
              <input type="text" readOnly
                value={new Date().toLocaleDateString("en-ZA", { day: "2-digit", month: "long", year: "numeric" })}
                className="w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground" />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-accent/10 border border-accent/20 rounded-lg px-5 py-4">
            <p className="text-sm text-accent-foreground font-medium">{t.instructionTitle}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              {t.ratingLabels.map((label, i) => (
                <span key={i} className="text-xs font-medium text-muted-foreground">
                  <strong>{i + 1}</strong> = {label}
                </span>
              ))}
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            {t.questions.map((question, idx) => (
              <div key={idx} className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
                <p className="text-sm font-medium text-foreground mb-4 leading-snug">
                  <span className="text-accent font-bold mr-2">{idx + 1}.</span>{question}
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {t.ratingLabels.map((label, i) => {
                    const val = i + 1;
                    return (
                      <button key={val} type="button"
                        data-selected={scores[idx] === val}
                        onClick={() => handleScore(idx, val)}
                        className={`flex flex-col items-center justify-center rounded-md border-2 py-2.5 px-1 text-xs font-semibold transition-all cursor-pointer ${SCORE_COLORS[val]}`}>
                        <span className="text-base font-bold">{val}</span>
                        <span className="text-[10px] leading-tight text-center mt-0.5 hidden sm:block">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Comments */}
          <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm">
            <label className="block text-sm font-semibold text-foreground mb-3">{t.commentsLabel}</label>
            <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={4}
              placeholder={t.commentsPlaceholder}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            {lang !== "en" && (
              <p className="text-xs text-muted-foreground mt-2">
                {lang === "sn"
                  ? "Unogona kunyora mhinduro muChiShona, isiNdebele kana ChiRungu."
                  : "Ungabhala impendulo yakho ngesiNdebele, ChiShona noma isiNgisi."}
              </p>
            )}
          </div>

          {/* Submit */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{t.footerNote}</p>
            <button type="submit" disabled={!allAnswered || submitSurvey.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity">
              {submitSurvey.isPending ? t.submittingBtn : t.submitBtn}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
