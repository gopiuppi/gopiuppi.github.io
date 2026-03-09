import { useState, useRef } from "react";

// ── PIN STORAGE (in-memory, persists for session) ─────────────────────────────
let STORED_PIN = "1234"; // default PIN

// ── LOGIN SCREEN ──────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [showHint, setShowHint] = useState(false);

  function handleKey(k) {
    if (k === "⌫") { setPin(p => p.slice(0, -1)); setError(""); return; }
    if (pin.length >= 4) return;
    const np = pin + k;
    setPin(np);
    if (np.length === 4) {
      setTimeout(() => {
        if (np === STORED_PIN) { onLogin(); }
        else { setError("❌ Incorrect PIN. Try again."); setPin(""); }
      }, 120);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#1c1c3a 0%,#2d2d5a 60%,#1c1c3a 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        background: "#fff", borderRadius: 20, padding: "40px 44px",
        width: 360, boxShadow: "0 16px 60px #0006", textAlign: "center",
      }}>
        <div style={{ fontSize: 40, marginBottom: 6 }}>⚙</div>
        <div style={{ fontSize: 21, fontWeight: 900, color: "#1c1c3a", letterSpacing: 1 }}>SEW Billing</div>
        <div style={{ fontSize: 11, color: "#aaa", marginBottom: 24 }}>Standard Engineering Works · Mysore</div>

        <div style={{ fontSize: 13, color: "#555", fontWeight: 700, marginBottom: 16 }}>🔐 Enter PIN to Login</div>

        {/* PIN dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 22 }}>
          {[0,1,2,3].map(i => (
            <div key={i} style={{
              width: 16, height: 16, borderRadius: "50%",
              background: pin.length > i ? "#1c1c3a" : "#e2e8f0",
              border: "2px solid " + (pin.length > i ? "#1c1c3a" : "#cbd5e1"),
              transition: "all 0.15s",
            }} />
          ))}
        </div>

        {/* Numpad */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
          {[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((k, i) => (
            <button key={i} onClick={() => k !== "" && handleKey(String(k))} style={{
              padding: "15px 0", fontSize: k === "⌫" ? 20 : 22, fontWeight: 700,
              borderRadius: 10, border: "1.5px solid #e2e8f0",
              background: k === "" ? "transparent" : "#f8fafc",
              color: "#1c1c3a", cursor: k === "" ? "default" : "pointer",
              boxShadow: k !== "" ? "0 2px 4px #0001" : "none",
              transition: "background 0.1s",
            }}>{k}</button>
          ))}
        </div>

        {error && <div style={{ color: "#dc2626", fontSize: 13, marginBottom: 8, fontWeight: 600 }}>{error}</div>}

        <button onClick={() => setShowHint(h => !h)} style={{
          background: "none", border: "none", color: "#3b82f6",
          fontSize: 12, cursor: "pointer", textDecoration: "underline",
        }}>
          {showHint ? "Hide hint" : "💡 Forgot PIN?"}
        </button>
        {showHint && (
          <div style={{ marginTop: 10, background: "#eff6ff", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#2563eb" }}>
            Default PIN is <strong>1234</strong>. After login, go to <strong>Settings</strong> to change it.
          </div>
        )}
      </div>
    </div>
  );
}

// ── RESET PIN MODAL ───────────────────────────────────────────────────────────
function ResetPinModal({ onClose }) {
  const [step, setStep] = useState("current"); // current | new | confirm
  const [current, setCurrent] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const active = step === "current" ? current : step === "new" ? newPin : confirm;

  function handleKey(k) {
    setError("");
    const setter = step === "current" ? setCurrent : step === "new" ? setNewPin : setConfirm;
    const val = step === "current" ? current : step === "new" ? newPin : confirm;
    if (k === "⌫") { setter(val.slice(0, -1)); return; }
    if (val.length >= 4) return;
    const np = val + k;
    setter(np);
    if (np.length === 4) {
      setTimeout(() => {
        if (step === "current") {
          if (np === STORED_PIN) { setStep("new"); }
          else { setError("❌ Current PIN is incorrect."); setCurrent(""); }
        } else if (step === "new") {
          setStep("confirm");
        } else {
          if (np === newPin) {
            STORED_PIN = newPin;
            setSuccess(true);
          } else {
            setError("❌ PINs do not match. Try again.");
            setNewPin(""); setConfirm(""); setStep("new");
          }
        }
      }, 120);
    }
  }

  const titles = { current: "Enter Current PIN", new: "Enter New PIN", confirm: "Confirm New PIN" };
  const icons = { current: "🔑", new: "🔒", confirm: "✅" };
  const pinVal = step === "current" ? current : step === "new" ? newPin : confirm;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000a", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        background: "#fff", borderRadius: 18, padding: "36px 40px",
        width: 340, boxShadow: "0 16px 60px #0006", textAlign: "center",
      }}>
        {success ? (
          <>
            <div style={{ fontSize: 44, marginBottom: 10 }}>🎉</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#16a34a", marginBottom: 8 }}>PIN Changed!</div>
            <div style={{ fontSize: 13, color: "#888", marginBottom: 22 }}>Your new PIN has been saved successfully.</div>
            <button onClick={onClose} style={{ ...BS("#1c1c3a"), width: "100%" }}>Close</button>
          </>
        ) : (
          <>
            <div style={{ fontSize: 36, marginBottom: 6 }}>{icons[step]}</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#1c1c3a", marginBottom: 4 }}>Change PIN</div>
            <div style={{ fontSize: 13, color: "#888", marginBottom: 18 }}>{titles[step]}</div>

            {/* Step indicator */}
            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 18 }}>
              {["current","new","confirm"].map(s => (
                <div key={s} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: step === s ? "#1c1c3a" : s === "confirm" && step === "new" ? "#e2e8f0" : s === "current" && (step === "new" || step === "confirm") ? "#16a34a" : s === "new" && step === "confirm" ? "#16a34a" : "#e2e8f0",
                  transition: "all 0.2s",
                }} />
              ))}
            </div>

            {/* PIN dots */}
            <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 20 }}>
              {[0,1,2,3].map(i => (
                <div key={i} style={{
                  width: 15, height: 15, borderRadius: "50%",
                  background: pinVal.length > i ? "#1c1c3a" : "#e2e8f0",
                  border: "2px solid " + (pinVal.length > i ? "#1c1c3a" : "#cbd5e1"),
                  transition: "all 0.15s",
                }} />
              ))}
            </div>

            {/* Numpad */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 12 }}>
              {[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((k, i) => (
                <button key={i} onClick={() => k !== "" && handleKey(String(k))} style={{
                  padding: "13px 0", fontSize: k === "⌫" ? 18 : 20, fontWeight: 700,
                  borderRadius: 9, border: "1.5px solid #e2e8f0",
                  background: k === "" ? "transparent" : "#f8fafc",
                  color: "#1c1c3a", cursor: k === "" ? "default" : "pointer",
                  transition: "background 0.1s",
                }}>{k}</button>
              ))}
            </div>

            {error && <div style={{ color: "#dc2626", fontSize: 12, marginBottom: 8, fontWeight: 600 }}>{error}</div>}

            <button onClick={onClose} style={{
              background: "none", border: "none", color: "#888",
              fontSize: 12, cursor: "pointer", textDecoration: "underline", marginTop: 4,
            }}>Cancel</button>
          </>
        )}
      </div>
    </div>
  );
}

// ── CONSTANTS ─────────────────────────────────────────────────────────────────
const COMPANY = {
  name: "STANDARD ENGINEERING WORKS",
  tagline: "Specialists in: SHEETMETAL, AUTOMOBILES, GRILLS & AGRICULTURAL EQUIPMENTS AND SOLAR SOLUTIONS.",
  address: '# 6/2, C.V. Road Cross, "A" Layout, Bannimantap, MYSORE - 570 015',
  email: "standardengineeringworksmysore@gmail.com",
  mobile: "9901901600",
  gstin: "29AKIPA4248E2ZB",
  bank: {
    name: "Standard Engineering Works",
    bankName: "Bank of Baroda",
    acc: "05220200000022",
    ifsc: "BARB0MYSORE",
    bankAddr: "Pb No.40, 765, Gandhi Square, Mysore 570001 - Karnataka",
  },
  notes: [
    "1. Goods once sold cannot be take back or Exchanged.",
    "2. Any Warranty or Guarantee Products will be addressed by concerned manufacturers only.",
    "3. Subject to Mysore Jurisdiction Only.",
    "7. Payment 50% in Advance and Balance against Delivery.",
  ],
};

const ITEM_ROWS = 24;
const EMPTY_ITEMS = () => Array.from({ length: ITEM_ROWS }, () => ({ desc: "", qty: "", rate: "" }));
const initialCustomers = [
  { id: 1, name: "Rahul Sharma", address: "12 MG Road, Bengaluru", gst: "29XXXXX1234X1Z5", mobile: "9876543210" },
  { id: 2, name: "Priya Patel", address: "34 Civil Lines, Mumbai", gst: "", mobile: "9845001122" },
];

function fmt(n) {
  if (!n && n !== 0) return "";
  return Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function calcAmt(qty, rate) {
  const q = parseFloat(qty), r = parseFloat(rate);
  return isNaN(q) || isNaN(r) ? 0 : q * r;
}
function grossTotal(items) { return items.reduce((s, it) => s + calcAmt(it.qty, it.rate), 0); }

const SIG_IMG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAAAyCAYAAACqNX6+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAADsklEQVR4nO2bTU8TQRTG/7tNKRQCEqiI8RExaiKJxoSoMfEjNMZofDExBhNJTIxRY2LUxK8oHsQYiUoxUSAoiIiiqAiIIlAUkIJQKJTSnXEPC7YL7c7s7szuzpbnl0wy2Z0788yZe+aeOWcJEmLbNorFIlzXhWVZsG0brusiy7KM9pN7F6DRaMQ9TiKRSCQSiUQikUgkEv+pfQS6LoJGKDIAAAAASUVORK5CYII=";

// ── INVOICE PRINT ─────────────────────────────────────────────────────────────
function InvoicePrint({ inv }) {
  const gross = grossTotal(inv.items);
  const gstOn = inv.gstEnabled !== false;
  const cgstRate = inv.cgstRate ?? 9, sgstRate = inv.sgstRate ?? 9;
  const cgst = gstOn ? gross * (cgstRate / 100) : 0;
  const sgst = gstOn ? gross * (sgstRate / 100) : 0;
  const total = gross + cgst + sgst;
  const bdr = "1px solid #000";
  const W = { sl: "10mm", part: "84mm", qty: "18mm", rate: "28mm", amt: "28mm" };
  const cellH = { height: "6.5mm", padding: "0 3px", fontSize: 11 };
  const hdrCell = (extra = {}) => ({ border: bdr, padding: "3px 5px", fontWeight: "bold", fontSize: 11, ...extra });
  const dataCell = (extra = {}) => ({ border: bdr, ...cellH, ...extra });

  return (
    <div id="invoice-a4" style={{
      fontFamily: "Arial, sans-serif", fontSize: 11, color: "#000", background: "#fff",
      width: "210mm", minHeight: "297mm", margin: "0 auto",
      padding: "5mm 8mm 4mm 8mm", boxSizing: "border-box",
    }}>
      <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
        <colgroup>
          <col style={{ width: W.sl }} /><col style={{ width: W.part }} />
          <col style={{ width: W.qty }} /><col style={{ width: W.rate }} /><col style={{ width: W.amt }} />
        </colgroup>
        <tbody>
          <tr><td colSpan={5} style={{ border: bdr, padding: "5px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 17, fontWeight: 900 }}>{COMPANY.name}</div>
            <div style={{ fontSize: 9 }}>{COMPANY.tagline}</div>
            <div style={{ fontSize: 9 }}>{COMPANY.address}</div>
            <div style={{ fontSize: 9 }}>Email: {COMPANY.email} | Mobile: {COMPANY.mobile}</div>
          </td></tr>
          <tr>
            <td colSpan={2} style={{ border: bdr, padding: "3px 7px", fontWeight: "bold", fontSize: 15 }}>To, Invoice</td>
            <td colSpan={3} style={{ border: bdr, padding: "3px 7px", textAlign: "center" }}>GSTIN: {COMPANY.gstin}</td>
          </tr>
          <tr>
            <td style={hdrCell()}>Name:</td><td style={dataCell({ padding: "3px 5px" })}>{inv.customerName}</td>
            <td colSpan={2} style={hdrCell({ textAlign: "center" })}>Invoice No.</td>
            <td style={hdrCell({ fontSize: 13, textAlign: "center" })}>{inv.invoiceNo}</td>
          </tr>
          <tr>
            <td style={hdrCell()}>Address:</td><td style={dataCell({ padding: "3px 5px" })}>{inv.customerAddress}</td>
            <td colSpan={2} style={hdrCell({ textAlign: "center" })}>Date:</td>
            <td style={hdrCell({ textAlign: "center" })}>{inv.date}</td>
          </tr>
          <tr>
            <td style={hdrCell()}>GST No:</td><td style={dataCell({ padding: "3px 5px" })}>{inv.customerGST}</td>
            <td colSpan={3} style={{ border: bdr }}></td>
          </tr>
          <tr>
            <td style={hdrCell()}>Mobile:</td><td style={dataCell({ padding: "3px 5px" })}>{inv.customerMobile}</td>
            <td colSpan={3} style={{ border: bdr }}></td>
          </tr>
          <tr style={{ background: "#e0e0e0" }}>
            {["Sl.No.","Particulars","Qty.","Rate","Amount Rs."].map(h => (
              <td key={h} style={{ border: bdr, padding: "4px 3px", fontWeight: "bold", textAlign: "center" }}>{h}</td>
            ))}
          </tr>
          {inv.items.map((it, i) => {
            const amt = calcAmt(it.qty, it.rate);
            return (
              <tr key={i} style={{ height: "6mm" }}>
                <td style={{ border: bdr, padding: "0 3px", textAlign: "center", fontSize: 10 }}>{it.desc ? i+1 : ""}</td>
                <td style={{ border: bdr, padding: "0 5px", fontSize: 10 }}>{it.desc}</td>
                <td style={{ border: bdr, padding: "0 3px", textAlign: "center", fontSize: 10 }}>{it.qty}</td>
                <td style={{ border: bdr, padding: "0 4px", textAlign: "right", fontSize: 10 }}>{it.rate ? fmt(parseFloat(it.rate)) : ""}</td>
                <td style={{ border: bdr, padding: "0 5px", textAlign: "right", fontSize: 10 }}>{amt ? fmt(amt) : ""}</td>
              </tr>
            );
          })}
          <tr>
            <td colSpan={2} style={{ border: bdr, padding: "3px 6px", fontWeight: "bold", fontSize: 10 }}>Amt. in Words:</td>
            <td colSpan={2} style={{ border: bdr, padding: "3px 5px", textAlign: "center", fontWeight: "bold" }}>Gross Total</td>
            <td style={{ border: bdr, padding: "3px 5px", textAlign: "right", fontWeight: "bold" }}>₹ {fmt(gross)}</td>
          </tr>
          {gstOn && <>
            <tr>
              <td colSpan={2} rowSpan={2} style={{ border: bdr }}></td>
              <td colSpan={2} style={{ border: bdr, padding: "3px 5px", textAlign: "center" }}>CGST @ {cgstRate}%</td>
              <td style={{ border: bdr, padding: "3px 5px", textAlign: "right" }}>₹ {fmt(cgst)}</td>
            </tr>
            <tr>
              <td colSpan={2} style={{ border: bdr, padding: "3px 5px", textAlign: "center" }}>SGST @ {sgstRate}%</td>
              <td style={{ border: bdr, padding: "3px 5px", textAlign: "right" }}>₹ {fmt(sgst)}</td>
            </tr>
          </>}
          <tr>
            <td colSpan={2} style={{ border: bdr, padding: "4px 7px" }}><strong>For, Standard Engineering Works,</strong></td>
            <td colSpan={2} style={{ border: bdr, padding: "4px 5px", fontWeight: "bold", fontSize: 13, textAlign: "center" }}>TOTAL</td>
            <td style={{ border: bdr, padding: "4px 5px", textAlign: "right", fontWeight: "bold", fontSize: 13 }}>₹ {fmt(total)}</td>
          </tr>
        </tbody>
      </table>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: -1 }}>
        <colgroup><col style={{ width: "58%" }} /><col style={{ width: "42%" }} /></colgroup>
        <tbody>
          {COMPANY.notes.map((note, i) => (
            <tr key={i}>
              <td style={{ border: bdr, padding: "2px 6px", fontSize: 9 }}>{note}</td>
              {i === 0 && <td rowSpan={COMPANY.notes.length} style={{ border: bdr, padding: "5px 8px", textAlign: "center", verticalAlign: "top" }}>
                <div style={{ fontWeight: "bold" }}>Authorized Signatory</div>
              </td>}
            </tr>
          ))}
          <tr>
            <td style={{ border: bdr, padding: 0, verticalAlign: "top" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  <tr><td style={{ padding: "2px 6px", fontWeight: "bold", fontSize: 10, borderBottom: bdr }}>BANK ACCOUNT DETAILS</td></tr>
                  <tr><td style={{ padding: "1px 6px", fontSize: 9, borderBottom: bdr }}>{COMPANY.bank.name}</td></tr>
                  <tr><td style={{ padding: "1px 6px", fontSize: 9, borderBottom: bdr }}>Bank: {COMPANY.bank.bankName}</td></tr>
                  <tr><td style={{ padding: "1px 6px", fontSize: 9, borderBottom: bdr }}>A/C: {COMPANY.bank.acc}</td></tr>
                  <tr><td style={{ padding: "1px 6px", fontSize: 9, borderBottom: bdr }}>IFSC: {COMPANY.bank.ifsc}</td></tr>
                  <tr><td style={{ padding: "1px 6px", fontSize: 9 }}>{COMPANY.bank.bankAddr}</td></tr>
                </tbody>
              </table>
            </td>
            <td style={{ border: bdr, padding: "5px 10px", textAlign: "center", verticalAlign: "top" }}>
              <div style={{ fontWeight: "bold", marginBottom: 6 }}>Customer's Signature</div>
              <div style={{ border: "1.5px solid #555", height: 52, borderRadius: 3, background: "#f9f9f9", margin: "0 8px" }}></div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ── SIDEBAR ───────────────────────────────────────────────────────────────────
function Sidebar({ active, setActive, onLogout, onResetPin }) {
  const nav = [
    { id: "invoices", icon: "🧾", label: "All Invoices" },
    { id: "new", icon: "➕", label: "New Invoice" },
    { id: "customers", icon: "👥", label: "Customers" },
  ];
  return (
    <div style={{ width: 210, background: "#1c1c3a", color: "#ddd", display: "flex", flexDirection: "column", minHeight: "100vh", fontFamily: "Arial, sans-serif", flexShrink: 0 }}>
      <div style={{ padding: "20px 16px 14px", borderBottom: "1px solid #2d2d55" }}>
        <div style={{ fontSize: 15, fontWeight: 900, color: "#f0c040" }}>⚙ SEW Billing</div>
        <div style={{ fontSize: 10, color: "#666", marginTop: 2 }}>Standard Engineering Works</div>
      </div>
      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {nav.map(n => (
          <button key={n.id} onClick={() => setActive(n.id)} style={{
            display: "flex", alignItems: "center", gap: 9, width: "100%",
            padding: "9px 12px", borderRadius: 7, border: "none", cursor: "pointer",
            background: active === n.id ? "#2d2d5a" : "transparent",
            color: active === n.id ? "#f0c040" : "#999",
            fontWeight: active === n.id ? 700 : 400,
            fontSize: 13, marginBottom: 2, textAlign: "left",
          }}><span>{n.icon}</span>{n.label}</button>
        ))}
      </nav>
      {/* Bottom actions */}
      <div style={{ padding: "12px 8px", borderTop: "1px solid #2d2d55" }}>
        <button onClick={onResetPin} style={{
          display: "flex", alignItems: "center", gap: 8, width: "100%",
          padding: "9px 12px", borderRadius: 7, border: "none", cursor: "pointer",
          background: "transparent", color: "#f0c040", fontSize: 13, marginBottom: 4, textAlign: "left",
        }}>🔑 Change PIN</button>
        <button onClick={onLogout} style={{
          display: "flex", alignItems: "center", gap: 8, width: "100%",
          padding: "9px 12px", borderRadius: 7, border: "none", cursor: "pointer",
          background: "transparent", color: "#f87171", fontSize: 13, textAlign: "left",
        }}>🚪 Logout</button>
      </div>
    </div>
  );
}

// ── INVOICE LIST ──────────────────────────────────────────────────────────────
function InvoiceList({ invoices, setInvoices, onView, onNew }) {
  const billed = invoices.reduce((s, inv) => {
    const g = grossTotal(inv.items);
    const tax = inv.gstEnabled !== false ? g * ((inv.cgstRate ?? 9) + (inv.sgstRate ?? 9)) / 100 : 0;
    return s + g + tax;
  }, 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1c1c3a", margin: 0 }}>All Invoices</h2>
        <button onClick={onNew} style={BS("#1c1c3a")}>+ New Invoice</button>
      </div>
      <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
        {[{ label: "Total Invoices", val: invoices.length, col: "#3b82f6" },
          { label: "Total Billed", val: "₹" + fmt(billed), col: "#f0c040" }].map(c => (
          <div key={c.label} style={{ background: "#fff", borderRadius: 10, padding: "13px 18px", boxShadow: "0 2px 8px #0001", borderLeft: `4px solid ${c.col}` }}>
            <div style={{ fontSize: 21, fontWeight: 900, color: "#1c1c3a" }}>{c.val}</div>
            <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{c.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", borderRadius: 11, padding: 18, boxShadow: "0 2px 8px #0001" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
              {["Invoice No.", "Customer", "Date", "Total", "Actions"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "7px 10px", color: "#888", fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {invoices.slice().reverse().map(inv => {
              const g = grossTotal(inv.items);
              const tax = inv.gstEnabled !== false ? g * ((inv.cgstRate ?? 9) + (inv.sgstRate ?? 9)) / 100 : 0;
              const tot = g + tax;
              return (
                <tr key={inv.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                  <td style={{ padding: "9px 10px", fontWeight: 800, color: "#1c1c3a" }}>{inv.invoiceNo}</td>
                  <td style={{ padding: "9px 10px", fontWeight: 600 }}>{inv.customerName}</td>
                  <td style={{ padding: "9px 10px", color: "#888" }}>{inv.date}</td>
                  <td style={{ padding: "9px 10px", fontWeight: 700 }}>₹{fmt(tot)}</td>
                  <td style={{ padding: "9px 10px" }}>
                    <button onClick={() => onView(inv)} style={{ ...SB, background: "#eff6ff", color: "#2563eb" }}>🖨 Print</button>
                    <button onClick={() => setInvoices(invoices.filter(i => i.id !== inv.id))} style={{ ...SB, background: "#fef2f2", color: "#dc2626", marginLeft: 6 }}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {invoices.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", padding: 28, color: "#bbb" }}>No invoices yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── NEW INVOICE ───────────────────────────────────────────────────────────────
function NewInvoice({ customers, invoices, setInvoices, onDone }) {
  const nextNo = String(5 + invoices.length + 1).padStart(4, "0");
  const today = (() => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`;
  })();
  const [gstEnabled, setGstEnabled] = useState(true);
  const [inv, setInv] = useState({
    invoiceNo: nextNo, date: today,
    customerId: "", customerName: "", customerAddress: "", customerGST: "", customerMobile: "",
    items: EMPTY_ITEMS(), cgstRate: 9, sgstRate: 9,
  });

  function pickCustomer(id) {
    const c = customers.find(c => String(c.id) === id);
    setInv(v => ({ ...v, customerId: id, customerName: c?.name||"", customerAddress: c?.address||"", customerGST: c?.gst||"", customerMobile: c?.mobile||"" }));
  }
  function setItem(i, field, val) {
    setInv(v => ({ ...v, items: v.items.map((it, idx) => idx === i ? { ...it, [field]: val } : it) }));
  }
  function save() {
    if (!inv.customerName.trim()) return alert("Please enter a customer name.");
    setInvoices(prev => [...prev, { ...inv, gstEnabled, id: Date.now() }]);
    onDone();
  }

  const gross = grossTotal(inv.items);
  const cgst = gstEnabled ? gross * (inv.cgstRate / 100) : 0;
  const sgst = gstEnabled ? gross * (inv.sgstRate / 100) : 0;
  const total = gross + cgst + sgst;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1c1c3a", margin: 0 }}>New Invoice</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={save} style={BS("#16a34a")}>💾 Save Invoice</button>
          <button onClick={onDone} style={BS("#888")}>Cancel</button>
        </div>
      </div>

      {/* GST toggle */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        {[{ label: "🧾 With GST", val: true }, { label: "📄 Without GST", val: false }].map(opt => (
          <button key={String(opt.val)} onClick={() => setGstEnabled(opt.val)} style={{
            padding: "9px 22px", borderRadius: 8,
            border: `2px solid ${gstEnabled === opt.val ? "#1c1c3a" : "#e2e8f0"}`,
            background: gstEnabled === opt.val ? "#1c1c3a" : "#fff",
            color: gstEnabled === opt.val ? "#f0c040" : "#888",
            fontWeight: 700, fontSize: 13, cursor: "pointer",
          }}>{opt.label}</button>
        ))}
      </div>

      <div style={{ background: "#fff", borderRadius: 11, padding: 20, marginBottom: 14, boxShadow: "0 2px 8px #0001" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <label style={LB}>Select Customer</label>
            <select value={inv.customerId} onChange={e => pickCustomer(e.target.value)} style={IP}>
              <option value="">-- Select --</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={LB}>Invoice No.</label>
            <input value={inv.invoiceNo} onChange={e => setInv(v => ({ ...v, invoiceNo: e.target.value }))} style={IP} />
          </div>
          <div>
            <label style={LB}>Date</label>
            <input value={inv.date} onChange={e => setInv(v => ({ ...v, date: e.target.value }))} style={IP} placeholder="DD/MM/YYYY" />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr", gap: 12 }}>
          <div><label style={LB}>Name *</label><input value={inv.customerName} onChange={e => setInv(v => ({ ...v, customerName: e.target.value }))} style={IP} /></div>
          <div><label style={LB}>Address</label><input value={inv.customerAddress} onChange={e => setInv(v => ({ ...v, customerAddress: e.target.value }))} style={IP} /></div>
          <div><label style={LB}>Customer GST No.</label><input value={inv.customerGST} onChange={e => setInv(v => ({ ...v, customerGST: e.target.value }))} style={IP} /></div>
          <div><label style={LB}>Mobile</label><input value={inv.customerMobile} onChange={e => setInv(v => ({ ...v, customerMobile: e.target.value }))} style={IP} /></div>
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 11, padding: 20, boxShadow: "0 2px 8px #0001" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#1c1c3a", color: "#fff" }}>
              <th style={{ padding: "8px", width: 40, textAlign: "center" }}>Sl.</th>
              <th style={{ padding: "8px 10px", textAlign: "left" }}>Particulars</th>
              <th style={{ padding: "8px", width: 72, textAlign: "center" }}>Qty.</th>
              <th style={{ padding: "8px", width: 100, textAlign: "center" }}>Rate</th>
              <th style={{ padding: "8px", width: 115, textAlign: "right" }}>Amount Rs.</th>
            </tr>
          </thead>
          <tbody>
            {inv.items.map((it, i) => {
              const amt = calcAmt(it.qty, it.rate);
              return (
                <tr key={i} style={{ borderBottom: "1px solid #f1f5f9", background: i%2===0 ? "#fff" : "#fafafa" }}>
                  <td style={{ padding: "3px 5px", textAlign: "center", color: "#bbb", fontSize: 12 }}>{i+1}</td>
                  <td style={{ padding: "3px 4px" }}>
                    <input value={it.desc} onChange={e => setItem(i,"desc",e.target.value)} style={{ width:"100%",border:"none",background:"transparent",fontSize:13,padding:"3px 6px",outline:"none",fontFamily:"Arial" }} placeholder="Description" />
                  </td>
                  <td style={{ padding: "3px 4px" }}>
                    <input type="number" value={it.qty} onChange={e => setItem(i,"qty",e.target.value)} style={{ width:"100%",border:"none",background:"transparent",fontSize:13,padding:"3px 4px",textAlign:"center",outline:"none",fontFamily:"Arial" }} placeholder="0" />
                  </td>
                  <td style={{ padding: "3px 4px" }}>
                    <input type="number" value={it.rate} onChange={e => setItem(i,"rate",e.target.value)} style={{ width:"100%",border:"none",background:"transparent",fontSize:13,padding:"3px 4px",textAlign:"right",outline:"none",fontFamily:"Arial" }} placeholder="0.00" />
                  </td>
                  <td style={{ padding: "3px 8px", textAlign: "right", fontWeight: 600, color: amt ? "#1c1c3a" : "#ddd" }}>
                    {amt ? "₹"+fmt(amt) : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14, minWidth: 300 }}>
            <tbody>
              <tr>
                <td style={{ padding: "5px 14px", color: "#888" }}>Gross Total</td>
                <td style={{ padding: "5px 14px", textAlign: "right" }}>₹{fmt(gross)}</td>
              </tr>
              {gstEnabled && <>
                <tr>
                  <td style={{ padding: "5px 14px", color: "#888", display: "flex", alignItems: "center", gap: 4 }}>
                    CGST @&nbsp;
                    <input type="number" min="0" max="100" value={inv.cgstRate}
                      onChange={e => setInv(v => ({ ...v, cgstRate: parseFloat(e.target.value)||0 }))}
                      style={{ width: 48, padding: "2px 5px", border: "1px solid #e2e8f0", borderRadius: 5, fontSize: 13, textAlign: "center" }} />
                    &nbsp;%
                  </td>
                  <td style={{ padding: "5px 14px", textAlign: "right" }}>₹{fmt(cgst)}</td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 14px", color: "#888", display: "flex", alignItems: "center", gap: 4 }}>
                    SGST @&nbsp;
                    <input type="number" min="0" max="100" value={inv.sgstRate}
                      onChange={e => setInv(v => ({ ...v, sgstRate: parseFloat(e.target.value)||0 }))}
                      style={{ width: 48, padding: "2px 5px", border: "1px solid #e2e8f0", borderRadius: 5, fontSize: 13, textAlign: "center" }} />
                    &nbsp;%
                  </td>
                  <td style={{ padding: "5px 14px", textAlign: "right" }}>₹{fmt(sgst)}</td>
                </tr>
              </>}
              <tr style={{ borderTop: "2px solid #1c1c3a" }}>
                <td style={{ padding: "8px 14px", fontWeight: 800, fontSize: 16 }}>TOTAL</td>
                <td style={{ padding: "8px 14px", textAlign: "right", fontWeight: 900, fontSize: 18, color: "#1c1c3a" }}>₹{fmt(total)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────
function Customers({ customers, setCustomers }) {
  const [form, setForm] = useState({ name: "", address: "", gst: "", mobile: "" });
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);

  function save() {
    if (!form.name.trim()) return;
    if (editing !== null) { setCustomers(customers.map(c => c.id === editing ? { ...c, ...form } : c)); setEditing(null); }
    else setCustomers([...customers, { ...form, id: Date.now() }]);
    setForm({ name: "", address: "", gst: "", mobile: "" }); setShow(false);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1c1c3a", margin: 0 }}>Customers</h2>
        <button onClick={() => { setShow(true); setEditing(null); setForm({ name:"",address:"",gst:"",mobile:"" }); }} style={BS("#1c1c3a")}>+ Add Customer</button>
      </div>
      {show && (
        <div style={{ background: "#fff", borderRadius: 11, padding: 18, marginBottom: 16, boxShadow: "0 2px 8px #0001" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr", gap: 12 }}>
            {[["Name *","name"],["Address","address"],["GST No.","gst"],["Mobile","mobile"]].map(([l,k]) => (
              <div key={k}><label style={LB}>{l}</label><input value={form[k]} onChange={e => setForm({...form,[k]:e.target.value})} style={IP} /></div>
            ))}
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button onClick={save} style={BS("#1c1c3a")}>Save</button>
            <button onClick={() => setShow(false)} style={BS("#888")}>Cancel</button>
          </div>
        </div>
      )}
      <div style={{ background: "#fff", borderRadius: 11, padding: 18, boxShadow: "0 2px 8px #0001" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ borderBottom: "2px solid #f1f5f9" }}>{["Name","Address","GST No.","Mobile",""].map(h => <th key={h} style={{ textAlign:"left",padding:"7px 10px",color:"#888",fontWeight:700 }}>{h}</th>)}</tr></thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                <td style={{ padding:"8px 10px",fontWeight:700 }}>{c.name}</td>
                <td style={{ padding:"8px 10px",color:"#888" }}>{c.address}</td>
                <td style={{ padding:"8px 10px",color:"#888" }}>{c.gst}</td>
                <td style={{ padding:"8px 10px",color:"#888" }}>{c.mobile}</td>
                <td style={{ padding:"8px 10px" }}>
                  <button onClick={() => { setForm(c); setEditing(c.id); setShow(true); }} style={{ ...SB,background:"#eff6ff",color:"#2563eb" }}>Edit</button>
                  <button onClick={() => setCustomers(customers.filter(x => x.id !== c.id))} style={{ ...SB,background:"#fef2f2",color:"#dc2626",marginLeft:6 }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── PRINT MODAL ───────────────────────────────────────────────────────────────
function PrintModal({ inv, onClose }) {
  const ref = useRef();
  const [saving, setSaving] = useState(false);

  const A4_STYLES = `@page{size:A4 portrait;margin:8mm 10mm}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;font-size:12px;background:#fff;color:#000}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000}#invoice-a4{width:210mm;min-height:297mm;padding:0;margin:0}`;

  function doPrint() {
    const w = window.open("","_blank");
    w.document.write(`<!DOCTYPE html><html><head><title>Invoice-${inv.invoiceNo}</title><style>${A4_STYLES}</style></head><body>${ref.current.innerHTML}</body></html>`);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 700);
  }

  async function autoSavePDF() {
    setSaving(true);
    try {
      await new Promise((resolve, reject) => {
        if (window.html2pdf) { resolve(); return; }
        const s = document.createElement("script");
        s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
        s.onload = resolve; s.onerror = reject;
        document.head.appendChild(s);
      });
      await window.html2pdf().set({
        margin: [8,10,8,10],
        filename: `Invoice-${inv.invoiceNo}-${inv.customerName.replace(/\s+/g,"_")}.pdf`,
        image: { type:"jpeg",quality:0.98 },
        html2canvas: { scale:2,useCORS:true },
        jsPDF: { unit:"mm",format:"a4",orientation:"portrait" },
      }).from(ref.current).save();
    } catch(e) { alert("PDF save failed. Use Print → Save as PDF."); }
    setSaving(false);
  }

  return (
    <div style={{ position:"fixed",inset:0,background:"#000b",zIndex:999,overflowY:"auto",padding:"20px 16px" }}>
      <div style={{ maxWidth:870,margin:"0 auto",background:"#e8eaf0",borderRadius:12,padding:20 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flexWrap:"wrap",gap:8 }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:"#1c1c3a" }}>🧾 Invoice — {inv.invoiceNo}</h3>
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={autoSavePDF} disabled={saving} style={{ ...BS("#16a34a"),opacity:saving?0.7:1 }}>{saving?"⏳ Saving...":"⬇ Save PDF"}</button>
            <button onClick={doPrint} style={BS("#1c1c3a")}>🖨 Print</button>
            <button onClick={onClose} style={BS("#888")}>✕ Close</button>
          </div>
        </div>
        <div style={{ background:"#fff",boxShadow:"0 4px 24px #0003",borderRadius:4,overflow:"hidden" }}>
          <div ref={ref}><InvoicePrint inv={inv} /></div>
        </div>
      </div>
    </div>
  );
}

// ── Shared Styles ─────────────────────────────────────────────────────────────
const IP = { width:"100%",padding:"7px 9px",borderRadius:6,border:"1px solid #e2e8f0",fontSize:13,color:"#1c1c3a",background:"#f8fafc",boxSizing:"border-box",fontFamily:"Arial" };
const LB = { fontSize:11,fontWeight:700,color:"#888",display:"block",marginBottom:3 };
const SB = { padding:"4px 10px",borderRadius:5,border:"none",cursor:"pointer",fontSize:12,fontWeight:600 };
const BS = (bg) => ({ padding:"8px 17px",background:bg,color:"#fff",border:"none",borderRadius:7,fontWeight:700,fontSize:13,cursor:"pointer" });

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [active, setActive] = useState("invoices");
  const [customers, setCustomers] = useState(initialCustomers);
  const [invoices, setInvoices] = useState([]);
  const [printInv, setPrintInv] = useState(null);
  const [showResetPin, setShowResetPin] = useState(false);

  if (!loggedIn) return <LoginScreen onLogin={() => setLoggedIn(true)} />;

  return (
    <>
      <style>{`* { box-sizing: border-box; margin: 0; } body { background: #f0f2f8; }`}</style>
      <div style={{ display:"flex",minHeight:"100vh",fontFamily:"Arial, sans-serif" }}>
        <Sidebar
          active={active} setActive={setActive}
          onLogout={() => { setLoggedIn(false); setActive("invoices"); }}
          onResetPin={() => setShowResetPin(true)}
        />
        <main style={{ flex:1,padding:"30px 34px",overflowY:"auto" }}>
          {active === "invoices" && <InvoiceList invoices={invoices} setInvoices={setInvoices} onView={i => setPrintInv(i)} onNew={() => setActive("new")} />}
          {active === "new" && <NewInvoice customers={customers} invoices={invoices} setInvoices={setInvoices} onDone={() => setActive("invoices")} />}
          {active === "customers" && <Customers customers={customers} setCustomers={setCustomers} />}
        </main>
      </div>
      {printInv && <PrintModal inv={printInv} onClose={() => setPrintInv(null)} />}
      {showResetPin && <ResetPinModal onClose={() => setShowResetPin(false)} />}
    </>
  );
}
