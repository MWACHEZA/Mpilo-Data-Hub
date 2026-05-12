import { useLocation } from "wouter";

export default function ThankYouPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 border-2 border-green-300 flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">Thank you for your feedback</h1>
        <p className="text-muted-foreground text-sm leading-relaxed mb-2">
          Your survey has been submitted successfully. Your response is completely
          anonymous and will help improve working conditions at Mpilo Central Hospital.
        </p>
        <p className="text-muted-foreground text-sm mb-8">
          We appreciate your time.
        </p>

        <div className="bg-card border border-card-border rounded-lg px-6 py-5 text-left mb-6">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-2">
            Mpilo Central Hospital
          </p>
          <p className="text-sm font-medium text-foreground">
            Staff Satisfaction Survey
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Submitted on {new Date().toLocaleDateString("en-ZA", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          className="text-sm text-primary font-medium hover:underline"
        >
          Submit another response
        </button>
      </div>
    </div>
  );
}
