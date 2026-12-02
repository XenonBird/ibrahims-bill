"use client";
import { useEffect, useRef, useState } from "react";
import Bill from "./Bill";
import { SHOP, PRESETS, METHODS, fmt } from "./shop";

const W = 794,
  H = 560,
  MAX = 6; // A5 landscape in CSS px; max items that fit
let uid = 10;
const newNo = () => `${SHOP.prefix}-${String(Date.now()).slice(-4)}`;
const blankItem = (name = "") => ({
  id: ++uid,
  name,
  note: "",
  qty: 1,
  rate: "",
  fee: false,
});

// const SAMPLE = {
//   no: '', date: '', name: 'Sabina Khatun', phone: '+91 98765 43210', address: 'Kushdanga, Amdanga', method: 'UPI',
//   items: [
//     { id: 1, name: 'Aadhaar address update', note: 'Online request and colour print', qty: 1, rate: 100, fee: false },
//     { id: 2, name: 'PAN card application', note: 'Form, photo and document upload', qty: 1, rate: 250, fee: false },
//     { id: 3, name: 'Ration card correction', note: 'Name correction, form and upload', qty: 1, rate: 200, fee: false },
//     { id: 4, name: 'PAN application fee', note: 'Government fee, paid online', qty: 1, rate: 107, fee: true },
//     { id: 5, name: 'Aadhaar update fee', note: 'Government fee, paid online', qty: 1, rate: 50, fee: true },
//   ],
// };

const SAMPLE = {
  no: "",
  date: "",
  name: "",
  phone: "+91 ",
  address: "Boichgachhia, Kushdanga, Amdanga",
  method: "UPI",
  items: [{ id: 1, name: "", note: "", qty: 1, rate: 0, fee: false }],
};

const Icon = ({ d }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

export default function Page() {
  const [bill, setBill] = useState(SAMPLE);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [s, setS] = useState(1);
  const wrap = useRef(null);
  const sheet = useRef(null);

  useEffect(() => {
    setBill((b) => ({
      ...b,
      date: new Date().toLocaleDateString("en-CA"),
      no: newNo(),
    }));
  }, []);

  useEffect(() => {
    const el = wrap.current;
    const fit = () => setS(Math.min(1, el.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const set = (k, v) => setBill((b) => ({ ...b, [k]: v }));
  const setItem = (id, k, v) =>
    setBill((b) => ({
      ...b,
      items: b.items.map((i) => (i.id === id ? { ...i, [k]: v } : i)),
    }));
  const addRow = (name = "") =>
    setBill((b) =>
      b.items.length >= MAX
        ? b
        : { ...b, items: [...b.items, blankItem(name)] },
    );
  const delRow = (id) =>
    setBill((b) => ({ ...b, items: b.items.filter((i) => i.id !== id) }));
  const reset = () =>
    setBill((b) => ({
      ...b,
      no: newNo(),
      name: "",
      phone: "",
      address: "",
      method: "UPI",
      items: [blankItem()],
    }));

  const lines = bill.items
    .filter((i) => i.name.trim())
    .map((i) => ({
      ...i,
      amount: (Number(i.qty) || 0) * (Number(i.rate) || 0),
    }));
  const govt = lines.filter((i) => i.fee).reduce((t, i) => t + i.amount, 0);
  const service = lines.filter((i) => !i.fee).reduce((t, i) => t + i.amount, 0);
  const data = { ...bill, items: lines, service, govt, total: service + govt };
  const fileName = `Bill-${bill.no || "new"}.pdf`;

  async function makePdf() {
    const node = sheet.current;
    const { toPng } = await import("html-to-image");
    const { jsPDF } = await import("jspdf");
    node.classList.add("cap");
    let png;
    try {
      png = await toPng(node, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#ffffff",
        width: node.offsetWidth,
        height: node.offsetHeight,
        style: { transform: "none" },
      });
    } finally {
      node.classList.remove("cap");
    }
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a5",
    });
    pdf.addImage(png, "PNG", 0, 0, 210, 148);
    return pdf;
  }

  const save = async () => (await makePdf()).save(fileName);

  const share = async () => {
    const pdf = await makePdf();
    const file = new File([pdf.output("blob")], fileName, {
      type: "application/pdf",
    });
    const text = `Bill ${bill.no} from ${SHOP.name.join(" ")}\nTotal: ${fmt(data.total)}`;
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: `Bill ${bill.no}`, text });
    } else {
      pdf.save(fileName);
      setMsg(
        "This browser can’t share files, so the PDF was downloaded. Attach it in WhatsApp or email.",
      );
    }
  };

  const run = (label, fn) => async () => {
    setBusy(label);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      if (e?.name !== "AbortError")
        setMsg("Something went wrong. Please try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <main className="app">
      <header className="noprint">
        <h1>Bill maker</h1>
        <p className="lead">
          Fill in the details, check the bill, then save, print or share it.
        </p>
      </header>

      <section className="card noprint">
        <h2>Customer and bill</h2>
        <div className="grid">
          <label>
            Customer name
            <input
              value={bill.name}
              onChange={(e) => set("name", e.target.value)}
              autoComplete="off"
            />
          </label>
          <label>
            Phone
            <input
              type="tel"
              inputMode="tel"
              value={bill.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </label>
          <label>
            Address
            <input
              value={bill.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </label>
          <label>
            Bill no.
            <input
              value={bill.no}
              onChange={(e) => set("no", e.target.value)}
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={bill.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="card noprint">
        <h2>Items</h2>
        {bill.items.map((i) => (
          <div className="item" key={i.id}>
            <input
              className="name"
              placeholder="Service, e.g. PAN card application"
              aria-label="Service name"
              value={i.name}
              onChange={(e) => setItem(i.id, "name", e.target.value)}
            />
            <input
              className="note"
              placeholder="Short note (optional)"
              aria-label="Note"
              value={i.note}
              onChange={(e) => setItem(i.id, "note", e.target.value)}
            />
            <input
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="Qty"
              aria-label="Quantity"
              value={i.qty}
              onChange={(e) => setItem(i.id, "qty", e.target.value)}
            />
            <input
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="Rate ₹"
              aria-label="Rate in rupees"
              value={i.rate}
              onChange={(e) => setItem(i.id, "rate", e.target.value)}
            />
            <label className="chk">
              <input
                type="checkbox"
                checked={i.fee}
                onChange={(e) => setItem(i.id, "fee", e.target.checked)}
              />
              Govt fee
            </label>
            <button
              type="button"
              className="x"
              aria-label="Remove item"
              onClick={() => delRow(i.id)}
            >
              ×
            </button>
          </div>
        ))}
        <p className="hint">
          A5 fits up to {MAX} items. Tick “Govt fee” for fees paid on the
          customer’s behalf; they are totalled separately.
        </p>
        <div className="chips">
          {PRESETS.map((p) => (
            <button
              type="button"
              key={p}
              disabled={bill.items.length >= MAX}
              onClick={() => addRow(p)}
            >
              + {p}
            </button>
          ))}
          <button
            type="button"
            disabled={bill.items.length >= MAX}
            onClick={() => addRow()}
          >
            + Blank row
          </button>
        </div>

        <h2>Payment method</h2>
        <div className="chips" role="radiogroup" aria-label="Payment method">
          {METHODS.map((m) => (
            <button
              type="button"
              key={m}
              role="radio"
              aria-checked={bill.method === m}
              className={bill.method === m ? "on" : ""}
              onClick={() => set("method", m)}
            >
              {m}
            </button>
          ))}
        </div>
        <button type="button" className="link" onClick={reset}>
          Start a new blank bill
        </button>
      </section>

      <div ref={wrap} className="preview">
        <div className="fit" style={{ width: W * s, height: H * s }}>
          <Bill ref={sheet} d={data} style={{ transform: `scale(${s})` }} />
        </div>
      </div>

      <div className="actions noprint">
        <button
          className="btn save"
          onClick={run("save", save)}
          disabled={!!busy}
        >
          <Icon d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />
          {busy === "save" ? "Saving…" : "Save PDF"}
        </button>
        <button
          className="btn"
          onClick={() => window.print()}
          disabled={!!busy}
        >
          <Icon d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M7 14h10v6H7z" />
          Print
        </button>
        <button
          className="btn share"
          onClick={run("share", share)}
          disabled={!!busy}
        >
          <Icon d="M12 15V4m0 0L8 8m4-4l4 4M5 13v6h14v-6" />
          {busy === "share" ? "Preparing…" : "Share"}
        </button>
      </div>
      <p className="msg noprint" aria-live="polite">
        {msg}
      </p>
    </main>
  );
}
