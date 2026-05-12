import { QRCodeSVG } from "qrcode.react";
import AdminLayout from "@/components/admin/AdminLayout";

function QRCard({
  title,
  description,
  url,
  color,
}: {
  title: string;
  description: string;
  url: string;
  color: string;
}) {
  function handlePrint() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html><head><title>${title} QR Code</title>
      <style>
        body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #fff; }
        h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; color: #1a2a4a; }
        p { font-size: 13px; color: #666; margin-bottom: 24px; }
        .url { font-size: 11px; color: #999; margin-top: 16px; word-break: break-all; max-width: 300px; text-align: center; }
        .logo { font-size: 11px; font-weight: 600; color: #aaa; margin-top: 32px; letter-spacing: 0.08em; text-transform: uppercase; }
      </style></head>
      <body>
        <h1>${title}</h1>
        <p>${description}</p>
        <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
          ${document.getElementById("qr-svg-" + title.replace(/\s/g, ""))?.innerHTML ?? ""}
        </svg>
        <p class="url">${url}</p>
        <p class="logo">Mpilo Central Hospital</p>
      </body></html>
    `);
    w.document.close();
    w.print();
  }

  return (
    <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm flex flex-col items-center">
      <div
        className="w-full rounded-lg px-4 py-2 mb-5 text-center"
        style={{ background: color + "18", borderLeft: `4px solid ${color}` }}
      >
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color }}>
          {title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>

      <div
        id={"qr-svg-" + title.replace(/\s/g, "")}
        className="p-4 bg-white rounded-lg border border-border shadow-xs"
      >
        <QRCodeSVG
          value={url}
          size={200}
          bgColor="#ffffff"
          fgColor="#1a2a4a"
          level="M"
          includeMargin={false}
        />
      </div>

      <p className="text-xs text-muted-foreground mt-4 text-center break-all max-w-[220px]">
        {url}
      </p>

      <button
        onClick={handlePrint}
        className="mt-5 w-full rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
      >
        Print / Save QR Code
      </button>
    </div>
  );
}

export default function AdminQRCodesPage() {
  const base = window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, "");
  const staffUrl = base + "/";
  const customerUrl = base + "/customer";

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-3xl">
        <div className="mb-7">
          <h1 className="text-xl font-bold text-foreground">QR Codes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Print or display these QR codes so staff and patients can quickly access the survey forms.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <QRCard
            title="Staff Satisfaction Survey"
            description="For hospital staff to rate their workplace experience"
            url={staffUrl}
            color="#2c5282"
          />
          <QRCard
            title="Customer Satisfaction Survey"
            description="For patients and visitors to rate hospital services"
            url={customerUrl}
            color="#276749"
          />
        </div>

        <div className="mt-8 bg-muted/40 border border-border rounded-lg px-5 py-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            How to use
          </p>
          <ul className="text-sm text-muted-foreground space-y-1.5 list-disc list-inside">
            <li>Click "Print / Save QR Code" to open a print-ready version of each QR code.</li>
            <li>Place the staff QR code on notice boards in staff areas and offices.</li>
            <li>Place the customer QR code at reception, waiting areas, and discharge desks.</li>
            <li>Anyone who scans the QR code goes directly to the survey — no login needed.</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
