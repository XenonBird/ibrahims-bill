export const SHOP = {
  prefix: "IIS",
  name: ["Ibrahim Info", "Service"],
  tagline: "Online and document services",
  hook: ["Aadhaar, PAN &", "Ration card help"],
  pitch: "One shop for all your online work.",
  services: [
    "Aadhaar card, new and update",
    "Ration card, new and correction",
    "PAN card, apply and correction",
    "Voter ID and certificates",
    "Bill payment and mobile recharge",
    "Challan and fee payment",
    "Exam and job form fill-up",
    "Photo, xerox and printing",
    "Mobile and accessories",
    "Headphone and speakers",
  ],
  address: ["Baichgachia, Kushdanga,", "Amdanga, 743126"],
  phones: ["+91 90732 35015", "+91 84810 00895"],
};

export const PRESETS = [
  "Aadhaar update",
  "PAN card application",
  "Ration card correction",
  "Voter ID service",
  "Electricity bill payment",
  "Mobile recharge",
  "Challan payment",
  "Form fill-up",
  "Photocopy and print",
  "New Mobile",
  "Accessories",
  "Headphone",
];

export const METHODS = ["UPI", "Cash", "Card", "Bank"];

export const fmt = (n) =>
  "₹" + (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const niceDate = (d) =>
  d
    ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

const ones = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const tens = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];
const two = (n) =>
  n < 20
    ? ones[n]
    : tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
const three = (n) =>
  (n >= 100
    ? ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " : "")
    : "") + (n % 100 ? two(n % 100) : "");

// Indian numbering: crore, lakh, thousand
export function inWords(n) {
  n = Math.round(n);
  if (!n) return "zero";
  const p = [];
  const cr = Math.floor(n / 1e7),
    la = Math.floor(n / 1e5) % 100,
    th = Math.floor(n / 1e3) % 100,
    rest = n % 1000;
  if (cr) p.push(two(cr) + " crore");
  if (la) p.push(two(la) + " lakh");
  if (th) p.push(two(th) + " thousand");
  if (rest) p.push(three(rest));
  return p.join(" ");
}
