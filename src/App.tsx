import { useState, useMemo } from "react";

// ── Product definitions (exact from the real invoice) ──────────────────────
const PRODUCTS = [
  {
    id: "gents",
    name: "Gents Slippers",
    sinhala: "පිරිමි පාවහන්",
    sizes: [4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "ladies",
    name: "Ladies Slippers",
    sinhala: "ගැහැණු පාවහන්",
    sizes: [3, 4, 5, 6, 7],
  },
  {
    id: "childrens",
    name: "Childrens Slippers",
    sinhala: "ළමා පාවහන්",
    sizes: [16, 17, 18, 19, 20, 21, 22, 23],
  },
  {
    id: "dot",
    name: "Dot Slippers",
    sinhala: "ඩොට් පාවහන්",
    sizes: [4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "beachblack",
    name: "Beach Black Slippers",
    sinhala: "කළු පොල් ගහ පාවහන්",
    sizes: [4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "ladiessup",
    name: "Ladies Super Slippers",
    sinhala: "කාන්තා විශේෂ පාවහන්",
    sizes: [3, 4, 5, 6, 7],
  },
  {
    id: "gentssup",
    name: "Gents Super Slippers",
    sinhala: "පිරිමි විශේෂ පාවහන්",
    sizes: [4, 5, 6, 7, 8, 9, 10],
  },
];

const DEFAULT_PRICES = {
  gents: 550,
  ladies: 480,
  childrens: 320,
  dot: 520,
  beachblack: 600,
  ladiessup: 680,
  gentssup: 700,
};

const INITIAL_STOCK = {
  gents: { 4: 12, 5: 24, 6: 36, 7: 42, 8: 38, 9: 20, 10: 14 },
  ladies: { 3: 18, 4: 30, 5: 36, 6: 28, 7: 16 },
  childrens: { 16: 20, 17: 28, 18: 34, 19: 36, 20: 30, 21: 22, 22: 16, 23: 10 },
  dot: { 4: 10, 5: 18, 6: 24, 7: 30, 8: 26, 9: 14, 10: 8 },
  beachblack: { 4: 8, 5: 14, 6: 20, 7: 26, 8: 22, 9: 12, 10: 6 },
  ladiessup: { 3: 10, 4: 20, 5: 28, 6: 22, 7: 12 },
  gentssup: { 4: 6, 5: 12, 6: 20, 7: 24, 8: 18, 9: 10, 10: 4 },
};

// Seed invoices
const SEED_INVOICES = [
  {
    id: "s1",
    billNo: "3843",
    date: "2026-02-20",
    type: "bulk",
    customer: "Rainbow Stores",
    phone: "077 456 7890",
    lines: [
      {
        productId: "gents",
        sizes: { 4: 0, 5: 0, 6: 0, 7: 6, 8: 6, 9: 4, 10: 0 },
        rate: 480,
        pairs: 16,
        total: 7680,
      },
      {
        productId: "ladies",
        sizes: { 3: 0, 4: 6, 5: 6, 6: 0, 7: 0 },
        rate: 420,
        pairs: 12,
        total: 5040,
      },
      {
        productId: "childrens",
        sizes: { 16: 0, 17: 0, 18: 12, 19: 12, 20: 12, 21: 0, 22: 0, 23: 0 },
        rate: 270,
        pairs: 36,
        total: 9720,
      },
    ],
    amount: 22440,
    cashPaid: 22440,
    balance: 0,
  },
  {
    id: "s2",
    billNo: "3844",
    date: "2026-02-25",
    type: "retail",
    customer: "Walk-in",
    phone: "",
    lines: [
      {
        productId: "gents",
        sizes: { 4: 0, 5: 0, 6: 0, 7: 0, 8: 1, 9: 0, 10: 0 },
        rate: 550,
        pairs: 1,
        total: 550,
      },
      {
        productId: "ladiessup",
        sizes: { 3: 0, 4: 0, 5: 1, 6: 0, 7: 0 },
        rate: 680,
        pairs: 1,
        total: 680,
      },
    ],
    amount: 1230,
    cashPaid: 1500,
    balance: 270,
  },
];

const todayStr = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const Rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-LK")}`;

// ── SVG Icons ────────────────────────────────────────────────────────────────
const ICONS = {
  new: [
    "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z",
    "M14 2v6h6",
    "M12 18v-6",
    "M9 15h6",
  ],
  list: [
    "M8 6h13",
    "M8 12h13",
    "M8 18h13",
    "M3 6h.01",
    "M3 12h.01",
    "M3 18h.01",
  ],
  stock: [
    "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
    "M3.27 6.96L12 12.01l8.73-5.05",
    "M12 22.08V12",
  ],
  reports: ["M18 20V10", "M12 20V4", "M6 20v-6"],
  eye: [
    "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z",
    "M12 9a3 3 0 100 6 3 3 0 000-6z",
  ],
  trash: [
    "M3 6h18",
    "M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6",
    "M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2",
  ],
  x: ["M18 6L6 18", "M6 6l12 12"],
  save: [
    "M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z",
    "M17 21v-8H7v8",
    "M7 3v5h8",
  ],
  clear: [
    "M20 5H9l-7 7 7 7h11a2 2 0 002-2V7a2 2 0 00-2-2z",
    "M18 9l-6 6",
    "M12 9l6 6",
  ],
  warn: [
    "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z",
    "M12 9v4",
    "M12 17h.01",
  ],
  edit: [
    "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7",
    "M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  ],
};
const Ic = ({ k, s = 16, c = "currentColor" }) => (
  <svg
    width={s}
    height={s}
    viewBox="0 0 24 24"
    fill="none"
    stroke={c}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {(ICONS[k] || []).map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState("new");
  const [invoices, setInvoices] = useState(SEED_INVOICES);
  const [stock, setStock] = useState(INITIAL_STOCK);
  const [prices, setPrices] = useState(DEFAULT_PRICES);
  const [viewInv, setViewInv] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const saveInvoice = (inv) => {
    // deduct stock
    inv.lines.forEach((l) => {
      Object.entries(l.sizes).forEach(([sz, qty]) => {
        if (qty > 0)
          setStock((p) => ({
            ...p,
            [l.productId]: {
              ...p[l.productId],
              [sz]: Math.max(0, (p[l.productId][sz] || 0) - qty),
            },
          }));
      });
    });
    setInvoices((p) => [{ ...inv, id: "inv-" + Date.now() }, ...p]);
    notify("Invoice saved!");
  };

  const deleteInvoice = (id) => {
    const inv = invoices.find((i) => i.id === id);
    if (inv)
      inv.lines.forEach((l) => {
        Object.entries(l.sizes).forEach(([sz, qty]) => {
          if (qty > 0)
            setStock((p) => ({
              ...p,
              [l.productId]: {
                ...p[l.productId],
                [sz]: (p[l.productId][sz] || 0) + qty,
              },
            }));
        });
      });
    setInvoices((p) => p.filter((i) => i.id !== id));
    notify("Deleted & stock restored.", false);
  };

  const totalRev = invoices.reduce((a, i) => a + i.amount, 0);
  const bulkRev = invoices
    .filter((i) => i.type === "bulk")
    .reduce((a, i) => a + i.amount, 0);
  const retailRev = invoices
    .filter((i) => i.type === "retail")
    .reduce((a, i) => a + i.amount, 0);

  const NAV = [
    { id: "new", label: "New Invoice", icon: "new" },
    { id: "invoices", label: "All Invoices", icon: "list" },
    { id: "stock", label: "Inventory", icon: "stock" },
    { id: "reports", label: "Reports", icon: "reports" },
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#edeae4",
        fontFamily: "'Segoe UI',system-ui,sans-serif",
        color: "#1c1a16",
      }}
    >
      <style>{CSS}</style>

      {/* Sidebar */}
      <aside className="sb">
        <div className="brand">
          <div className="brand-icon">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
              <path
                d="M4 22 Q10 10 16 8 Q24 6 28 16 Q24 26 16 26 Q6 24 4 22Z"
                fill="#c8a040"
              />
              <circle cx="11" cy="17" r="2" fill="#1a2040" />
              <circle cx="16" cy="13" r="2" fill="#1a2040" />
              <circle cx="21" cy="16" r="2" fill="#1a2040" />
            </svg>
          </div>
          <div>
            <div className="brand-name">GAMAGE</div>
            <div className="brand-sub">Foot Wear</div>
          </div>
        </div>
        <div
          style={{
            fontSize: 11.5,
            color: "#9a8060",
            lineHeight: 1.8,
            padding: "0 6px 14px",
            borderBottom: "1px solid #d8ceba",
            marginBottom: 10,
          }}
        >
          <div>📍 Main St, Eheliyagoda</div>
          <div>📞 077 623 6241</div>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`nav-btn${tab === n.id ? " active" : ""}`}
              onClick={() => setTab(n.id)}
            >
              <Ic k={n.icon} s={15} />
              {n.label}
            </button>
          ))}
        </nav>
        <div
          style={{
            marginTop: "auto",
            padding: "14px 6px 0",
            borderTop: "1px solid #d8ceba",
            fontSize: 12,
            color: "#8a7050",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <span>Invoices</span>
            <strong style={{ color: "#1a2040" }}>{invoices.length}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Revenue</span>
            <strong style={{ color: "#1a2040" }}>{Rs(totalRev)}</strong>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <header className="topbar">
          <div>
            <div className="topbar-title">
              {NAV.find((n) => n.id === tab)?.label}
            </div>
            <div style={{ fontSize: 12, color: "#9a8060", marginTop: 2 }}>
              Gamage Foot Wear · Wholesale & Retail
            </div>
          </div>
        </header>
        <main
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "22px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {tab === "new" && (
            <NewInvoice
              stock={stock}
              prices={prices}
              onSave={saveInvoice}
              notify={notify}
            />
          )}
          {tab === "invoices" && (
            <InvoiceList
              invoices={invoices}
              onView={setViewInv}
              onDelete={deleteInvoice}
            />
          )}
          {tab === "stock" && (
            <StockPage
              stock={stock}
              setStock={setStock}
              prices={prices}
              setPrices={setPrices}
            />
          )}
          {tab === "reports" && (
            <ReportsPage
              invoices={invoices}
              stock={stock}
              totalRev={totalRev}
              bulkRev={bulkRev}
              retailRev={retailRev}
            />
          )}
        </main>
      </div>

      {viewInv && <ViewModal inv={viewInv} onClose={() => setViewInv(null)} />}

      {toast && (
        <div className={`toast ${toast.ok ? "t-ok" : "t-err"}`}>
          {toast.ok ? "✓" : "✗"}&nbsp;{toast.msg}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  NEW INVOICE
// ═══════════════════════════════════════════════════════════════════════════════
function NewInvoice({ stock, prices, onSave, notify }) {
  const emptyLines = () =>
    PRODUCTS.map((p) => ({
      productId: p.id,
      sizes: Object.fromEntries(p.sizes.map((s) => [s, 0])),
      rate: prices[p.id] || 0,
      pairs: 0,
      total: 0,
    }));

  const [billNo, setBillNo] = useState("");
  const [date, setDate] = useState(todayStr());
  const [saleType, setSaleType] = useState("retail");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [cashPaid, setCashPaid] = useState("");
  const [lines, setLines] = useState(emptyLines());

  const setQty = (li, sz, val) => {
    setLines((prev) =>
      prev.map((l, i) => {
        if (i !== li) return l;
        const sizes = { ...l.sizes, [sz]: Math.max(0, parseInt(val) || 0) };
        const pairs = Object.values(sizes).reduce((a, v) => a + v, 0);
        return { ...l, sizes, pairs, total: pairs * l.rate };
      })
    );
  };

  const setRate = (li, val) => {
    setLines((prev) =>
      prev.map((l, i) => {
        if (i !== li) return l;
        const rate = parseInt(val) || 0;
        return { ...l, rate, total: l.pairs * rate };
      })
    );
  };

  const amount = lines.reduce((a, l) => a + l.total, 0);
  const paid = parseFloat(cashPaid) || 0;
  const balance = paid - amount;
  const activeLines = lines.filter((l) => l.pairs > 0);

  const handleSave = () => {
    if (!billNo.trim()) return notify("Enter bill number", false);
    if (!customer.trim()) return notify("Enter customer name", false);
    if (activeLines.length === 0)
      return notify("Enter at least one quantity", false);

    for (const l of activeLines) {
      const p = PRODUCTS.find((x) => x.id === l.productId);
      for (const [sz, qty] of Object.entries(l.sizes)) {
        if (qty > 0) {
          const av = stock[l.productId]?.[sz] || 0;
          if (qty > av)
            return notify(
              `Not enough stock: ${p.name} size ${sz} (have ${av})`,
              false
            );
        }
      }
    }
    onSave({
      billNo: billNo.trim(),
      date,
      type: saleType,
      customer: customer.trim(),
      phone: phone.trim(),
      lines: activeLines,
      amount,
      cashPaid: paid,
      balance,
    });
    setBillNo("");
    setCustomer("");
    setPhone("");
    setCashPaid("");
    setLines(emptyLines());
  };

  const handleClear = () => {
    setCustomer("");
    setPhone("");
    setBillNo("");
    setCashPaid("");
    setLines(emptyLines());
  };

  return (
    <>
      {/* ── Paper ── */}
      <div className="paper">
        {/* Company Header */}
        <div className="paper-head">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="54" height="48" viewBox="0 0 64 56" fill="none">
              <ellipse
                cx="32"
                cy="46"
                rx="24"
                ry="8"
                fill="#c8a040"
                opacity=".18"
              />
              <path
                d="M6 40 Q14 18 32 14 Q50 10 56 26 Q52 46 32 48 Q10 44 6 40Z"
                fill="#c8a040"
                opacity=".55"
              />
              <circle cx="20" cy="30" r="3" fill="#1a2040" />
              <circle cx="29" cy="24" r="3" fill="#1a2040" />
              <circle cx="38" cy="22" r="3" fill="#1a2040" />
              <circle cx="47" cy="27" r="3" fill="#1a2040" />
            </svg>
            <div>
              <div
                style={{
                  fontFamily: "serif",
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#1a2040",
                  letterSpacing: ".01em",
                }}
              >
                ගමගේ පාවහන්
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "#3a2a10",
                  fontStyle: "italic",
                  fontWeight: 600,
                }}
              >
                Gamage Foot Wear Wholesale and Retail Merchants
              </div>
              <div style={{ fontSize: 11.5, color: "#6a5030" }}>
                Tel: 077 623 6241 &nbsp;·&nbsp; Main Street Eheliyagoda (in
                front of NDB Bank)
              </div>
            </div>
          </div>
          {/* Bill No manual */}
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#9a8060", marginBottom: 3 }}>
              Bill No.
            </div>
            <input
              className="bill-no-inp"
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              placeholder="e.g. 3845"
            />
          </div>
        </div>

        {/* Meta row */}
        <div className="meta-bar">
          <div className="meta-field">
            <span className="meta-label">Customer Name:</span>
            <input
              className="meta-inp"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Name…"
            />
          </div>
          <div className="meta-field">
            <span className="meta-label">Phone No:</span>
            <input
              className="meta-inp"
              style={{ width: 130 }}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="077…"
            />
          </div>
          <div className="meta-field">
            <span className="meta-label">Date:</span>
            <input
              type="date"
              className="meta-inp"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="meta-field">
            <span className="meta-label">Type:</span>
            <select
              className="meta-inp"
              value={saleType}
              onChange={(e) => setSaleType(e.target.value)}
            >
              <option value="retail">Retail</option>
              <option value="bulk">Wholesale</option>
            </select>
          </div>
        </div>

        {/* ── THE BILL TABLE ── */}
        <div style={{ overflowX: "auto", marginTop: 4 }}>
          <table className="bill-tbl">
            <colgroup>
              <col style={{ width: 160 }} />
              {/* size cols dynamically rendered per row */}
              <col style={{ width: 50 }} />
              {/* total */}
              <col style={{ width: 90 }} />
              {/* rate */}
              <col style={{ width: 120 }} />
              {/* total amt */}
            </colgroup>
            <thead>
              <tr>
                <th className="th-item" rowSpan={2}>
                  Item <br />
                  <span
                    style={{
                      fontWeight: 400,
                      fontStyle: "italic",
                      fontSize: 10,
                    }}
                  >
                    (වර්ගය)
                  </span>
                </th>
                <th className="th-pairs" colSpan={50}>
                  Number of Pairs &nbsp;
                  <span
                    style={{
                      fontWeight: 400,
                      fontStyle: "italic",
                      fontSize: 10,
                    }}
                  >
                    (යොදු ප්‍රමාණය)
                  </span>
                </th>
                {/* These headers sit in the 2nd header row but we do rowspan trick below */}
              </tr>
              {/* Size header row - blank for item col, then per-product sizes don't fit here
                  We render sizes inline per row instead (like real bill) */}
            </thead>
            <tbody>
              {lines.map((line, li) => {
                const prod = PRODUCTS[li];
                const avail = stock[prod.id] || {};
                const hasQty = line.pairs > 0;
                return (
                  <tr
                    key={prod.id}
                    className={`brow${hasQty ? " brow-active" : ""}`}
                  >
                    {/* Item */}
                    <td className="td-item">
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 13.5,
                          color: "#1a2040",
                        }}
                      >
                        {prod.name}
                      </div>
                      <div
                        style={{
                          fontSize: 10.5,
                          color: "#8a7050",
                          fontStyle: "italic",
                        }}
                      >
                        {prod.sinhala}
                      </div>
                    </td>

                    {/* Size cells */}
                    {prod.sizes.map((sz) => {
                      const av = avail[sz] || 0;
                      const qty = line.sizes[sz] || 0;
                      const over = qty > av;
                      return (
                        <td key={sz} className="td-sz">
                          <div className="sz-head">{sz}</div>
                          <input
                            type="number"
                            min="0"
                            value={qty === 0 ? "" : qty}
                            placeholder="—"
                            onChange={(e) => setQty(li, sz, e.target.value)}
                            className={`sz-inp${over ? " sz-over" : ""}`}
                          />
                          <div
                            className="sz-avail"
                            style={{
                              color:
                                av === 0
                                  ? "#e03030"
                                  : av < 5
                                  ? "#d08020"
                                  : "#aaa",
                            }}
                          >
                            {av}
                          </div>
                        </td>
                      );
                    })}

                    {/* Pad empty cols so table aligns (childrens has 8 sizes, others have 5–7) */}
                    {Array.from({ length: 8 - prod.sizes.length }).map(
                      (_, i) => (
                        <td key={"pad" + i} className="td-sz-empty" />
                      )
                    )}

                    {/* Total pairs */}
                    <td className="td-total">
                      <div
                        style={{
                          fontSize: 10,
                          color: "#8a7060",
                          marginBottom: 3,
                        }}
                      >
                        Total
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: hasQty ? "#1a2040" : "#ccc",
                          lineHeight: 1,
                        }}
                      >
                        {hasQty ? line.pairs : "—"}
                      </div>
                    </td>

                    {/* Rate per pair */}
                    <td className="td-rate">
                      <div
                        style={{
                          fontSize: 10,
                          color: "#8a7060",
                          marginBottom: 3,
                        }}
                      >
                        Rate for 1 Pair
                        <br />
                        <span style={{ fontStyle: "italic", fontSize: 9 }}>
                          (මිල)
                        </span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={line.rate}
                        onChange={(e) => setRate(li, e.target.value)}
                        className="rate-inp"
                      />
                    </td>

                    {/* Total amount */}
                    <td className="td-amount">
                      <div
                        style={{
                          fontSize: 10,
                          color: "#8a7060",
                          marginBottom: 3,
                        }}
                      >
                        Total
                        <br />
                        <span style={{ fontStyle: "italic", fontSize: 9 }}>
                          (සම්පූර්ණ)
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          color: hasQty ? "#1a2040" : "#ccc",
                        }}
                      >
                        {hasQty ? Rs(line.total) : "—"}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ── Payment footer ── */}
        <div className="pay-footer">
          <div className="pay-totals">
            <div className="pay-row">
              <span className="pay-label">
                Amount &nbsp;
                <span
                  style={{
                    fontStyle: "italic",
                    fontSize: 11,
                    color: "#8a7060",
                  }}
                >
                  (මුළු මුදල)
                </span>
              </span>
              <div className="pay-box">{amount > 0 ? Rs(amount) : ""}</div>
            </div>
            <div className="pay-row">
              <span className="pay-label">
                Cash Paid &nbsp;
                <span
                  style={{
                    fontStyle: "italic",
                    fontSize: 11,
                    color: "#8a7060",
                  }}
                >
                  (ගෙවු මුදල)
                </span>
              </span>
              <input
                type="number"
                className="pay-box pay-inp"
                value={cashPaid}
                onChange={(e) => setCashPaid(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="pay-row">
              <span className="pay-label">
                Balance &nbsp;
                <span
                  style={{
                    fontStyle: "italic",
                    fontSize: 11,
                    color: "#8a7060",
                  }}
                >
                  (හිඟ මුදල)
                </span>
              </span>
              <div
                className="pay-box"
                style={{
                  fontWeight: 900,
                  color:
                    balance < 0
                      ? "#dc2626"
                      : balance > 0
                      ? "#16a34a"
                      : "inherit",
                }}
              >
                {cashPaid !== ""
                  ? `${Rs(Math.abs(balance))}${
                      balance < 0 ? " (due)" : balance > 0 ? " (change)" : ""
                    }`
                  : ""}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button className="btn-ghost" onClick={handleClear}>
          <Ic k="clear" s={14} />
          Clear
        </button>
        <button className="btn-main" onClick={handleSave}>
          <Ic k="save" s={14} c="#fff" />
          Save Invoice
        </button>
      </div>

      {/* Live summary strip */}
      {activeLines.length > 0 && (
        <div className="summary-strip">
          {activeLines.map((l) => {
            const p = PRODUCTS.find((x) => x.id === l.productId);
            return (
              <span key={l.productId} className="sum-chip">
                {p.name}: <strong>{l.pairs}</strong> pairs · {Rs(l.total)}
              </span>
            );
          })}
          <span
            style={{
              marginLeft: "auto",
              fontWeight: 900,
              fontSize: 15,
              color: "#1a2040",
            }}
          >
            Total: {Rs(amount)}
          </span>
        </div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  INVOICE LIST
// ═══════════════════════════════════════════════════════════════════════════════
function InvoiceList({ invoices, onView, onDelete }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [delConfirm, setDelConfirm] = useState(null);

  const list = useMemo(
    () =>
      [...invoices]
        .filter((i) => filter === "all" || i.type === filter)
        .filter(
          (i) =>
            !search ||
            i.customer.toLowerCase().includes(search.toLowerCase()) ||
            i.billNo?.includes(search)
        )
        .sort((a, b) => (b.billNo || "").localeCompare(a.billNo || "")),
    [invoices, filter, search]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div className="search-box">
          🔍
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bill no. or customer…"
          />
        </div>
        {["all", "retail", "bulk"].map((t) => (
          <button
            key={t}
            className={`tab-btn${filter === t ? " tab-act" : ""}`}
            onClick={() => setFilter(t)}
          >
            {t === "bulk"
              ? "Wholesale"
              : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
        <span
          style={{
            marginLeft: "auto",
            fontSize: 13,
            color: "#8a7060",
            fontWeight: 700,
          }}
        >
          {list.length} invoices · {Rs(list.reduce((a, i) => a + i.amount, 0))}
        </span>
      </div>

      {/* Table view */}
      <div className="paper" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#1a2040" }}>
              {[
                "Bill No.",
                "Date",
                "Customer",
                "Phone",
                "Type",
                "Items",
                "Amount",
                "Paid",
                "Balance",
                "",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "11px 14px",
                    textAlign: "left",
                    fontSize: 11.5,
                    color: "#c8a040",
                    textTransform: "uppercase",
                    letterSpacing: ".06em",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((inv, idx) => {
              const totalPairs = inv.lines.reduce((a, l) => a + l.pairs, 0);
              const bg = idx % 2 === 0 ? "#fff" : "#faf8f4";
              return (
                <tr
                  key={inv.id}
                  style={{ background: bg, borderBottom: "1px solid #ece4d4" }}
                >
                  <td
                    style={{
                      padding: "12px 14px",
                      fontWeight: 900,
                      fontSize: 15,
                      color: "#c0390b",
                      fontFamily: "monospace",
                    }}
                  >
                    #{inv.billNo}
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontSize: 13,
                      color: "#6a5a40",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {fmtDate(inv.date)}
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontWeight: 700,
                      fontSize: 13.5,
                    }}
                  >
                    {inv.customer}
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontSize: 12.5,
                      color: "#8a7060",
                    }}
                  >
                    {inv.phone || "—"}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <span
                      className={`pill ${
                        inv.type === "bulk" ? "pill-bulk" : "pill-ret"
                      }`}
                    >
                      {inv.type === "bulk" ? "Wholesale" : "Retail"}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontSize: 12.5,
                      color: "#5a4a30",
                    }}
                  >
                    {inv.lines.map((l) => {
                      const p = PRODUCTS.find((x) => x.id === l.productId);
                      return (
                        <div key={l.productId}>
                          {p?.name}: {l.pairs}pr
                        </div>
                      );
                    })}
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontWeight: 800,
                      fontSize: 14,
                      color: "#1a2040",
                    }}
                  >
                    {Rs(inv.amount)}
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontSize: 13,
                      color: "#4a6a40",
                    }}
                  >
                    {Rs(inv.cashPaid)}
                  </td>
                  <td
                    style={{
                      padding: "12px 14px",
                      fontWeight: 700,
                      fontSize: 13,
                      color:
                        inv.balance < 0
                          ? "#dc2626"
                          : inv.balance > 0
                          ? "#16a34a"
                          : "#aaa",
                    }}
                  >
                    {inv.balance !== 0
                      ? `${Rs(Math.abs(inv.balance))}${
                          inv.balance < 0 ? " due" : " chg"
                        }`
                      : "—"}
                  </td>
                  <td style={{ padding: "12px 10px" }}>
                    <div style={{ display: "flex", gap: 5 }}>
                      <button
                        className="icon-btn"
                        onClick={() => onView(inv)}
                        title="View"
                      >
                        <Ic k="eye" s={14} c="#1a2040" />
                      </button>
                      <button
                        className="icon-btn"
                        style={{ borderColor: "#fca5a5" }}
                        onClick={() => setDelConfirm(inv.id)}
                        title="Delete"
                      >
                        <Ic k="trash" s={14} c="#dc2626" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {list.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: "#9a8060",
              fontSize: 14,
            }}
          >
            No invoices found
          </div>
        )}
      </div>

      {/* Confirm delete */}
      {delConfirm && (
        <div className="overlay" onClick={() => setDelConfirm(null)}>
          <div
            className="modal-box"
            style={{ maxWidth: 340 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ textAlign: "center", padding: "8px 0 20px" }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>🗑️</div>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>
                Delete Invoice?
              </div>
              <div
                style={{ fontSize: 13.5, color: "#6a5a40", lineHeight: 1.6 }}
              >
                Stock will be restored. This cannot be undone.
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn-ghost"
                style={{ flex: 1 }}
                onClick={() => setDelConfirm(null)}
              >
                Cancel
              </button>
              <button
                className="btn-danger"
                style={{ flex: 1 }}
                onClick={() => {
                  onDelete(delConfirm);
                  setDelConfirm(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  VIEW MODAL  (read-only bill)
// ═══════════════════════════════════════════════════════════════════════════════
function ViewModal({ inv, onClose }) {
  return (
    <div
      className="overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: "#f5f1eb",
          borderRadius: 8,
          padding: 24,
          width: "95%",
          maxWidth: 820,
          maxHeight: "92vh",
          overflowY: "auto",
          boxShadow: "0 24px 64px rgba(0,0,0,.3)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 16, color: "#1a2040" }}>
            Invoice #{inv.billNo}
          </div>
          <button className="icon-btn" onClick={onClose}>
            <Ic k="x" s={16} />
          </button>
        </div>

        <div className="paper">
          {/* Header */}
          <div className="paper-head">
            <div>
              <div
                style={{
                  fontFamily: "serif",
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#1a2040",
                }}
              >
                ගමගේ පාවහන්
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  fontStyle: "italic",
                  color: "#4a3a20",
                }}
              >
                Gamage Foot Wear Wholesale and Retail Merchants
              </div>
              <div style={{ fontSize: 11, color: "#6a5030" }}>
                Tel: 077 623 6241 · Main Street Eheliyagoda
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#c0390b",
                  fontFamily: "monospace",
                }}
              >
                {inv.billNo}
              </div>
              <div style={{ fontSize: 11, color: "#9a8060" }}>Bill No.</div>
            </div>
          </div>

          {/* Meta */}
          <div
            style={{
              display: "flex",
              gap: 28,
              fontSize: 13.5,
              padding: "10px 0",
              borderBottom: "1px solid #e0d0b0",
              marginBottom: 8,
              flexWrap: "wrap",
            }}
          >
            <div>
              <span style={{ color: "#8a7060" }}>Customer: </span>
              <strong>{inv.customer}</strong>
            </div>
            {inv.phone && (
              <div>
                <span style={{ color: "#8a7060" }}>Phone: </span>
                <strong>{inv.phone}</strong>
              </div>
            )}
            <div>
              <span style={{ color: "#8a7060" }}>Date: </span>
              <strong>{fmtDate(inv.date)}</strong>
            </div>
            <span
              className={`pill ${
                inv.type === "bulk" ? "pill-bulk" : "pill-ret"
              }`}
            >
              {inv.type === "bulk" ? "Wholesale" : "Retail"}
            </span>
          </div>

          {/* Table */}
          <div style={{ overflowX: "auto" }}>
            <table className="bill-tbl">
              <thead>
                <tr>
                  <th className="th-item" rowSpan={2}>
                    Item
                    <br />
                    <span
                      style={{
                        fontWeight: 400,
                        fontStyle: "italic",
                        fontSize: 10,
                      }}
                    >
                      (වර්ගය)
                    </span>
                  </th>
                  <th className="th-pairs" colSpan={50}>
                    Number of Pairs &nbsp;
                    <span
                      style={{
                        fontWeight: 400,
                        fontStyle: "italic",
                        fontSize: 10,
                      }}
                    >
                      (යොදු ප්‍රමාණය)
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {inv.lines.map((line) => {
                  const prod = PRODUCTS.find((p) => p.id === line.productId);
                  if (!prod) return null;
                  return (
                    <tr key={line.productId} className="brow brow-active">
                      <td className="td-item">
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13.5,
                            color: "#1a2040",
                          }}
                        >
                          {prod.name}
                        </div>
                        <div
                          style={{
                            fontSize: 10.5,
                            color: "#8a7050",
                            fontStyle: "italic",
                          }}
                        >
                          {prod.sinhala}
                        </div>
                      </td>
                      {prod.sizes.map((sz) => (
                        <td key={sz} className="td-sz">
                          <div className="sz-head">{sz}</div>
                          <div
                            style={{
                              fontSize: 17,
                              fontWeight: 900,
                              color: line.sizes[sz] > 0 ? "#1a2040" : "#ddd",
                              textAlign: "center",
                              padding: "4px 0",
                            }}
                          >
                            {line.sizes[sz] || "—"}
                          </div>
                        </td>
                      ))}
                      {Array.from({ length: 8 - prod.sizes.length }).map(
                        (_, i) => (
                          <td key={"p" + i} className="td-sz-empty" />
                        )
                      )}
                      <td className="td-total">
                        <div
                          style={{
                            fontSize: 10,
                            color: "#8a7060",
                            marginBottom: 3,
                          }}
                        >
                          Total
                        </div>
                        <div
                          style={{
                            fontSize: 20,
                            fontWeight: 900,
                            color: "#1a2040",
                          }}
                        >
                          {line.pairs}
                        </div>
                      </td>
                      <td className="td-rate">
                        <div
                          style={{
                            fontSize: 10,
                            color: "#8a7060",
                            marginBottom: 3,
                          }}
                        >
                          Rate for 1 Pair
                        </div>
                        <div
                          style={{
                            fontWeight: 800,
                            fontSize: 13,
                            color: "#1a2040",
                          }}
                        >
                          {Rs(line.rate)}
                        </div>
                      </td>
                      <td className="td-amount">
                        <div
                          style={{
                            fontSize: 10,
                            color: "#8a7060",
                            marginBottom: 3,
                          }}
                        >
                          Total
                        </div>
                        <div
                          style={{
                            fontWeight: 900,
                            fontSize: 15,
                            color: "#1a2040",
                          }}
                        >
                          {Rs(line.total)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Payment */}
          <div className="pay-footer">
            <div className="pay-totals">
              <div className="pay-row">
                <span className="pay-label">Amount</span>
                <div className="pay-box" style={{ fontWeight: 800 }}>
                  {Rs(inv.amount)}
                </div>
              </div>
              <div className="pay-row">
                <span className="pay-label">Cash Paid</span>
                <div className="pay-box">{Rs(inv.cashPaid)}</div>
              </div>
              <div className="pay-row">
                <span className="pay-label">Balance</span>
                <div
                  className="pay-box"
                  style={{
                    fontWeight: 900,
                    color:
                      inv.balance < 0
                        ? "#dc2626"
                        : inv.balance > 0
                        ? "#16a34a"
                        : "inherit",
                  }}
                >
                  {Rs(Math.abs(inv.balance))}
                  {inv.balance < 0
                    ? " (due)"
                    : inv.balance > 0
                    ? " (change)"
                    : ""}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  STOCK PAGE
// ═══════════════════════════════════════════════════════════════════════════════
function StockPage({ stock, setStock, prices, setPrices }) {
  const [editing, setEditing] = useState(null);
  const [editVals, setEditVals] = useState({});

  const startEdit = (pid) => {
    setEditing(pid);
    setEditVals({ ...stock[pid] });
  };
  const saveEdit = (pid) => {
    setStock((p) => ({
      ...p,
      [pid]: Object.fromEntries(
        Object.entries(editVals).map(([k, v]) => [
          k,
          Math.max(0, parseInt(v) || 0),
        ])
      ),
    }));
    setEditing(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        className="paper"
        style={{
          padding: "12px 16px",
          display: "flex",
          gap: 8,
          alignItems: "center",
          fontSize: 13,
          color: "#6a4010",
          background: "#fffbf0",
          borderColor: "#e0c060",
        }}
      >
        <Ic k="warn" s={16} c="#c0900a" />
        Stock auto-deducts when invoices are saved. Click <strong>
          Edit
        </strong>{" "}
        to adjust manually.
      </div>

      {PRODUCTS.map((p) => {
        const s = stock[p.id] || {};
        const tot = Object.values(s).reduce((a, v) => a + v, 0);
        const isEd = editing === p.id;
        return (
          <div key={p.id} className="paper" style={{ padding: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 14,
              }}
            >
              <div>
                <div
                  style={{ fontWeight: 800, fontSize: 16, color: "#1a2040" }}
                >
                  {p.name}
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: "#8a7050",
                    fontStyle: "italic",
                  }}
                >
                  {p.sinhala}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 900,
                    color:
                      tot < 20 ? "#dc2626" : tot < 50 ? "#d08020" : "#059669",
                    textAlign: "right",
                    lineHeight: 1,
                  }}
                >
                  {tot}
                  <div
                    style={{ fontSize: 11, color: "#9a9080", fontWeight: 400 }}
                  >
                    pairs
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 5 }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        color: "#8a7060",
                        fontWeight: 600,
                      }}
                    >
                      Default price:
                    </span>
                    <input
                      type="number"
                      style={{
                        width: 80,
                        padding: "5px 8px",
                        border: "1.5px solid #d8c8a0",
                        borderRadius: 6,
                        fontFamily: "inherit",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#1a2040",
                        background: "#fffdf5",
                        outline: "none",
                      }}
                      value={prices[p.id] || ""}
                      onChange={(e) =>
                        setPrices((pr) => ({
                          ...pr,
                          [p.id]: parseInt(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  {isEd ? (
                    <button
                      className="btn-main"
                      style={{ padding: "7px 16px", fontSize: 13 }}
                      onClick={() => saveEdit(p.id)}
                    >
                      Save
                    </button>
                  ) : (
                    <button
                      className="btn-ghost"
                      style={{ padding: "7px 16px", fontSize: 13 }}
                      onClick={() => startEdit(p.id)}
                    >
                      <Ic k="edit" s={13} />
                      Edit
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${p.sizes.length},1fr)`,
                gap: 10,
              }}
            >
              {p.sizes.map((sz) => {
                const q = isEd ? editVals[sz] ?? 0 : s[sz] || 0;
                const cl = q === 0 ? "sz-zero" : q < 10 ? "sz-low" : "sz-good";
                return (
                  <div key={sz} className={`st-cell ${cl}`}>
                    <div className="st-label">Size {sz}</div>
                    {isEd ? (
                      <input
                        type="number"
                        min="0"
                        className="st-inp"
                        value={editVals[sz] ?? 0}
                        onChange={(e) =>
                          setEditVals((v) => ({
                            ...v,
                            [sz]: parseInt(e.target.value) || 0,
                          }))
                        }
                      />
                    ) : (
                      <div className="st-val">{q}</div>
                    )}
                    <div style={{ fontSize: 10, color: "#aaa", marginTop: 2 }}>
                      pairs
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  REPORTS
// ═══════════════════════════════════════════════════════════════════════════════
function ReportsPage({ invoices, stock, totalRev, bulkRev, retailRev }) {
  const totalPairs = invoices.reduce(
    (a, i) => a + i.lines.reduce((b, l) => b + l.pairs, 0),
    0
  );
  const totalStock = Object.values(stock)
    .flatMap((s) => Object.values(s))
    .reduce((a, v) => a + v, 0);

  const prodStats = PRODUCTS.map((p) => {
    const ls = invoices.flatMap((i) =>
      i.lines.filter((l) => l.productId === p.id)
    );
    return {
      ...p,
      pairs: ls.reduce((a, l) => a + l.pairs, 0),
      revenue: ls.reduce((a, l) => a + l.total, 0),
    };
  }).sort((a, b) => b.revenue - a.revenue);

  const sizeRanks = [];
  PRODUCTS.forEach((p) => {
    p.sizes.forEach((sz) => {
      const sold = invoices
        .flatMap((i) => i.lines.filter((l) => l.productId === p.id))
        .reduce((a, l) => a + (l.sizes[sz] || 0), 0);
      if (sold > 0) sizeRanks.push({ name: `${p.name} (${sz})`, sold });
    });
  });
  sizeRanks.sort((a, b) => b.sold - a.sold);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 14,
        }}
      >
        {[
          { label: "Total Revenue", val: Rs(totalRev), c: "#1a2040" },
          { label: "Wholesale", val: Rs(bulkRev), c: "#b45309" },
          { label: "Retail", val: Rs(retailRev), c: "#059669" },
          { label: "Total Pairs Sold", val: totalPairs, c: "#7c3aed" },
        ].map((k) => (
          <div
            key={k.label}
            style={{
              background: "#fff",
              border: "1.5px solid #ddd0b8",
              borderRadius: 10,
              padding: "18px 16px",
              borderTop: `4px solid ${k.c}`,
            }}
          >
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: ".08em",
                color: "#8a7060",
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              {k.label}
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: k.c }}>
              {k.val}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }}
      >
        {/* Product table */}
        <div className="paper" style={{ padding: 18 }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: 15,
              color: "#1a2040",
              marginBottom: 14,
            }}
          >
            Product Performance
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #1a2040" }}>
                {["Product", "Pairs Sold", "Revenue"].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "8px 10px",
                      textAlign: h === "Revenue" ? "right" : "left",
                      fontSize: 11,
                      color: "#8a7060",
                      textTransform: "uppercase",
                      letterSpacing: ".06em",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {prodStats.map((p) => (
                <tr key={p.id} style={{ borderBottom: "1px solid #f0e8d8" }}>
                  <td
                    style={{
                      padding: "11px 10px",
                      fontWeight: 700,
                      fontSize: 13.5,
                      color: "#1a2040",
                    }}
                  >
                    {p.name}
                  </td>
                  <td
                    style={{
                      padding: "11px 10px",
                      fontWeight: 800,
                      fontSize: 14,
                      textAlign: "center",
                      color: "#1a2040",
                    }}
                  >
                    {p.pairs}
                  </td>
                  <td
                    style={{
                      padding: "11px 10px",
                      fontWeight: 800,
                      fontSize: 14,
                      textAlign: "right",
                      color: "#059669",
                    }}
                  >
                    {Rs(p.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Top sizes */}
          <div className="paper" style={{ padding: 18 }}>
            <div
              style={{
                fontWeight: 800,
                fontSize: 15,
                color: "#1a2040",
                marginBottom: 12,
              }}
            >
              Top Sizes
            </div>
            {sizeRanks.slice(0, 8).map((r) => (
              <div
                key={r.name}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "7px 0",
                  borderBottom: "1px solid #f0e8d8",
                  fontSize: 13,
                }}
              >
                <span style={{ color: "#4a3a20" }}>{r.name}</span>
                <span style={{ fontWeight: 800, color: "#1a2040" }}>
                  {r.sold} pairs
                </span>
              </div>
            ))}
            {sizeRanks.length === 0 && (
              <div style={{ color: "#aaa", fontSize: 13 }}>No sales yet</div>
            )}
          </div>

          {/* Stock */}
          <div className="paper" style={{ padding: 18 }}>
            <div
              style={{
                fontWeight: 800,
                fontSize: 15,
                color: "#1a2040",
                marginBottom: 12,
              }}
            >
              Current Stock
            </div>
            {PRODUCTS.map((p) => {
              const tot = Object.values(stock[p.id] || {}).reduce(
                (a, v) => a + v,
                0
              );
              return (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "7px 0",
                    borderBottom: "1px solid #f0e8d8",
                    fontSize: 13,
                  }}
                >
                  <span style={{ color: "#4a3a20" }}>{p.name}</span>
                  <span
                    style={{
                      fontWeight: 800,
                      color:
                        tot < 20 ? "#dc2626" : tot < 50 ? "#d08020" : "#059669",
                    }}
                  >
                    {tot} pairs
                  </span>
                </div>
              );
            })}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 10,
                fontWeight: 900,
                fontSize: 14,
                color: "#1a2040",
                borderTop: "2px solid #1a2040",
                marginTop: 4,
              }}
            >
              <span>Total</span>
              <span>{totalStock} pairs</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CSS
// ═══════════════════════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Sinhala:wght@400;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
::-webkit-scrollbar{width:5px;height:5px;}
::-webkit-scrollbar-thumb{background:#c8b090;border-radius:3px;}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes toastIn{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:translateX(0)}}

/* Sidebar */
.sb{width:218px;background:#fffdf8;border-right:2px solid #ddd0b4;padding:18px 12px;display:flex;flex-direction:column;gap:5px;flex-shrink:0;}
.brand{display:flex;align-items:center;gap:10px;padding:0 4px 16px;border-bottom:2px solid #ddd0b4;margin-bottom:12px;}
.brand-icon{width:42px;height:42px;background:#1a2040;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.brand-name{font-size:16px;font-weight:900;color:#1a2040;letter-spacing:.05em;font-family:sans-serif;}
.brand-sub{font-size:10px;color:#9a8060;font-weight:700;letter-spacing:.06em;text-transform:uppercase;}
.nav-btn{display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;color:#5a4a30;border:none;background:none;width:100%;text-align:left;transition:all .13s;font-family:inherit;}
.nav-btn:hover{background:#f5ede0;color:#1a2040;}
.nav-btn.active{background:#1a2040;color:#c8a040;}

/* Topbar */
.topbar{display:flex;justify-content:space-between;align-items:center;padding:16px 24px;background:#fffdf8;border-bottom:2px solid #ddd0b4;position:sticky;top:0;z-index:20;}
.topbar-title{font-size:20px;font-weight:900;color:#1a2040;font-family:sans-serif;}

/* Paper */
.paper{background:#fff;border:1.5px solid #d8c8a4;border-radius:4px;padding:22px;box-shadow:0 2px 10px rgba(0,0,0,.07);animation:fadeUp .22s ease;}
.paper-head{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:12px;border-bottom:2.5px solid #1a2040;margin-bottom:12px;}

/* Meta bar */
.meta-bar{display:flex;align-items:center;gap:18px;padding:10px 0;border-bottom:1px solid #ece0c8;margin-bottom:8px;flex-wrap:wrap;}
.meta-field{display:flex;align-items:center;gap:6px;}
.meta-label{font-size:13px;font-weight:700;color:#4a3a20;text-decoration:underline;text-decoration-style:dotted;white-space:nowrap;}
.meta-inp{border:none;border-bottom:1.5px solid #c8a040;background:transparent;font-family:inherit;font-size:13.5px;color:#1a2040;padding:2px 6px;outline:none;font-weight:600;min-width:80px;}
.meta-inp:focus{border-bottom-color:#1a2040;}
select.meta-inp{cursor:pointer;}
.bill-no-inp{border:none;border-bottom:2px solid #c0390b;background:transparent;font-family:monospace;font-size:24px;font-weight:900;color:#c0390b;padding:2px 4px;outline:none;width:100px;text-align:right;}
.bill-no-inp::placeholder{color:#e8a090;font-size:16px;}

/* Bill table */
.bill-tbl{width:100%;border-collapse:collapse;border:2px solid #1a2040;font-size:12.5px;}
.th-item{background:#1a2040;color:#fff;padding:8px 12px;text-align:left;vertical-align:middle;min-width:155px;border-right:2px solid #304070;}
.th-pairs{background:#1a2040;color:#fff;padding:8px;text-align:center;font-size:12px;}
.brow{border-bottom:1.5px solid #1a2040;}
.brow:last-child{border-bottom:none;}
.brow-active{background:#fffbf3;}
.brow:hover{background:#faf5e8;}
.td-item{padding:10px 12px;border-right:2px solid #1a2040;vertical-align:middle;background:rgba(200,160,64,.06);}
.td-sz{border-right:1px solid #c8b888;padding:5px 3px;text-align:center;vertical-align:top;min-width:50px;}
.td-sz-empty{border-right:1px solid #e8dcc0;background:#fafaf5;}
.td-total{border-left:2px solid #1a2040;border-right:2px solid #1a2040;padding:8px 10px;text-align:center;vertical-align:middle;background:rgba(26,32,64,.04);min-width:60px;}
.td-rate{padding:8px 10px;text-align:center;vertical-align:middle;border-right:2px solid #1a2040;min-width:100px;}
.td-amount{padding:8px 12px;text-align:right;vertical-align:middle;min-width:120px;}
.sz-head{font-size:11px;font-weight:800;color:#fff;background:#1a2040;border-radius:3px;padding:2px 5px;margin-bottom:5px;display:inline-block;}
.sz-inp{width:42px;border:1px solid #c8b888;border-radius:4px;padding:4px 2px;text-align:center;font-size:15px;font-weight:800;font-family:inherit;color:#1a2040;background:#fffdf8;outline:none;}
.sz-inp:focus{border-color:#c8a040;background:#fffcf0;}
.sz-inp.sz-over{border-color:#dc2626;background:#fef2f2;color:#dc2626;}
.sz-inp::placeholder{color:#ddd;font-size:13px;font-weight:400;}
.sz-avail{font-size:9px;color:#9a9090;margin-top:3px;font-weight:600;}
.rate-inp{width:76px;border:1.5px solid #c8b888;border-radius:4px;padding:5px;text-align:center;font-size:13px;font-weight:700;font-family:inherit;color:#1a2040;background:#fffdf8;outline:none;}
.rate-inp:focus{border-color:#c8a040;}

/* Payment footer */
.pay-footer{display:flex;justify-content:flex-end;margin-top:14px;padding-top:12px;border-top:2px solid #1a2040;}
.pay-totals{display:flex;flex-direction:column;gap:6px;min-width:310px;}
.pay-row{display:flex;align-items:center;justify-content:space-between;gap:12px;}
.pay-label{font-size:13.5px;font-weight:700;color:#4a3a20;white-space:nowrap;}
.pay-box{width:170px;border:1.5px solid #1a2040;padding:7px 12px;text-align:right;font-size:14px;font-weight:700;color:#1a2040;background:#fffdf8;border-radius:2px;min-height:36px;display:flex;align-items:center;justify-content:flex-end;}
.pay-inp{outline:none;font-family:inherit;font-size:14px;font-weight:700;color:#1a2040;border-color:#c8a040;}
.pay-inp:focus{border-color:#1a2040;}

/* Summary strip */
.summary-strip{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #c8a040;border-radius:8px;padding:12px 18px;flex-wrap:wrap;}
.sum-chip{background:#1a2040;color:#c8a040;padding:4px 12px;border-radius:20px;font-size:12.5px;font-weight:700;}

/* Buttons */
.btn-main{background:#1a2040;color:#c8a040;border:none;border-radius:8px;padding:11px 22px;font-size:13.5px;font-weight:800;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:8px;transition:all .14s;}
.btn-main:hover{background:#243570;transform:translateY(-1px);box-shadow:0 5px 16px rgba(26,32,64,.3);}
.btn-ghost{background:#fffdf8;border:2px solid #c8a040;color:#6a4810;border-radius:8px;padding:10px 18px;font-size:13.5px;font-weight:700;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:7px;transition:all .13s;}
.btn-ghost:hover{background:#f8edd8;}
.btn-danger{background:#dc2626;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-size:13.5px;font-weight:700;cursor:pointer;font-family:inherit;}
.btn-danger:hover{background:#b91c1c;}
.icon-btn{background:#f8f4ec;border:1px solid #e0d0b0;border-radius:7px;padding:7px;cursor:pointer;display:inline-flex;align-items:center;transition:all .12s;}
.icon-btn:hover{background:#ece4d0;}

/* Search & filter */
.search-box{display:flex;align-items:center;gap:8px;background:#fff;border:1.5px solid #ddd0b0;border-radius:8px;padding:9px 14px;min-width:240px;}
.search-box input{border:none;outline:none;background:transparent;font-size:13.5px;color:#1a2040;font-family:inherit;width:100%;}
.tab-btn{background:#fff;border:1.5px solid #ddd0b0;border-radius:7px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;color:#6a5a40;transition:all .12s;}
.tab-btn:hover{background:#f5ede0;}
.tab-btn.tab-act{background:#1a2040;border-color:#1a2040;color:#c8a040;}

/* Pills */
.pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:20px;font-size:11.5px;font-weight:700;}
.pill-ret{background:#f0fdf4;color:#15803d;}
.pill-bulk{background:#fffbeb;color:#b45309;}

/* Stock cells */
.st-cell{border:1.5px solid #e0d0b0;border-radius:8px;padding:10px 6px;text-align:center;background:#fffdf8;}
.sz-good{border-color:#86efac;background:#f0fdf4;} .sz-good .st-val{color:#16a34a;}
.sz-low{border-color:#fde68a;background:#fffbeb;}  .sz-low .st-val{color:#d97706;}
.sz-zero{border-color:#fca5a5;background:#fef2f2;} .sz-zero .st-val{color:#dc2626;}
.st-label{font-size:11.5px;font-weight:700;color:"#6a5a44";margin-bottom:5px;}
.st-val{font-size:22px;font-weight:900;margin:4px 0;}
.st-inp{width:100%;border:1.5px solid #c8a040;border-radius:5px;padding:5px 4px;text-align:center;font-size:18px;font-weight:800;font-family:inherit;background:#fffcf0;outline:none;color:#1a2040;}

/* Modal */
.overlay{position:fixed;inset:0;background:rgba(8,6,2,.6);display:flex;align-items:center;justify-content:center;z-index:100;backdrop-filter:blur(4px);padding:16px;}
.modal-box{background:#fffdf8;border:2px solid #c8a040;border-radius:10px;padding:26px;width:100%;display:flex;flex-direction:column;gap:14px;box-shadow:0 24px 64px rgba(0,0,0,.28);}

/* Toast */
.toast{position:fixed;bottom:20px;right:20px;padding:12px 20px;border-radius:8px;font-size:13.5px;font-weight:800;z-index:200;display:flex;align-items:center;gap:8px;animation:toastIn .25s ease;box-shadow:0 8px 20px rgba(0,0,0,.14);}
.t-ok{background:#f0fdf4;border:1.5px solid #86efac;color:#15803d;}
.t-err{background:#fef2f2;border:1.5px solid #fca5a5;color:#dc2626;}
`;
