/**
 * Client-side OCR fallback for receipts.
 *
 * Uses tesseract.js (dynamic-loaded so it doesn't bloat the initial bundle).
 * Extracts { merchant, date, total, category } from the OCR text via regex
 * heuristics tuned for Indian receipts (₹ symbol, DD/MM/YYYY).
 */

/**
 * @param {File} file - image to scan
 * @param {(progress: number) => void} [onProgress] - 0..100
 */
export async function scanReceiptLocally(file, onProgress) {
  if (!file) throw new Error("No file");
  if (!file.type?.startsWith("image/")) throw new Error("Only images supported locally (PDFs need AI OCR).");

  const { default: Tesseract } = await import("tesseract.js");
  const result = await Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        onProgress?.(Math.round(m.progress * 100));
      }
    },
  });
  const text = result?.data?.text || "";
  return { raw: text, ...parseReceiptText(text) };
}

export function parseReceiptText(text) {
  if (!text) return {};
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // Total — look for the largest ₹/Rs/INR/Total amount
  const amountPatterns = [
    /(?:total|grand\s*total|net\s*payable|amount\s*paid|payable)\s*[:\-]?\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/ig,
  ];
  let candidates = [];
  for (const line of lines) {
    const strong = line.match(amountPatterns[0]);
    if (strong) candidates.push({ amount: parseFloat(strong[1].replace(/,/g, "")), strong: true });
    let m;
    const global = new RegExp(amountPatterns[1].source, "gi");
    while ((m = global.exec(line))) {
      candidates.push({ amount: parseFloat(m[1].replace(/,/g, "")), strong: false });
    }
  }
  candidates = candidates.filter((c) => !isNaN(c.amount) && c.amount > 0);
  // Prefer "Total" matches; else largest amount
  let total = null;
  if (candidates.length) {
    const strong = candidates.filter((c) => c.strong);
    total = (strong.length ? strong : candidates).reduce((a, b) => (a.amount > b.amount ? a : b)).amount;
  }

  // Date — DD/MM/YYYY, DD-MM-YYYY, DD Mon YYYY
  let date = null;
  const dateMatch = text.match(/\b(\d{1,2})[\/\-\s]+(\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[\/\-\s]+(\d{2,4})\b/i);
  if (dateMatch) {
    const [, d, mRaw, yRaw] = dateMatch;
    const monthMap = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
    const mm = isNaN(parseInt(mRaw, 10)) ? monthMap[String(mRaw).toLowerCase()] : parseInt(mRaw, 10);
    let yy = parseInt(yRaw, 10);
    if (yy < 100) yy += 2000;
    const dd = parseInt(d, 10);
    if (mm && dd && yy && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
      date = `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
    }
  }

  // Merchant — usually on the first ~3 lines, ignoring generic words
  const merchantLine = lines.slice(0, 4).find((l) => {
    if (l.length < 3 || l.length > 60) return false;
    if (/(receipt|invoice|bill|tax|gst|cin|pan|order|no\.|#\s*\d+|www\.)/i.test(l)) return false;
    if (/^\d/.test(l)) return false;
    return /[a-z]/i.test(l);
  });
  const merchant = merchantLine ? merchantLine.replace(/[^a-zA-Z0-9 &.\-]/g, "").trim().slice(0, 60) : null;

  // Category — keyword matching
  const blob = text.toLowerCase();
  let category = null;
  if (/(hotel|inn|resort|stay|lodge|room\s*charge|accommodation)/i.test(blob)) category = "lodging";
  else if (/(restaurant|cafe|cafeteria|food|meal|dining|pizza|biryani|dosa|kitchen)/i.test(blob)) category = "food";
  else if (/(uber|ola|taxi|cab|train|bus|flight|toll|parking|petrol|diesel|fuel|indigo|spicejet|airlines)/i.test(blob)) category = "conveyance";
  else if (/(breakfast|lunch|dinner|snacks|beverage)/i.test(blob)) category = "boarding";
  else category = "other";

  return { merchant, date, total, currency: "INR", category, confidence: total && date ? "medium" : "low" };
}
