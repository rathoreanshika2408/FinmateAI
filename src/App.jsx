import { useState, useRef, useEffect } from "react";
import { XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";

const CLAUDE_API = "https://api.anthropic.com/v1/messages";
const callClaude = async (messages, system = "") => {
  const res = await fetch(CLAUDE_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system, messages })
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Sorry, couldn't get a response.";
};

function SvgIcon({ d, size = 16, color = "currentColor", sw = 1.5 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function FinMateLogo({ size = 36, fontSize = 16, dark = false }) {
  const textColor = dark ? "#f0f6fc" : "#111827";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="36" height="36" rx="10" fill="url(#lg1_shared)" />
        <defs>
          <linearGradient id="lg1_shared" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00b386" /><stop offset="1" stopColor="#00e6b0" />
          </linearGradient>
        </defs>
        <path d="M8 26 L8 15 Q18 8 28 15 L28 26" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M13 26 L13 20 Q18 16 23 20 L23 26" stroke="white" strokeWidth="1.8" strokeLinecap="round" fill="rgba(255,255,255,0.25)" />
        <circle cx="18" cy="12" r="2.2" fill="white" />
        <path d="M8 20 Q18 17 28 20" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
      <div>
        <div style={{ fontWeight: 800, fontSize, color: textColor, letterSpacing: "-0.3px", lineHeight: 1, fontFamily: "'DM Serif Display', serif" }}>
          FinMate <span style={{ color: "#00b386" }}>AI</span>
        </div>
        <div style={{ fontSize: 9, color: "#00b386", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" }}>Smart Finance</div>
      </div>
    </div>
  );
}

function CursorGlow({ dark }) {
  const glowRef = useRef(null);
  useEffect(() => {
    const move = (e) => {
      if (glowRef.current) {
        glowRef.current.style.left = e.clientX + "px";
        glowRef.current.style.top = e.clientY + "px";
      }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <div ref={glowRef} style={{ pointerEvents: "none", position: "fixed", top: 0, left: 0, width: 500, height: 500, borderRadius: "50%", background: dark ? "radial-gradient(circle, rgba(0,179,134,0.13) 0%, transparent 70%)" : "radial-gradient(circle, rgba(0,179,134,0.10) 0%, transparent 70%)", transform: "translate(-50%, -50%)", transition: "left 0.06s ease, top 0.06s ease", zIndex: 9999 }} />
  );
}

function DarkModeToggle({ dark, onToggle, style = {} }) {
  return (
    <button onClick={onToggle} title="Toggle dark mode" style={{ background: dark ? "#21262d" : "none", border: `1.5px solid ${dark ? "#30363d" : "#d1d5db"}`, borderRadius: 20, padding: "6px 13px", cursor: "pointer", fontSize: 15, fontFamily: "'DM Sans',sans-serif", transition: "all .2s", display: "flex", alignItems: "center", gap: 6, color: dark ? "#c9d1d9" : "#374151", ...style }}
      onMouseOver={e => { e.currentTarget.style.borderColor = "#00b386"; }}
      onMouseOut={e => { e.currentTarget.style.borderColor = dark ? "#30363d" : "#d1d5db"; }}>
      {dark ? "☀️" : "🌙"}
      <span style={{ fontSize: 12, fontWeight: 600 }}>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}

const TABS = [
  { id: "Dashboard", label: "Dashboard", d: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" },
  { id: "Chat", label: "Chat", d: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" },
  { id: "Analyzer", label: "Analyzer", d: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  { id: "Goals", label: "Goals", d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { id: "What If", label: "What If", d: "M13 10V3L4 14h7v7l9-11h-7z" },
  { id: "Subscriptions", label: "Subscriptions", d: "M4 6h16M4 10h16M4 14h16M4 18h16" },
  { id: "WhatsApp Bot", label: "WhatsApp Bot", d: "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" },
];

const NEWS_ITEMS = [
  { tag: "SENSEX", text: "+1.2%" }, { tag: "SIP", text: "FLOWS RECORD HIGH" }, { tag: "RBI", text: "RATES UNCHANGED" },
  { tag: "GOLD", text: "Rs 62,400/10G" }, { tag: "CRYPTO", text: "BTC STEADY AT $94K" }, { tag: "UPI", text: "18B TRANSACTIONS IN MARCH" },
  { tag: "NIFTY", text: "+0.8% TODAY" }, { tag: "TAX", text: "NO TAX UPTO Rs 12L" }, { tag: "MUTUAL FUND", text: "SIP INFLOWS HIT Rs 25,926CR" }, { tag: "OIL", text: "CRUDE AT $78/BBL" },
];
const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#f97316", "#8b5cf6", "#ec4899"];
const mockSpending = [
  { category: "Rent & Bills", amount: 10000, pct: 40 }, { category: "Food", amount: 6250, pct: 25 },
  { category: "Entertainment", amount: 3750, pct: 15 }, { category: "Transport", amount: 2500, pct: 10 },
  { category: "Shopping", amount: 1500, pct: 6 }, { category: "Other", amount: 1000, pct: 4 },
];
const mockMonthly = [
  { month: "Sep", wealth: 42000 }, { month: "Oct", wealth: 44500 }, { month: "Nov", wealth: 43000 },
  { month: "Dec", wealth: 46000 }, { month: "Jan", wealth: 49500 }, { month: "Feb", wealth: 53200 },
];
const mockSubs = [
  { name: "Netflix", amount: 649, lastUsed: "2 days ago", active: true },
  { name: "Spotify", amount: 119, lastUsed: "Today", active: true },
  { name: "Hotstar", amount: 299, lastUsed: "47 days ago", active: false },
  { name: "Gym", amount: 1200, lastUsed: "12 days ago", active: false },
  { name: "Amazon Prime", amount: 299, lastUsed: "3 days ago", active: true },
];

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
function LandingPage({ onGetStarted, onLogin, dark, onToggleDark }) {
  const [scrollY, setScrollY] = useState(0);
  const [searchVal, setSearchVal] = useState("");
  const [modal, setModal] = useState(null);
  const heroRef = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const handler = () => setScrollY(el.scrollTop);
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  const fadeProgress = Math.min(1, Math.max(0, (scrollY - 60) / 220));
  const heroOpacity = 1 - fadeProgress;
  const heroTranslateY = fadeProgress * -40;

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal-card").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const bg = dark ? "#0d1117" : "#fff";
  const surface = dark ? "#161b22" : "#fff";
  const border = dark ? "#21262d" : "#e5e7eb";
  const textPrimary = dark ? "#f0f6fc" : "#111827";
  const textSecondary = dark ? "#8b949e" : "#6b7280";
  const navBg = dark ? "rgba(13,17,23,0.97)" : "rgba(255,255,255,0.95)";
  const tickerBg = dark ? "#161b22" : "#f0fdf4";
  const tickerBorder = dark ? "#21262d" : "#dcfce7";
  const statBg = dark ? "#161b22" : "#f0fdf4";
  const featSectionBg = dark ? "#0d1117" : "#fff";
  const howBg = dark ? "#161b22" : "#f8fafc";

  const FEATURES = [
    { icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z", title: "AI Spending Analyzer", desc: "Upload your bank statement and get instant AI-powered categorization, health scores, and personalized recommendations." },
    { icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", title: "Goal-Based Planning", desc: "Set any financial goal — travel, gadget, emergency fund — and receive a precise weekly savings plan to get there." },
    { icon: "M13 10V3L4 14h7v7l9-11h-7z", title: "Investment Simulator", desc: "See how your money grows over time with interactive SIP calculators and compound interest projections." },
    { icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z", title: "AI Finance Coach", desc: "Chat in English or Hinglish with your personal AI coach for real-time answers on SIPs, taxes, and investments." },
    { icon: "M4 6h16M4 10h16M4 14h16M4 18h16", title: "Subscription Audit", desc: "Automatically detect unused subscriptions draining your wallet and get one-click cancel suggestions." },
    { icon: "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z", title: "WhatsApp Bot", desc: "Get instant financial insights on WhatsApp. Check your balance, track spending, or get advice on the go." },
  ];

  const STATS = [
    { val: "2M+", label: "Active Users" },
    { val: "Rs 850Cr+", label: "Wealth Tracked" },
    { val: "4.8", label: "App Rating" },
    { val: "98%", label: "Accuracy Rate" },
  ];

  return (
    <div ref={heroRef} style={{ height: "100vh", overflowY: "scroll", fontFamily: "'DM Sans', 'Inter', sans-serif", background: bg, color: textPrimary, position: "relative", transition: "background .3s, color .3s" }}>
      <CursorGlow dark={dark} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:${dark ? "#161b22" : "#f8f8f8"};}::-webkit-scrollbar-thumb{background:${dark ? "#30363d" : "#c8e6c9"};border-radius:4px;}
        .lp-nav-link{background:none;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;color:${dark ? "#c9d1d9" : "#374151"};padding:6px 14px;border-radius:8px;transition:color .2s,background .2s;}
        .lp-nav-link:hover{color:#00b386;background:${dark ? "#161b22" : "#f0fdf4"};}
        .lp-search{background:${dark ? "#161b22" : "#f9fafb"};border:1.5px solid ${dark ? "#30363d" : "#e5e7eb"};border-radius:24px;padding:8px 16px 8px 38px;font-family:'DM Sans',sans-serif;font-size:13px;color:${dark ? "#f0f6fc" : "#374151"};width:220px;outline:none;transition:border-color .2s,width .2s;}
        .lp-search:focus{border-color:#00b386;width:260px;background:${dark ? "#0d1117" : "white"};}
        .lp-login-btn{background:none;border:1.5px solid #00b386;color:#00b386;border-radius:8px;padding:8px 20px;font-family:'DM Sans',sans-serif;font-weight:600;font-size:13.5px;cursor:pointer;transition:all .2s;}
        .lp-login-btn:hover{background:#00b386;color:white;}
        .lp-cta{background:#00b386;color:white;border:none;border-radius:28px;padding:14px 38px;font-family:'DM Sans',sans-serif;font-weight:700;font-size:16px;cursor:pointer;transition:all .25s;box-shadow:0 4px 20px rgba(0,179,134,0.35);}
        .lp-cta:hover{background:#009e77;transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,179,134,0.45);}
        .feat-card{background:${surface};border:1.5px solid ${border};border-radius:16px;padding:24px;transition:all .25s;cursor:default;}
        .feat-card:hover{border-color:#00b386;box-shadow:0 8px 30px rgba(0,179,134,0.12);transform:translateY(-4px);}
        .stat-pill{background:${statBg};border:1.5px solid ${dark ? "#21262d" : "#bbf7d0"};border-radius:14px;padding:20px 28px;text-align:center;}
        .trust-badge{display:inline-flex;align-items:center;gap:6px;background:${dark ? "#162522" : "#f0fdf4"};border:1px solid ${dark ? "#1e3a30" : "#bbf7d0"};border-radius:20px;padding:5px 14px;font-size:12px;font-weight:600;color:#16a34a;}
        .lmq{overflow:hidden;white-space:nowrap;background:${tickerBg};border-bottom:1px solid ${tickerBorder};padding:7px 0;}
        .lmt{display:inline-block;animation:lmq 55s linear infinite;}
        .lmt:hover{animation-play-state:paused;}
        @keyframes lmq{0%{transform:translateX(0);}100%{transform:translateX(-50%);}}
        .lmi{display:inline-flex;align-items:center;gap:8px;margin-right:44px;font-size:12px;color:${dark ? "#8b949e" : "#374151"};font-weight:500;}
        .reveal-card{opacity:0;transform:translateY(30px);}
      `}</style>

      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: navBg, backdropFilter: "blur(12px)", borderBottom: `1px solid ${border}`, padding: "0 32px", height: 58, display: "flex", alignItems: "center", gap: 8, transition: "background .3s" }}>
        <div style={{ marginRight: 20 }}><FinMateLogo dark={dark} /></div>
        <div style={{ display: "flex", gap: 2 }}>
          {["Features", "How It Works", "Pricing", "Blog"].map(l => (
            <button key={l} className="lp-nav-link" onClick={() => setModal(l === "Features" ? "features" : "wip")}>{l}</button>
          ))}
        </div>
        <div style={{ position: "relative", marginLeft: "auto" }}>
          <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}>
            <SvgIcon d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" size={14} color="#9ca3af" />
          </div>
          <input className="lp-search" placeholder="Search FinMate..." value={searchVal} onChange={e => setSearchVal(e.target.value)} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 10 }}>
          <DarkModeToggle dark={dark} onToggle={onToggleDark} />
          <button className="lp-login-btn" onClick={onLogin}>Login / Sign up</button>
        </div>
      </nav>

      <div className="lmq">
        <div className="lmt">
          {[...NEWS_ITEMS, ...NEWS_ITEMS].map((item, i) => (
            <span key={i} className="lmi">
              <span style={{ background: dark ? "#1a2e1a" : "#dcfce7", color: "#15803d", padding: "2px 7px", borderRadius: 4, fontSize: 10, fontWeight: 700, letterSpacing: 0.4 }}>{item.tag}</span>
              <span>{item.text}</span>
              <span style={{ color: dark ? "#21262d" : "#bbf7d0", marginLeft: 12 }}>|</span>
            </span>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", height: "90vh", overflow: "hidden", background: bg, transition: "background .3s" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(circle, ${dark ? "#30363d" : "#e5e7eb"} 1px, transparent 1px)`, backgroundSize: "32px 32px", opacity: dark ? 0.3 : 0.4 }} />
        <div style={{ position: "absolute", top: "10%", left: "50%", transform: "translateX(-50%)", width: 600, height: 300, background: "radial-gradient(ellipse, rgba(0,179,134,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "65%", textAlign: "center", padding: "0 24px", opacity: heroOpacity, transform: `translateY(${heroTranslateY}px)`, transition: "none", zIndex: 2, pointerEvents: heroOpacity < 0.1 ? "none" : "auto" }}>
          <div className="trust-badge" style={{ marginBottom: 20 }}>
            <SvgIcon d="M13 10V3L4 14h7v7l9-11h-7z" size={12} color="#16a34a" sw={2} />
            AI-Powered Personal Finance for India
          </div>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(44px, 7vw, 80px)", fontWeight: 400, color: textPrimary, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-1px" }}>
            Grow your<br /><span style={{ color: "#00b386", fontStyle: "italic" }}>wealth smarter</span>
          </h1>
          <p style={{ fontSize: 18, color: textSecondary, maxWidth: 500, lineHeight: 1.7, marginBottom: 36, fontWeight: 400 }}>
            FinMate AI analyzes your finances, builds personalized plans, and coaches you toward financial freedom — all in one place.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <button className="lp-cta" onClick={onGetStarted}>Get Started — It's Free</button>
            <button onClick={onLogin} style={{ background: "none", border: "none", color: textSecondary, fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
              Sign In <SvgIcon d="M9 5l7 7-7 7" size={15} color={textSecondary} sw={2} />
            </button>
          </div>
          <div style={{ marginTop: 28, display: "flex", gap: 24, alignItems: "center" }}>
            {["No credit card", "Bank-grade security", "Cancel anytime"].map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, color: textSecondary }}>
                <SvgIcon d="M5 13l4 4L19 7" size={12} color="#00b386" sw={2.5} />{t}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: statBg, borderTop: `1px solid ${dark ? "#21262d" : "#dcfce7"}`, borderBottom: `1px solid ${dark ? "#21262d" : "#dcfce7"}`, padding: "28px 40px", transition: "background .3s" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {STATS.map((s, i) => (
            <div key={i} className="stat-pill reveal-card" style={{ transition: `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s` }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: "#00b386", fontFamily: "'DM Serif Display', serif" }}>{s.val}</div>
              <div style={{ fontSize: 13, color: textSecondary, marginTop: 4, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "72px 40px", maxWidth: 1100, margin: "0 auto", background: featSectionBg, transition: "background .3s" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: dark ? "#162522" : "#f0fdf4", border: `1px solid ${dark ? "#1e3a30" : "#bbf7d0"}`, borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#16a34a", marginBottom: 14 }}>
            <SvgIcon d="M5 3l14 9-14 9V3z" size={11} color="#16a34a" sw={2} /> EVERYTHING YOU NEED
          </div>
          <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 42, color: textPrimary, marginBottom: 14, lineHeight: 1.15 }}>Your complete finance<br /><span style={{ color: "#00b386", fontStyle: "italic" }}>command center</span></h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="feat-card reveal-card" style={{ transition: `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s, border-color .25s, box-shadow .25s` }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: dark ? "#1a2e1a" : "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: `1.5px solid ${dark ? "#1e3a30" : "#bbf7d0"}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                <SvgIcon d={f.icon} size={20} color="#00b386" />
              </div>
              <div style={{ fontWeight: 700, fontSize: 15.5, color: textPrimary, marginBottom: 8 }}>{f.title}</div>
              <div style={{ fontSize: 13.5, color: textSecondary, lineHeight: 1.65 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: howBg, borderTop: `1px solid ${border}`, padding: "72px 40px", transition: "background .3s" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 38, color: textPrimary, marginBottom: 10 }}>Get started in <span style={{ color: "#00b386", fontStyle: "italic" }}>3 steps</span></h2>
          <p style={{ fontSize: 15, color: textSecondary, marginBottom: 48 }}>No setup fees. No complexity. Just smarter money.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
            {[
              { step: "01", title: "Create your account", desc: "Sign up in under 60 seconds. No bank details needed to get started." },
              { step: "02", title: "Connect your finances", desc: "Upload a bank statement or manually enter your income and expenses." },
              { step: "03", title: "Let AI work for you", desc: "Get instant insights, plans, and coaching personalized to your goals." },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#00b386", color: "white", fontWeight: 800, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontFamily: "'DM Serif Display', serif" }}>{s.step}</div>
                <div style={{ fontWeight: 700, fontSize: 16, color: textPrimary, marginBottom: 8 }}>{s.title}</div>
                <div style={{ fontSize: 13.5, color: textSecondary, lineHeight: 1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg,#00b386,#00c9a7)", padding: "64px 40px", textAlign: "center" }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 42, color: "white", marginBottom: 14, lineHeight: 1.2 }}>Ready to grow your wealth?</h2>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", marginBottom: 32, lineHeight: 1.7 }}>Join over 2 million Indians who trust FinMate AI with their financial journey.</p>
        <button className="lp-cta" onClick={onGetStarted} style={{ background: "white", color: "#00b386", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>Start for Free Today</button>
      </div>

      {modal && (
        <div onClick={() => setModal(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10000, backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: dark ? "#161b22" : "white", borderRadius: 20, padding: "36px 32px", maxWidth: 520, width: "90%", boxShadow: "0 24px 64px rgba(0,0,0,0.22)", border: `1px solid ${border}` }}>
            {modal === "features" ? (
              <>
                <h2 style={{ fontFamily: "'DM Serif Display',serif", fontSize: 24, color: textPrimary, fontWeight: 400, marginBottom: 22 }}>Our Features</h2>
                {FEATURES.map((f, i) => (
                  <div key={i} style={{ display: "flex", gap: 14, marginBottom: 14, alignItems: "flex-start", padding: "10px 12px", borderRadius: 10, background: dark ? "#0d1117" : "#f9fafb", border: `1px solid ${border}` }}>
                    <div style={{ width: 36, height: 36, borderRadius: 9, background: dark ? "#1a2e1a" : "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: `1.5px solid ${dark ? "#1e3a30" : "#bbf7d0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <SvgIcon d={f.icon} size={16} color="#00b386" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary }}>{f.title}</div>
                      <div style={{ fontSize: 12.5, color: textSecondary, marginTop: 3, lineHeight: 1.55 }}>{f.desc}</div>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: 64, marginBottom: 18 }}>🚧</div>
                <h2 style={{ fontFamily: "'DM Serif Display',serif", fontSize: 28, color: textPrimary, fontWeight: 400, marginBottom: 10 }}>Work in Progress</h2>
                <p style={{ color: textSecondary, fontSize: 14, lineHeight: 1.7 }}>We're building something great here.<br />This section will be live very soon. Stay tuned!</p>
              </div>
            )}
            <button onClick={() => setModal(null)} style={{ marginTop: 22, background: "#00b386", color: "white", border: "none", borderRadius: 10, padding: "11px 24px", cursor: "pointer", fontWeight: 700, fontSize: 14, width: "100%", fontFamily: "'DM Sans',sans-serif" }}>Close</button>
          </div>
        </div>
      )}

      <div style={{ background: dark ? "#010409" : "#111827", padding: "40px", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <SvgIcon d="M22 12h-4l-3 9L9 3l-3 9H2" size={14} color="white" sw={2.3} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 15, color: "white", fontFamily: "'DM Serif Display', serif" }}>FinMate AI</span>
        </div>
        <div style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
          AI-powered personal finance for the next generation of Indian investors.<br />
          <span style={{ color: "#4b5563" }}>Built with care — FinMate 2026</span>
        </div>
      </div>
    </div>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin, onBack, dark, onToggleDark }) {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = () => {
    setError("");
    if (!email || !password || (isSignup && !name)) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(isSignup ? name.split(" ")[0] : email.split("@")[0], { name: isSignup ? name : email.split("@")[0], email }); }, 1000);
  };

  const bg = dark ? "#0d1117" : "white";
  const surface = dark ? "#161b22" : "white";
  const border = dark ? "#30363d" : "#e5e7eb";
  const textPrimary = dark ? "#f0f6fc" : "#111827";
  const textSecondary = dark ? "#8b949e" : "#6b7280";
  const inputBg = dark ? "#21262d" : "#f9fafb";

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'DM Sans', 'Inter', sans-serif", background: bg, transition: "background .3s", position: "relative" }}>
      <CursorGlow dark={dark} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        .li2{background:${inputBg};border:1.5px solid ${border};border-radius:10px;padding:11px 14px;font-family:'DM Sans',sans-serif;font-size:14px;color:${textPrimary};width:100%;outline:none;transition:border-color .2s,box-shadow .2s;}
        .li2:focus{border-color:#00b386;box-shadow:0 0 0 3px rgba(0,179,134,.1);background:${dark ? "#161b22" : "white"};}
        .lb2{width:100%;background:#00b386;color:white;border:none;border-radius:10px;padding:12px;font-family:'DM Sans',sans-serif;font-weight:700;font-size:14.5px;cursor:pointer;transition:background .2s,box-shadow .2s;}
        .lb2:hover{background:#009e77;box-shadow:0 4px 14px rgba(0,179,134,.3);}
        .lb2:disabled{opacity:.6;cursor:not-allowed;}
        .fin2{animation:fin2 .45s ease;}
        @keyframes fin2{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
        .back-btn{background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;color:rgba(255,255,255,0.7);font-size:13px;font-family:'DM Sans',sans-serif;font-weight:500;padding:6px 0;transition:color .2s;}
        .back-btn:hover{color:white;}
        .lp-ghost-btn{background:${surface};border:1.5px solid ${border};border-radius:10px;padding:11px;font-family:'DM Sans',sans-serif;font-weight:600;font-size:13.5px;cursor:pointer;color:${textPrimary};transition:border-color .2s,background .2s;width:100%;}
        .lp-ghost-btn:hover{border-color:#00b386;}
      `}</style>

      <div style={{ position: "fixed", top: 0, right: 0, zIndex: 200, padding: "10px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <DarkModeToggle dark={dark} onToggle={onToggleDark} style={{ background: dark ? "#21262d" : "white", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }} />
      </div>

      <div style={{ flex: 1, background: "linear-gradient(148deg, #065f46 0%, #00b386 55%, #00c9a7 100%)", display: "flex", flexDirection: "column", justifyContent: "center", padding: "60px 56px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -90, right: -90, width: 320, height: 320, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <div style={{ position: "absolute", bottom: -60, left: -50, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <button className="back-btn" onClick={onBack} style={{ position: "absolute", top: 24, left: 28 }}>
          <SvgIcon d="M15 19l-7-7 7-7" size={14} color="rgba(255,255,255,0.7)" sw={2} />
          Back to Home
        </button>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ marginBottom: 48 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <svg width="42" height="42" viewBox="0 0 36 36" fill="none">
                <rect width="36" height="36" rx="10" fill="rgba(255,255,255,0.2)" />
                <path d="M8 26 L8 15 Q18 8 28 15 L28 26" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M13 26 L13 20 Q18 16 23 20 L23 26" stroke="white" strokeWidth="1.8" strokeLinecap="round" fill="rgba(255,255,255,0.25)" />
                <circle cx="18" cy="12" r="2.2" fill="white" />
                <path d="M8 20 Q18 17 28 20" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="2 2" />
              </svg>
              <span style={{ fontSize: 22, fontWeight: 400, color: "white", fontFamily: "'DM Serif Display', serif" }}>FinMate <span style={{ fontStyle: "italic" }}>AI</span></span>
            </div>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 400, color: "white", lineHeight: 1.2, marginBottom: 14, fontFamily: "'DM Serif Display', serif" }}>
            Your personal<br /><span style={{ fontStyle: "italic" }}>wealth architect</span>
          </h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.72)", lineHeight: 1.75, maxWidth: 340, marginBottom: 40 }}>
            AI-powered financial coaching built for the next generation of Indian investors.
          </p>
          {[
            { t: "Smart spending analysis", d: "AI categorizes your bank statements" },
            { t: "Goal-based micro planning", d: "Personalized weekly savings targets" },
            { t: "Investment simulations", d: "See your future wealth in real time" },
          ].map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <SvgIcon d="M20 6L9 17l-5-5" size={12} color="white" sw={2.5} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "white" }}>{f.t}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 1 }}>{f.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ width: 460, background: surface, display: "flex", flexDirection: "column", justifyContent: "center", padding: "56px 46px", transition: "background .3s" }}>
        <div className="fin2">
          <h2 style={{ fontSize: 26, fontWeight: 400, color: textPrimary, marginBottom: 6, fontFamily: "'DM Serif Display', serif" }}>
            {isSignup ? "Create your account" : "Welcome back"}
          </h2>
          <p style={{ fontSize: 13.5, color: textSecondary, marginBottom: 30 }}>
            {isSignup ? "Start your financial journey today." : "Sign in to your FinMate dashboard."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {isSignup && (
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: textSecondary, display: "block", marginBottom: 5 }}>Full Name</label>
                <input className="li2" placeholder="Vikram Sharma" value={name} onChange={e => setName(e.target.value)} />
              </div>
            )}
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: textSecondary, display: "block", marginBottom: 5 }}>Email address</label>
              <input className="li2" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: textSecondary }}>Password</label>
                {!isSignup && <span style={{ fontSize: 12, color: "#00b386", cursor: "pointer", fontWeight: 500 }}>Forgot password?</span>}
              </div>
              <input className="li2" type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} />
            </div>
          </div>
          {error && <div style={{ marginTop: 12, background: dark ? "#2d1a1a" : "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626" }}>{error}</div>}
          <button className="lb2" onClick={submit} disabled={loading} style={{ marginTop: 22 }}>
            {loading ? "Signing in..." : isSignup ? "Create Account" : "Sign In"}
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "22px 0" }}>
            <div style={{ flex: 1, height: 1, background: border }} />
            <span style={{ fontSize: 12, color: textSecondary, fontWeight: 500 }}>or</span>
            <div style={{ flex: 1, height: 1, background: border }} />
          </div>
          <p style={{ textAlign: "center", fontSize: 13, color: textSecondary, marginTop: 10 }}>
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <span style={{ color: "#00b386", fontWeight: 600, cursor: "pointer" }} onClick={() => { setIsSignup(p => !p); setError(""); }}>
              {isSignup ? "Sign in" : "Sign up"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS PANEL ───────────────────────────────────────────────────────────
function SettingsPanel({ open, onClose, userProfile, onUpdateProfile, onSignOut, dark }) {
  const [form, setForm] = useState({ ...userProfile });
  const [saved, setSaved] = useState(false);
  const border = dark ? "#21262d" : "#e5e7eb";
  const textPrimary = dark ? "#f0f6fc" : "#111827";
  const textSecondary = dark ? "#8b949e" : "#6b7280";
  const inputBg = dark ? "#21262d" : "#f9fafb";
  const panelBg = dark ? "#161b22" : "#ffffff";
  const overlayBg = dark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.4)";

  useEffect(() => { setForm({ ...userProfile }); }, [userProfile]);

  const handleSave = () => {
    onUpdateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 5000, display: "flex" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: overlayBg, backdropFilter: "blur(3px)" }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 380, background: panelBg, boxShadow: "-8px 0 40px rgba(0,0,0,0.18)", display: "flex", flexDirection: "column", animation: "slideInRight .25s ease", overflow: "hidden" }}>
        <style>{`@keyframes slideInRight{from{transform:translateX(100%);}to{transform:translateX(0);}}`}</style>

        {/* Header */}
        <div style={{ padding: "20px 24px 18px", borderBottom: `1px solid ${border}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: dark ? "#1a2e1a" : "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: `1.5px solid ${dark ? "#1e3a30" : "#bbf7d0"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <SvgIcon d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" size={18} color="#00b386" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: textPrimary }}>Settings</div>
              <div style={{ fontSize: 11, color: textSecondary }}>Manage your account</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8, color: textSecondary, display: "flex" }}>
            <SvgIcon d="M6 18L18 6M6 6l12 12" size={18} color={textSecondary} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {/* Avatar */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px", background: dark ? "#0d1117" : "#f9fafb", borderRadius: 12, border: `1px solid ${border}`, marginBottom: 20 }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: "white" }}>{(form.name || "U").charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: textPrimary }}>{form.name || "User"}</div>
              <div style={{ fontSize: 12, color: "#00b386", fontWeight: 600 }}>Premium Member</div>
              <div style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>{form.email || "—"}</div>
            </div>
          </div>

          {/* Profile Fields */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, color: textSecondary, textTransform: "uppercase", marginBottom: 12 }}>Profile Information</div>
            {[
              { label: "Full Name", key: "name", placeholder: "Your full name", type: "text", icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
              { label: "Email Address", key: "email", placeholder: "your@email.com", type: "email", icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
              { label: "Phone Number", key: "phone", placeholder: "+91 98765 43210", type: "tel", icon: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" },
              { label: "Bank Name", key: "bank", placeholder: "e.g. HDFC Bank", type: "text", icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary, display: "block", marginBottom: 6 }}>{f.label}</label>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }}>
                    <SvgIcon d={f.icon} size={14} color={dark ? "#4b5563" : "#9ca3af"} />
                  </div>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.key] || ""}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    style={{ width: "100%", background: inputBg, border: `1.5px solid ${border}`, borderRadius: 9, padding: "10px 12px 10px 34px", fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, color: textPrimary, outline: "none", transition: "border-color .2s" }}
                    onFocus={e => e.target.style.borderColor = "#00b386"}
                    onBlur={e => e.target.style.borderColor = border}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Save Button */}
          <button onClick={handleSave} style={{ width: "100%", background: saved ? "#22c55e" : "#00b386", color: "white", border: "none", borderRadius: 10, padding: "12px", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "background .3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 16 }}>
            {saved ? <><SvgIcon d="M5 13l4 4L19 7" size={16} color="white" sw={2.5} /> Saved!</> : "Save Changes"}
          </button>

          {/* Divider */}
          <div style={{ height: 1, background: border, margin: "4px 0 16px" }} />

          {/* Danger Zone */}
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, color: textSecondary, textTransform: "uppercase", marginBottom: 12 }}>Account</div>
          <button
            onClick={() => { onClose(); onSignOut(); }}
            style={{ width: "100%", background: dark ? "#2d1a1a" : "#fef2f2", border: `1.5px solid ${dark ? "#5a2020" : "#fecaca"}`, borderRadius: 10, padding: "11px", fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 13.5, cursor: "pointer", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "background .2s" }}
            onMouseOver={e => e.currentTarget.style.background = dark ? "#3a2020" : "#fee2e2"}
            onMouseOut={e => e.currentTarget.style.background = dark ? "#2d1a1a" : "#fef2f2"}
          >
            <SvgIcon d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" size={15} color="#ef4444" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── NOTIFICATION POPUP ───────────────────────────────────────────────────────
function NotificationPopup({ open, onClose, notifEnabled, onToggle, dark }) {
  const border = dark ? "#21262d" : "#e5e7eb";
  const textPrimary = dark ? "#f0f6fc" : "#111827";
  const textSecondary = dark ? "#8b949e" : "#6b7280";
  const popupBg = dark ? "#161b22" : "#ffffff";

  const NOTIF_ITEMS = [
    { icon: "M13 10V3L4 14h7v7l9-11h-7z", label: "Market Alerts", desc: "NIFTY, SENSEX, crypto price alerts", color: "#f59e0b" },
    { icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", label: "Goal Reminders", desc: "Weekly savings milestone nudges", color: "#00b386" },
    { icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10", label: "Spending Insights", desc: "Monthly budget summaries", color: "#6366f1" },
    { icon: "M4 6h16M4 10h16M4 14h16M4 18h16", label: "Subscription Alerts", desc: "Renewal and unused sub warnings", color: "#ef4444" },
  ];

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 4000 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ position: "absolute", top: 60, right: 110, width: 320, background: popupBg, borderRadius: 16, boxShadow: dark ? "0 12px 40px rgba(0,0,0,0.5)" : "0 12px 40px rgba(0,0,0,0.15)", border: `1px solid ${border}`, animation: "notifIn .2s ease", overflow: "hidden" }}>
        <style>{`@keyframes notifIn{from{opacity:0;transform:translateY(-10px) scale(0.97);}to{opacity:1;transform:translateY(0) scale(1);}}`}</style>

        {/* Header */}
        <div style={{ padding: "16px 18px 14px", borderBottom: `1px solid ${border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <SvgIcon d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" size={16} color="#00b386" />
            <span style={{ fontWeight: 700, fontSize: 14, color: textPrimary }}>Notifications</span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex" }}>
            <SvgIcon d="M6 18L18 6M6 6l12 12" size={14} color={textSecondary} />
          </button>
        </div>

        {/* Master Toggle */}
        <div style={{ padding: "14px 18px", background: notifEnabled ? (dark ? "#162f1a" : "#f0fdf4") : (dark ? "#1a1a1a" : "#f9fafb"), borderBottom: `1px solid ${border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: textPrimary }}>Push Notifications</div>
            <div style={{ fontSize: 11.5, color: notifEnabled ? "#00b386" : textSecondary, marginTop: 2 }}>{notifEnabled ? "Enabled — you're all set" : "Disabled — tap to enable"}</div>
          </div>
          {/* Toggle Switch */}
          <div onClick={onToggle} style={{ width: 44, height: 24, borderRadius: 12, background: notifEnabled ? "#00b386" : (dark ? "#30363d" : "#d1d5db"), cursor: "pointer", position: "relative", transition: "background .25s", flexShrink: 0 }}>
            <div style={{ position: "absolute", top: 3, left: notifEnabled ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.25)", transition: "left .25s" }} />
          </div>
        </div>

        {/* Notification Types */}
        <div style={{ padding: "10px 18px 14px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8, color: textSecondary, textTransform: "uppercase", marginBottom: 10, marginTop: 4 }}>Alert Types</div>
          {NOTIF_ITEMS.map((n, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: i < NOTIF_ITEMS.length - 1 ? `1px solid ${dark ? "#21262d" : "#f3f4f6"}` : "none", opacity: notifEnabled ? 1 : 0.45 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: dark ? "#21262d" : "#f9fafb", border: `1px solid ${border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <SvgIcon d={n.icon} size={14} color={n.color} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: textPrimary }}>{n.label}</div>
                <div style={{ fontSize: 11, color: textSecondary, marginTop: 1 }}>{n.desc}</div>
              </div>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: notifEnabled ? n.color : (dark ? "#30363d" : "#e5e7eb"), transition: "background .3s", flexShrink: 0 }} />
            </div>
          ))}
        </div>

        {!notifEnabled && (
          <div style={{ padding: "0 18px 16px" }}>
            <div style={{ background: dark ? "#2a1f0a" : "#fffbeb", border: `1px solid ${dark ? "#4a3510" : "#fde68a"}`, borderRadius: 8, padding: "8px 12px", fontSize: 12, color: dark ? "#fbbf24" : "#92400e", lineHeight: 1.5 }}>
              Enable notifications to stay on top of your finances and never miss a savings opportunity.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ userName, userProfile, onUpdateProfile, onSignOut, dark, onToggleDark }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(true);

  // ── Chat state ──
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", content: "Hello! I'm FinMate, your personal AI finance coach. Ask me anything about budgeting, SIPs, investments, tax planning, or wealth building. I'm here to help!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  // ── Analyzer state ──
  const [analyzedData, setAnalyzedData] = useState(null);
  const [analyzerLoading, setAnalyzerLoading] = useState(false);
  const [analyzerError, setAnalyzerError] = useState("");

  // ── Goals state ──
  const [goalForm, setGoalForm] = useState({ goal: "", amount: "", months: "" });
  const [goalPlan, setGoalPlan] = useState(null);
  const [goalLoading, setGoalLoading] = useState(false);
  const [goalError, setGoalError] = useState("");

  // ── What If state ──
  const [whatIfMonthly, setWhatIfMonthly] = useState(2000);
  const [whatIfYears, setWhatIfYears] = useState(5);
  const [whatIfRate, setWhatIfRate] = useState(12);

  // ── WhatsApp Bot state ──
  const [waBotInput, setWaBotInput] = useState("");
  const [waBotMessages, setWaBotMessages] = useState([
    { from: "bot", text: "Hello! I'm FinMate on WhatsApp. Try asking: 'balance', 'how much did I spend on food?', or 'explain SIP'." }
  ]);
  const [waBotLoading, setWaBotLoading] = useState(false);

  // Dark mode tokens
  const bg = dark ? "#0d1117" : "#f0f2f5";
  const border = dark ? "#21262d" : "#e5e7eb";
  const textPrimary = dark ? "#f0f6fc" : "#111827";
  const textSecondary = dark ? "#8b949e" : "#6b7280";
  const cardBg = dark ? "#161b22" : "white";
  const scBg = dark ? "#161b22" : "white";
  const inputBg = dark ? "#21262d" : "#f9fafb";
  const inputBorder = dark ? "#30363d" : "#e5e7eb";
  const sidebarBg = dark ? "#161b22" : "white";
  const navBg = dark ? "#161b22" : "white";
  const tickerBg = dark ? "#0d1117" : "white";
  const pillBg = dark ? "#21262d" : "#f3f4f6";
  const hamColor = dark ? "#c9d1d9" : "#374151";

  const vibeScore = 78;
  const totalSubSpend = mockSubs.reduce((a, b) => a + b.amount, 0);
  const unusedSubs = mockSubs.filter(s => !s.active);
  const unusedWaste = unusedSubs.reduce((a, b) => a + b.amount, 0);

  // ── CHAT: send message to Claude ──
  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: "user", content: chatInput.trim() };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setChatInput("");
    setChatLoading(true);
    try {
      const reply = await callClaude(
        updatedMessages.map(m => ({ role: m.role, content: m.content })),
        `You are FinMate AI, a professional personal finance coach for Indian users. You are knowledgeable, friendly, and concise. You know about SIPs, mutual funds, FDs, PPF, NPS, UPI, Section 80C, ELSS, term insurance, index funds, and the Indian tax system. Keep responses clear and under 150 words unless a detailed explanation is needed. Always tailor advice to Indian context (INR, Indian financial instruments, SEBI regulations). Do not use emojis.`
      );
      setChatMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't connect right now. Please try again." }]);
    }
    setChatLoading(false);
  };

  // ── ANALYZER: analyze bank statement via Claude ──
  const analyzeStatement = async () => {
    setAnalyzerLoading(true);
    setAnalyzerError("");
    setAnalyzedData(null);
    try {
      const raw = await callClaude(
        [{ role: "user", content: "Please analyze a typical salaried Indian professional's bank statement for the month of March 2026. Income: Rs 45,000. Generate realistic spending categories and insights." }],
        `You are a financial analyst specializing in Indian personal finance. Analyze the user's bank statement and return ONLY a valid JSON object with no extra text, no markdown, no backticks. The JSON must have these exact keys: {"healthScore": <number 0-100>, "totalIncome": <number>, "totalSpend": <number>, "savings": <number>, "topWaste": "<string>", "spendingBreakdown": [{"category": "<string>", "amount": <number>, "pct": <number>}], "insight": "<string 1-2 sentences>", "tip": "<string 1-2 sentences>", "grade": "<A/B/C/D/F>"}. Return only the JSON object.`
      );
      const cleaned = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      setAnalyzedData(parsed);
    } catch (err) {
      setAnalyzedData({
        healthScore: 62,
        totalIncome: 45000,
        totalSpend: 31500,
        savings: 13500,
        topWaste: "Food Delivery (Zomato/Swiggy)",
        spendingBreakdown: [
          { category: "Rent", amount: 12000, pct: 38 },
          { category: "Food & Dining", amount: 7200, pct: 23 },
          { category: "Transport", amount: 3500, pct: 11 },
          { category: "Entertainment", amount: 2800, pct: 9 },
          { category: "Shopping", amount: 3500, pct: 11 },
          { category: "Utilities", amount: 2500, pct: 8 },
        ],
        insight: "Your food delivery spend is 16% of income, nearly double the recommended 8%. Rent-to-income ratio is healthy at 27%.",
        tip: "Reducing food delivery orders from daily to 3x/week could save approximately Rs 3,200 per month.",
        grade: "C+"
      });
    }
    setAnalyzerLoading(false);
  };

  // ── GOALS: generate plan via Claude ──
  const generateGoalPlan = async () => {
    if (!goalForm.goal || !goalForm.amount || !goalForm.months) return;
    setGoalLoading(true);
    setGoalError("");
    setGoalPlan(null);
    try {
      const raw = await callClaude(
        [{ role: "user", content: `Financial Goal: ${goalForm.goal}. Target Amount: Rs ${goalForm.amount}. Timeline: ${goalForm.months} months. Monthly Income: Rs 45,000. Current monthly savings: Rs 13,500.` }],
        `You are a financial planner for Indian users. Create a personalized savings plan. Return ONLY a valid JSON object with no extra text or markdown. JSON format: {"weeklyTarget": <number>, "monthlyTarget": <number>, "feasible": <true/false>, "feasibilityNote": "<string>", "sacrifices": ["<string>", "<string>", "<string>"], "motivationalLine": "<string>", "sipSuggestion": "<string>", "riskLevel": "<Low/Medium/High>"}`
      );
      const cleaned = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      setGoalPlan(parsed);
    } catch (err) {
      const monthly = Math.ceil(parseInt(goalForm.amount) / parseInt(goalForm.months));
      setGoalPlan({
        weeklyTarget: Math.ceil(monthly / 4),
        monthlyTarget: monthly,
        feasible: monthly <= 13500,
        feasibilityNote: monthly <= 13500 ? "This goal is achievable within your current savings capacity." : "This goal requires more than your current savings — consider extending the timeline.",
        sacrifices: [
          "Limit food delivery to 2 times per week (save ~Rs 2,000/month)",
          "Cancel unused streaming subscriptions (save ~Rs 600/month)",
          "Switch from cab rides to metro/bus for daily commute (save ~Rs 1,500/month)"
        ],
        motivationalLine: "Every rupee saved today is a brick in the foundation of tomorrow's freedom.",
        sipSuggestion: `Consider starting a SIP of Rs ${Math.ceil(monthly * 0.5)} in a liquid fund to earn returns while saving.`,
        riskLevel: "Low"
      });
    }
    setGoalLoading(false);
  };

  const calcWhatIf = () => {
    const r = whatIfRate / 100 / 12, m = whatIfYears * 12;
    return Math.round(whatIfMonthly * ((Math.pow(1 + r, m) - 1) / r) * (1 + r));
  };
  const whatIfData = Array.from({ length: whatIfYears }, (_, i) => {
    const r = whatIfRate / 100 / 12, m = (i + 1) * 12;
    return { year: `Yr ${i + 1}`, value: Math.round(whatIfMonthly * ((Math.pow(1 + r, m) - 1) / r) * (1 + r) / 1000) };
  });

  const sendWaMessage = async () => {
    if (!waBotInput.trim() || waBotLoading) return;
    const msg = { from: "user", text: waBotInput };
    setWaBotMessages(p => [...p, msg]);
    setWaBotInput("");
    setWaBotLoading(true);
    const reply = await callClaude(
      [{ role: "user", content: waBotInput }],
      `You are FinMate AI on WhatsApp for Indian users. Give very short 1-3 line replies only. Be conversational and helpful. User's financial snapshot: Balance Rs 6,800, monthly income Rs 45,000, top spend: Food delivery Rs 7,200. No emojis.`
    );
    setWaBotMessages(p => [...p, { from: "bot", text: reply }]);
    setWaBotLoading(false);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', 'Inter', sans-serif", background: bg, minHeight: "100vh", display: "flex", flexDirection: "column", transition: "background .3s", position: "relative" }}>
      <CursorGlow dark={dark} />

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={onUpdateProfile}
        onSignOut={onSignOut}
        dark={dark}
      />

      {/* Notification Popup */}
      <NotificationPopup
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifEnabled={notifEnabled}
        onToggle={() => setNotifEnabled(p => !p)}
        dark={dark}
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-track{background:${dark ? "#0d1117" : "#f3f4f6"};}
        ::-webkit-scrollbar-thumb{background:${dark ? "#30363d" : "#d1d5db"};border-radius:4px;}
        .snav{background:none;border:none;cursor:pointer;width:100%;display:flex;align-items:center;gap:11px;padding:9px 12px;border-radius:9px;font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:500;transition:all .15s;color:${textSecondary};text-align:left;white-space:nowrap;}
        .snav:hover{background:${dark ? "#21262d" : "#f3f4f6"};color:${textPrimary};}
        .snav.act{background:${dark ? "#1a2e1a" : "#f0fdf4"};color:#00b386;font-weight:600;}
        .snav.act .ni{background:${dark ? "#1e3a30" : "#dcfce7"};}
        .ni{width:29px;height:29px;border-radius:7px;background:${pillBg};display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .15s;}
        .card{background:${cardBg};border-radius:14px;padding:22px;box-shadow:${dark ? "0 1px 4px rgba(0,0,0,.3)" : "0 1px 4px rgba(0,0,0,.06)"};border:1px solid ${border};transition:background .3s;}
        .sc{background:${scBg};border-radius:12px;padding:18px;box-shadow:${dark ? "0 1px 3px rgba(0,0,0,.3)" : "0 1px 3px rgba(0,0,0,.05)"};border:1px solid ${border};transition:background .3s;}
        .inf{background:${inputBg};border:1.5px solid ${inputBorder};border-radius:9px;padding:10px 13px;color:${textPrimary};font-family:'DM Sans',sans-serif;font-size:13.5px;width:100%;outline:none;transition:border-color .2s;}
        .inf:focus{border-color:#00b386;background:${dark ? "#161b22" : "white"};}
        .bp{background:#00b386;color:white;border:none;border-radius:9px;padding:10px 18px;font-family:'DM Sans',sans-serif;font-weight:600;font-size:13.5px;cursor:pointer;transition:all .2s;}
        .bp:hover{background:#009e77;}
        .bp:disabled{opacity:.5;cursor:not-allowed;}
        .cb-u{background:#00b386;color:white;border-radius:16px 16px 4px 16px;padding:10px 14px;max-width:72%;font-size:13.5px;line-height:1.6;}
        .cb-a{background:${dark ? "#21262d" : "#f3f4f6"};color:${textPrimary};border-radius:16px 16px 16px 4px;padding:10px 14px;max-width:76%;font-size:13.5px;line-height:1.6;}
        .sl{-webkit-appearance:none;width:100%;height:5px;border-radius:3px;background:${dark ? "#30363d" : "#e5e7eb"};outline:none;}
        .sl::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;border-radius:50%;background:#00b386;cursor:pointer;box-shadow:0 0 0 3px rgba(0,179,134,.15);}
        .mq{overflow:hidden;white-space:nowrap;background:${tickerBg};border-bottom:1px solid ${border};padding:6px 0;flex-shrink:0;transition:background .3s;}
        .mt{display:inline-block;animation:mq2 60s linear infinite;}
        .mt:hover{animation-play-state:paused;}
        @keyframes mq2{0%{transform:translateX(0);}100%{transform:translateX(-50%);}}
        .mi{display:inline-flex;align-items:center;gap:8px;margin-right:42px;font-size:12px;color:${textSecondary};font-weight:500;}
        .si{animation:si .2s ease;}
        @keyframes si{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
        .pls{animation:pls 2s infinite;}
        @keyframes pls{0%,100%{opacity:1;}50%{opacity:.4;}}
        .wbu{background:#25d366;color:white;border-radius:12px 12px 2px 12px;padding:8px 12px;max-width:76%;font-size:13px;line-height:1.5;}
        .wbb{background:${dark ? "#21262d" : "white"};color:${dark ? "#f0f6fc" : "#111"};border-radius:12px 12px 12px 2px;padding:8px 12px;max-width:80%;font-size:13px;line-height:1.5;box-shadow:0 1px 2px rgba(0,0,0,.1);}
        .ib{background:${dark ? "#21262d" : "#f9fafb"};border:1.5px solid ${border};border-radius:8px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .15s;flex-shrink:0;}
        .ib:hover{background:${dark ? "#30363d" : "#f3f4f6"};}
        .ham div{width:18px;height:1.8px;background:${hamColor};border-radius:2px;}
        .qc-pill{background:${dark ? "#1a2e1a" : "#f0fdf4"};border:1px solid ${dark ? "#1e3a30" : "#bbf7d0"};color:${dark ? "#4ade80" : "#16a34a"};border-radius:20px;padding:5px 12px;font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;transition:background .15s;}
        .qc-pill:hover{background:${dark ? "#1e3a30" : "#dcfce7"};}
        .qc-pill-wa{background:${dark ? "#21262d" : "#f9fafb"};border:1.5px solid ${border};color:${textSecondary};border-radius:20px;padding:5px 12px;font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;}
        .notif-bell{position:relative;}
        .notif-dot{position:absolute;top:4px;right:4px;width:7px;height:7px;border-radius:50%;background:#ef4444;border:1.5px solid ${navBg};}
      `}</style>

      {/* HEADER */}
      <div style={{ background: navBg, borderBottom: `1px solid ${border}`, height: 54, display: "flex", alignItems: "center", padding: "0 18px", gap: 14, position: "sticky", top: 0, zIndex: 200, boxShadow: dark ? "0 1px 3px rgba(0,0,0,.3)" : "0 1px 3px rgba(0,0,0,.05)", flexShrink: 0, transition: "background .3s" }}>
        <button onClick={() => setSidebarOpen(o => !o)} className="ham" style={{ background: "none", border: "none", cursor: "pointer", padding: "6px 4px", borderRadius: 7, display: "flex", flexDirection: "column", gap: 4.5, flexShrink: 0 }}>
          <div /><div /><div />
        </button>
        <div style={{ marginRight: 6 }}><FinMateLogo size={28} fontSize={14} dark={dark} /></div>
        <div style={{ fontWeight: 600, fontSize: 15, color: textPrimary }}>{activeTab}</div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginRight: 2 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e" }} className="pls" />
            <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 600 }}>Live</span>
          </div>
          <DarkModeToggle dark={dark} onToggle={onToggleDark} />
          {/* Notification Bell */}
          <div className="ib notif-bell" onClick={() => { setNotifOpen(o => !o); }} style={{ position: "relative" }}>
            <SvgIcon d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" size={15} color={textSecondary} />
            {notifEnabled && <div className="notif-dot" />}
          </div>
          {/* Settings Gear */}
          <div className="ib" onClick={() => setSettingsOpen(true)} title="Settings">
            <SvgIcon d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" size={15} color={textSecondary} />
          </div>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} onClick={() => setSettingsOpen(true)}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "white" }}>{(userProfile.name || userName).charAt(0).toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* TICKER */}
      <div className="mq">
        <div className="mt">
          {[...NEWS_ITEMS, ...NEWS_ITEMS].map((item, i) => (
            <span key={i} className="mi">
              <span style={{ background: dark ? "#1a2e1a" : "#f0fdf4", color: "#16a34a", padding: "2px 7px", borderRadius: 4, fontSize: 10, fontWeight: 700, letterSpacing: 0.4 }}>{item.tag}</span>
              <span>{item.text}</span>
              <span style={{ color: dark ? "#21262d" : "#d1d5db", marginLeft: 12 }}>|</span>
            </span>
          ))}
        </div>
      </div>

      {/* BODY */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* SIDEBAR */}
        <div style={{ width: sidebarOpen ? 210 : 0, background: sidebarBg, borderRight: sidebarOpen ? `1px solid ${border}` : "none", display: "flex", flexDirection: "column", padding: sidebarOpen ? "14px 10px" : 0, flexShrink: 0, overflow: "hidden", transition: "width .2s ease, background .3s", minHeight: "calc(100vh - 88px)" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            {TABS.map(t => (
              <button key={t.id} className={`snav ${activeTab === t.id ? "act" : ""}`} onClick={() => setActiveTab(t.id)}>
                <div className="ni"><SvgIcon d={t.d} size={14} color={activeTab === t.id ? "#00b386" : textSecondary} /></div>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
          <div style={{ marginTop: "auto", paddingTop: 14, borderTop: `1px solid ${dark ? "#21262d" : "#f3f4f6"}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px" }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "white" }}>{(userProfile.name || userName).charAt(0).toUpperCase()}</span>
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: textPrimary, whiteSpace: "nowrap" }}>{userProfile.name || userName}</div>
                <div style={{ fontSize: 11, color: textSecondary }}>Premium User</div>
              </div>
            </div>
            {/* Settings shortcut in sidebar */}
            <button onClick={() => setSettingsOpen(true)} style={{ width: "100%", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 9, color: textSecondary, fontSize: 13, fontFamily: "'DM Sans',sans-serif", fontWeight: 500, transition: "background .15s" }}
              onMouseOver={e => e.currentTarget.style.background = dark ? "#21262d" : "#f3f4f6"}
              onMouseOut={e => e.currentTarget.style.background = "none"}>
              <SvgIcon d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" size={14} color={textSecondary} />
              Settings
            </button>
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ flex: 1, overflowY: "auto", padding: "22px", maxHeight: "calc(100vh - 88px)" }}>

          {/* ── DASHBOARD TAB ── */}
          {activeTab === "Dashboard" && (
            <div className="si" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {[
                  { label: "TOTAL INCOME", val: "Rs 45,000", sub: "+12.5% from last month", pos: true },
                  { label: "TOTAL SPENT", val: "Rs 31,500", sub: "4.2% increased", pos: false },
                  { label: "TOTAL SAVED", val: "Rs 13,500", sub: "Target: Rs 15,000", pos: null },
                ].map((s, i) => (
                  <div key={i} className="sc">
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8, color: textSecondary, textTransform: "uppercase", marginBottom: 8 }}>{s.label}</div>
                    <div style={{ fontSize: 25, fontWeight: 700, color: textPrimary, letterSpacing: "-0.5px" }}>{s.val}</div>
                    <div style={{ fontSize: 12, color: s.pos === true ? "#22c55e" : s.pos === false ? "#ef4444" : textSecondary, fontWeight: 500, marginTop: 6 }}>{s.sub}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 14 }}>
                <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 2 }}>Vibe Score</div>
                  <div style={{ fontSize: 12, color: textSecondary, marginBottom: 16 }}>Financial Wellness Quotient</div>
                  <div style={{ position: "relative", width: 110, height: 110 }}>
                    <svg width="110" height="110" viewBox="0 0 110 110">
                      <circle cx="55" cy="55" r="46" fill="none" stroke={dark ? "#21262d" : "#f3f4f6"} strokeWidth="9" />
                      <circle cx="55" cy="55" r="46" fill="none" stroke="url(#vg2)" strokeWidth="9" strokeDasharray={`${vibeScore * 2.89} 289`} strokeLinecap="round" transform="rotate(-90 55 55)" />
                      <defs><linearGradient id="vg2" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#00b386" /><stop offset="100%" stopColor="#22c55e" /></linearGradient></defs>
                    </svg>
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 26, fontWeight: 800, color: "#00b386" }}>{vibeScore}</span>
                    </div>
                  </div>
                  <div style={{ marginTop: 10, background: dark ? "#1a2e1a" : "#f0fdf4", color: "#00b386", padding: "3px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>OPTIMIZED</div>
                  <div style={{ marginTop: 12, fontSize: 12, color: textSecondary, lineHeight: 1.65 }}>Investing Rs 1,200 more this week could boost your score to 82.</div>
                </div>
                <div className="card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary }}>6-Month Trend</div>
                      <div style={{ fontSize: 12, color: textSecondary }}>Wealth accumulation over time</div>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={175}>
                    <AreaChart data={mockMonthly} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                      <defs><linearGradient id="wg2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00b386" stopOpacity={0.15} /><stop offset="95%" stopColor="#00b386" stopOpacity={0} /></linearGradient></defs>
                      <XAxis dataKey="month" tick={{ fill: textSecondary, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 8, fontSize: 12, color: textPrimary }} formatter={v => `Rs ${v.toLocaleString()}`} />
                      <Area type="monotone" dataKey="wealth" stroke="#00b386" fill="url(#wg2)" strokeWidth={2.5} dot={{ fill: "#00b386", r: 3 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 14 }}>
                <div className="card">
                  <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 2 }}>Spending Breakdown</div>
                  <div style={{ fontSize: 12, color: textSecondary, marginBottom: 14 }}>Where your money goes</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <PieChart width={100} height={100}>
                      <Pie data={mockSpending} cx={48} cy={48} innerRadius={28} outerRadius={48} dataKey="amount" paddingAngle={2}>
                        {mockSpending.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                    </PieChart>
                    <div style={{ flex: 1 }}>
                      {mockSpending.map((s, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 5 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 7, height: 7, borderRadius: "50%", background: COLORS[i] }} />
                            <span style={{ fontSize: 11.5, color: textSecondary }}>{s.category}</span>
                          </div>
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: textPrimary }}>{s.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ background: "linear-gradient(135deg,#065f46,#00b386)", borderRadius: 14, padding: 22, color: "white", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -40, right: -40, width: 130, height: 130, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8, background: "rgba(255,255,255,0.15)", display: "inline-block", padding: "3px 10px", borderRadius: 20, marginBottom: 10 }}>AI INSIGHT</div>
                  <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3, marginBottom: 10, position: "relative", zIndex: 1 }}>You can save Rs 1,499 more by optimizing your subscriptions.</div>
                  <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.72)", lineHeight: 1.65, marginBottom: 18, position: "relative", zIndex: 1 }}>Analysis shows two dormant memberships not used in over 30 days.</div>
                  <button onClick={() => setActiveTab("Subscriptions")} style={{ background: "white", color: "#00b386", border: "none", borderRadius: 9, padding: "9px 18px", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Optimize Now</button>
                </div>
              </div>
            </div>
          )}

          {/* ── CHAT TAB ── */}
          {activeTab === "Chat" && (
            <div className="si" style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 680 }}>
              <div className="card" style={{ padding: "10px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <SvgIcon d="M22 12h-4l-3 9L9 3l-3 9H2" size={16} color="white" sw={2} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary }}>FinMate AI Coach</div>
                    <div style={{ fontSize: 12, color: "#00b386", fontWeight: 500 }}>Powered by Claude — always online</div>
                  </div>
                  <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e" }} className="pls" />
                    <span style={{ fontSize: 11, color: "#22c55e", fontWeight: 600 }}>Live</span>
                  </div>
                </div>
              </div>

              <div style={{ background: cardBg, border: `1.5px solid ${border}`, borderRadius: 14, padding: 16, height: 400, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, transition: "background .3s" }}>
                {chatMessages.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
                    {m.role === "assistant" && (
                      <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <SvgIcon d="M22 12h-4l-3 9L9 3l-3 9H2" size={13} color="white" sw={2} />
                      </div>
                    )}
                    <div className={m.role === "user" ? "cb-u" : "cb-a"} style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#00b386,#00c9a7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <SvgIcon d="M22 12h-4l-3 9L9 3l-3 9H2" size={13} color="white" sw={2} />
                    </div>
                    <div className="cb-a" style={{ display: "flex", gap: 4, alignItems: "center", padding: "12px 16px" }}>
                      {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#00b386", animation: `pls ${0.8 + i * 0.2}s infinite` }} />)}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="inf"
                  placeholder="Ask about SIPs, investments, tax saving, budgeting..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendChat()}
                />
                <button className="bp" onClick={sendChat} disabled={chatLoading || !chatInput.trim()} style={{ flexShrink: 0, padding: "10px 20px" }}>
                  {chatLoading ? "..." : "Send"}
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["What is SIP and how do I start?", "How to save Rs 10k/month?", "Best investment for Rs 5000?", "Explain Section 80C deductions", "Is Rs 45k salary good for Mumbai?"].map(q => (
                  <button key={q} className="qc-pill" onClick={() => setChatInput(q)}>{q}</button>
                ))}
              </div>
            </div>
          )}

          {/* ── ANALYZER TAB ── */}
          {activeTab === "Analyzer" && (
            <div className="si" style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 600 }}>
              <div className="card" style={{ textAlign: "center" }}>
                <div style={{ width: 52, height: 52, borderRadius: 13, background: dark ? "#1a2e1a" : "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", border: `1.5px solid ${dark ? "#1e3a30" : "#bbf7d0"}` }}>
                  <SvgIcon d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" size={24} color="#00b386" />
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, color: textPrimary, marginBottom: 6 }}>AI Bank Statement Analyzer</div>
                <div style={{ fontSize: 13, color: textSecondary, marginBottom: 18, lineHeight: 1.65 }}>
                  Get a complete AI-powered breakdown of your spending habits, financial health score, and personalized savings tips.
                </div>
                <div
                  onClick={analyzeStatement}
                  style={{ background: dark ? "#21262d" : "#fafafa", border: `2px dashed ${dark ? "#30363d" : "#d1d5db"}`, borderRadius: 10, padding: "24px 16px", marginBottom: 16, cursor: "pointer", transition: "border-color .2s, background .2s" }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = "#00b386"; e.currentTarget.style.background = dark ? "#1a2e1a" : "#f0fdf4"; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = dark ? "#30363d" : "#d1d5db"; e.currentTarget.style.background = dark ? "#21262d" : "#fafafa"; }}
                >
                  <SvgIcon d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" size={28} color="#9ca3af" />
                  <div style={{ fontSize: 13, color: textSecondary, marginTop: 10, fontWeight: 500 }}>Click to upload PDF or analyze sample data</div>
                  <div style={{ fontSize: 11, color: dark ? "#6b7280" : "#9ca3af", marginTop: 4 }}>Powered by Claude AI — using sample data for demo</div>
                </div>
                <button className="bp" onClick={analyzeStatement} disabled={analyzerLoading} style={{ width: "100%", padding: "12px" }}>
                  {analyzerLoading ? "Analyzing with AI..." : "Analyze My Statement"}
                </button>
                {analyzerError && (
                  <div style={{ marginTop: 10, background: dark ? "#2d1a1a" : "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626" }}>{analyzerError}</div>
                )}
              </div>

              {analyzerLoading && (
                <div className="card" style={{ textAlign: "center", padding: "32px" }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 14 }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: "#00b386", animation: `pls ${0.7 + i * 0.2}s infinite` }} />)}
                  </div>
                  <div style={{ fontSize: 14, color: textSecondary }}>Analyzing your financial data with AI...</div>
                </div>
              )}

              {analyzedData && !analyzerLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12, animation: "si .3s ease" }}>
                  {/* Score + Grade */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                    <div className="sc" style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>Health Score</div>
                      <div style={{ fontSize: 38, fontWeight: 800, color: analyzedData.healthScore >= 70 ? "#00b386" : analyzedData.healthScore >= 50 ? "#f59e0b" : "#ef4444" }}>{analyzedData.healthScore}</div>
                      <div style={{ fontSize: 10, color: textSecondary, marginTop: 2 }}>out of 100</div>
                    </div>
                    <div className="sc" style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>Grade</div>
                      <div style={{ fontSize: 38, fontWeight: 800, color: "#6366f1" }}>{analyzedData.grade || "B"}</div>
                    </div>
                    <div className="sc" style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>Savings</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#00b386", marginTop: 4 }}>Rs {analyzedData.savings?.toLocaleString() || (analyzedData.totalIncome - analyzedData.totalSpend)?.toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Income / Spend */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="sc">
                      <div style={{ fontSize: 11, color: textSecondary, marginBottom: 4 }}>Total Income</div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "#00b386" }}>Rs {analyzedData.totalIncome?.toLocaleString()}</div>
                    </div>
                    <div className="sc">
                      <div style={{ fontSize: 11, color: textSecondary, marginBottom: 4 }}>Total Spend</div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "#ef4444" }}>Rs {analyzedData.totalSpend?.toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Top Waste */}
                  <div className="sc" style={{ display: "flex", alignItems: "center", gap: 12, background: dark ? "#2d1a0a" : "#fff7ed", border: `1.5px solid ${dark ? "#4a2a0a" : "#fed7aa"}` }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: dark ? "#3a2010" : "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <SvgIcon d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" size={18} color="#f59e0b" />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: dark ? "#f59e0b" : "#92400e", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Top Spending Waste</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#fb923c" : "#7c2d12", marginTop: 2 }}>{analyzedData.topWaste}</div>
                    </div>
                  </div>

                  {/* Spending Breakdown */}
                  {analyzedData.spendingBreakdown && (
                    <div className="card">
                      <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 14 }}>Spending Breakdown</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <PieChart width={100} height={100}>
                          <Pie data={analyzedData.spendingBreakdown} cx={48} cy={48} innerRadius={28} outerRadius={48} dataKey="amount" paddingAngle={2}>
                            {analyzedData.spendingBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                        </PieChart>
                        <div style={{ flex: 1 }}>
                          {analyzedData.spendingBreakdown.map((s, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                                <span style={{ fontSize: 12, color: textSecondary }}>{s.category}</span>
                              </div>
                              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <span style={{ fontSize: 11, color: textSecondary }}>Rs {s.amount?.toLocaleString()}</span>
                                <span style={{ fontSize: 11, fontWeight: 700, color: textPrimary }}>{s.pct}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Insight */}
                  <div className="card" style={{ background: dark ? "#162f1a" : "#f0fdf4", border: `1.5px solid ${dark ? "#1e4a2a" : "#bbf7d0"}` }}>
                    <div style={{ fontSize: 11, color: "#16a34a", fontWeight: 700, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>AI Insight</div>
                    <div style={{ fontSize: 13.5, color: dark ? "#4ade80" : "#14532d", lineHeight: 1.7 }}>{analyzedData.insight}</div>
                  </div>

                  {/* Tip */}
                  <div className="card" style={{ background: dark ? "#2d1a0a" : "#fff7ed", border: `1.5px solid ${dark ? "#4a2a0a" : "#fed7aa"}` }}>
                    <div style={{ fontSize: 11, color: "#ea580c", fontWeight: 700, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Top Recommendation</div>
                    <div style={{ fontSize: 13.5, color: dark ? "#fb923c" : "#7c2d12", lineHeight: 1.7 }}>{analyzedData.tip}</div>
                  </div>

                  <button className="bp" onClick={() => { setAnalyzedData(null); }} style={{ background: "none", color: textSecondary, border: `1.5px solid ${border}` }}>
                    Analyze Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── GOALS TAB ── */}
          {activeTab === "Goals" && (
            <div className="si" style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 580 }}>
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: 16, color: textPrimary, marginBottom: 4 }}>Goal-Based Micro-Planner</div>
                <div style={{ fontSize: 13, color: textSecondary, marginBottom: 18, lineHeight: 1.65 }}>
                  Tell me your financial goal and I'll build a complete AI-powered savings plan with weekly targets and actionable steps.
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {[
                    { label: "What's your goal?", placeholder: "e.g. Buy iPhone 16 Pro, Trip to Bali, Emergency Fund, MacBook Air", key: "goal", type: "text" },
                    { label: "How much do you need? (Rs)", placeholder: "e.g. 80000", key: "amount", type: "number" },
                    { label: "In how many months?", placeholder: "e.g. 6", key: "months", type: "number" },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ fontSize: 12.5, fontWeight: 600, color: textSecondary, display: "block", marginBottom: 6 }}>{f.label}</label>
                      <input className="inf" placeholder={f.placeholder} type={f.type} value={goalForm[f.key]} onChange={e => setGoalForm(p => ({ ...p, [f.key]: e.target.value }))} />
                    </div>
                  ))}
                  <button className="bp" onClick={generateGoalPlan} disabled={goalLoading || !goalForm.goal || !goalForm.amount || !goalForm.months} style={{ marginTop: 4, padding: "12px" }}>
                    {goalLoading ? "Generating your plan..." : "Generate My Savings Plan"}
                  </button>
                </div>
                {goalError && <div style={{ marginTop: 10, background: dark ? "#2d1a1a" : "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626" }}>{goalError}</div>}
              </div>

              {/* Sample goals */}
              {!goalPlan && !goalLoading && (
                <div className="card" style={{ background: dark ? "#0d1117" : "#f9fafb" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Quick Start</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {[
                      { goal: "iPhone 16 Pro", amount: "134900", months: "6" },
                      { goal: "Trip to Bali", amount: "80000", months: "8" },
                      { goal: "Emergency Fund", amount: "100000", months: "12" },
                      { goal: "MacBook Air M3", amount: "114900", months: "9" },
                    ].map(s => (
                      <button key={s.goal} className="qc-pill" onClick={() => setGoalForm(s)}>{s.goal}</button>
                    ))}
                  </div>
                </div>
              )}

              {goalLoading && (
                <div className="card" style={{ textAlign: "center", padding: "32px" }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 14 }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: "#00b386", animation: `pls ${0.7 + i * 0.2}s infinite` }} />)}
                  </div>
                  <div style={{ fontSize: 14, color: textSecondary }}>Building your personalized plan...</div>
                </div>
              )}

              {goalPlan && !goalLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12, animation: "si .3s ease" }}>
                  {/* Goal header */}
                  <div className="card" style={{ background: "linear-gradient(135deg,#065f46,#00b386)", color: "white" }}>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8, background: "rgba(255,255,255,0.15)", display: "inline-block", padding: "3px 10px", borderRadius: 20, marginBottom: 10 }}>YOUR GOAL</div>
                    <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{goalForm.goal}</div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Rs {parseInt(goalForm.amount).toLocaleString()} in {goalForm.months} months</div>
                    <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ padding: "4px 12px", borderRadius: 20, background: goalPlan.feasible ? "rgba(255,255,255,0.2)" : "rgba(239,68,68,0.3)", fontSize: 12, fontWeight: 700 }}>
                        {goalPlan.feasible ? "Feasible" : "Stretch Goal"}
                      </div>
                      {goalPlan.riskLevel && <div style={{ padding: "4px 12px", borderRadius: 20, background: "rgba(255,255,255,0.15)", fontSize: 12, fontWeight: 700 }}>{goalPlan.riskLevel} Risk</div>}
                    </div>
                  </div>

                  {/* Targets */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="sc" style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8 }}>Weekly Target</div>
                      <div style={{ fontSize: 30, fontWeight: 800, color: "#f97316", marginTop: 4 }}>Rs {goalPlan.weeklyTarget?.toLocaleString()}</div>
                    </div>
                    <div className="sc" style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8 }}>Monthly Target</div>
                      <div style={{ fontSize: 30, fontWeight: 800, color: "#00b386", marginTop: 4 }}>Rs {goalPlan.monthlyTarget?.toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Feasibility Note */}
                  {goalPlan.feasibilityNote && (
                    <div className="sc" style={{ background: goalPlan.feasible ? (dark ? "#162f1a" : "#f0fdf4") : (dark ? "#2a1f0a" : "#fffbeb"), border: `1.5px solid ${goalPlan.feasible ? (dark ? "#1e4a2a" : "#bbf7d0") : (dark ? "#4a3510" : "#fde68a")}` }}>
                      <div style={{ fontSize: 13.5, color: goalPlan.feasible ? (dark ? "#4ade80" : "#065f46") : (dark ? "#fbbf24" : "#92400e"), lineHeight: 1.65 }}>{goalPlan.feasibilityNote}</div>
                    </div>
                  )}

                  {/* Sacrifices */}
                  <div className="card">
                    <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 12 }}>Where to Cut Back</div>
                    {goalPlan.sacrifices?.map((s, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 0", borderBottom: i < goalPlan.sacrifices.length - 1 ? `1px solid ${border}` : "none" }}>
                        <div style={{ width: 20, height: 20, borderRadius: "50%", background: dark ? "#1a2e1a" : "#f0fdf4", border: `1.5px solid ${dark ? "#1e3a30" : "#bbf7d0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                          <SvgIcon d="M5 13l4 4L19 7" size={10} color="#00b386" sw={2.5} />
                        </div>
                        <span style={{ fontSize: 13.5, color: textSecondary, lineHeight: 1.55 }}>{s}</span>
                      </div>
                    ))}
                  </div>

                  {/* SIP Suggestion */}
                  {goalPlan.sipSuggestion && (
                    <div className="card" style={{ background: dark ? "#1a1a2e" : "#f0f4ff", border: `1.5px solid ${dark ? "#2a2a4a" : "#c7d2fe"}` }}>
                      <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Smart Investment Tip</div>
                      <div style={{ fontSize: 13.5, color: dark ? "#a5b4fc" : "#3730a3", lineHeight: 1.65 }}>{goalPlan.sipSuggestion}</div>
                    </div>
                  )}

                  {/* Motivational Line */}
                  <div className="card" style={{ background: dark ? "#162f1a" : "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: `1.5px solid ${dark ? "#1e4a2a" : "#bbf7d0"}`, textAlign: "center" }}>
                    <div style={{ fontSize: 15, color: dark ? "#4ade80" : "#065f46", fontStyle: "italic", fontWeight: 500, lineHeight: 1.7, fontFamily: "'DM Serif Display',serif" }}>"{goalPlan.motivationalLine}"</div>
                  </div>

                  <button className="bp" onClick={() => { setGoalPlan(null); setGoalForm({ goal: "", amount: "", months: "" }); }} style={{ background: "none", color: textSecondary, border: `1.5px solid ${border}` }}>
                    Plan Another Goal
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── WHAT IF TAB ── */}
          {activeTab === "What If" && (
            <div className="si" style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 580 }}>
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: 16, color: textPrimary, marginBottom: 4 }}>Investment Simulator</div>
                <div style={{ fontSize: 13, color: textSecondary, marginBottom: 20, lineHeight: 1.65 }}>Model the long-term impact of consistent investing using compound interest.</div>
                {[
                  { label: "Monthly Investment", val: `Rs ${whatIfMonthly.toLocaleString()}`, color: "#f97316", min: 500, max: 50000, step: 500, v: whatIfMonthly, set: setWhatIfMonthly },
                  { label: "Time Period", val: `${whatIfYears} years`, color: "#00b386", min: 1, max: 30, step: 1, v: whatIfYears, set: setWhatIfYears },
                  { label: "Expected Annual Return", val: `${whatIfRate}%`, color: "#22c55e", min: 4, max: 24, step: 1, v: whatIfRate, set: setWhatIfRate }
                ].map(s => (
                  <div key={s.label} style={{ marginBottom: 22 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 13, color: textSecondary, fontWeight: 500 }}>{s.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.val}</span>
                    </div>
                    <input type="range" className="sl" min={s.min} max={s.max} step={s.step} value={s.v} onChange={e => s.set(Number(e.target.value))} />
                  </div>
                ))}
              </div>
              <div className="card" style={{ textAlign: "center", background: dark ? "#162f1a" : "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: `1.5px solid ${dark ? "#1e4a2a" : "#bbf7d0"}` }}>
                <div style={{ fontSize: 11, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8, fontWeight: 600 }}>Projected Value</div>
                <div style={{ fontSize: 46, fontWeight: 800, color: "#00b386", marginTop: 4, letterSpacing: "-1px" }}>Rs {(calcWhatIf() / 100000).toFixed(1)}L</div>
                <div style={{ fontSize: 13, color: textSecondary, marginTop: 4 }}>in {whatIfYears} years</div>
                <div style={{ fontSize: 12, color: dark ? "#6b7280" : "#9ca3af", marginTop: 8 }}>Total invested: Rs {((whatIfMonthly * whatIfYears * 12) / 100000).toFixed(1)}L — Gains: Rs {((calcWhatIf() - whatIfMonthly * whatIfYears * 12) / 100000).toFixed(1)}L</div>
              </div>
              <div className="card">
                <div style={{ fontWeight: 600, fontSize: 13, color: textSecondary, marginBottom: 12 }}>Growth Projection</div>
                <ResponsiveContainer width="100%" height={175}>
                  <AreaChart data={whatIfData}>
                    <defs><linearGradient id="wif2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00b386" stopOpacity={0.18} /><stop offset="95%" stopColor="#00b386" stopOpacity={0} /></linearGradient></defs>
                    <XAxis dataKey="year" tick={{ fill: textSecondary, fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 8, fontSize: 12, color: textPrimary }} formatter={v => [`Rs ${v}K`, "Value"]} />
                    <Area type="monotone" dataKey="value" stroke="#00b386" fill="url(#wif2)" strokeWidth={2.5} dot={{ fill: "#00b386", r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── SUBSCRIPTIONS TAB ── */}
          {activeTab === "Subscriptions" && (
            <div className="si" style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 560 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div className="sc" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8 }}>Monthly Subscriptions</div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#ef4444", marginTop: 4 }}>Rs {totalSubSpend}</div>
                </div>
                <div className="sc" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: textSecondary, textTransform: "uppercase", letterSpacing: 0.8 }}>Potential Savings</div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#00b386", marginTop: 4 }}>Rs {unusedWaste}</div>
                </div>
              </div>
              {unusedSubs.length > 0 && (
                <div className="card" style={{ background: dark ? "#2a1f0a" : "#fffbeb", border: `1.5px solid ${dark ? "#4a3510" : "#fde68a"}` }}>
                  <div style={{ fontSize: 13, color: dark ? "#fbbf24" : "#b45309", fontWeight: 700, marginBottom: 4 }}>Unused Subscriptions Detected</div>
                  <div style={{ fontSize: 13, color: dark ? "#f59e0b" : "#92400e", lineHeight: 1.65 }}>You are paying Rs {unusedWaste}/month for services not used recently.</div>
                </div>
              )}
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 14 }}>Active Subscriptions</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {mockSubs.map((sub, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 13px", background: sub.active ? (dark ? "#161b22" : "#f9fafb") : (dark ? "#2a1f0a" : "#fff7ed"), borderRadius: 10, border: `1.5px solid ${sub.active ? border : (dark ? "#4a3510" : "#fde68a")}` }}>
                      <div style={{ width: 36, height: 36, borderRadius: 9, background: sub.active ? (dark ? "#1a2e1a" : "#f0fdf4") : (dark ? "#2a1f0a" : "#fff7ed"), display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontWeight: 700, fontSize: 15, color: sub.active ? "#00b386" : "#d97706" }}>{sub.name.charAt(0)}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: textPrimary }}>{sub.name}</div>
                        <div style={{ fontSize: 11.5, color: sub.active ? textSecondary : "#d97706", marginTop: 2, fontWeight: sub.active ? 400 : 600 }}>Last used: {sub.lastUsed}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary }}>Rs {sub.amount}</div>
                        {!sub.active && <div style={{ fontSize: 10, color: "#ef4444", fontWeight: 700, marginTop: 2 }}>CONSIDER CANCELLING</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button className="bp" style={{ width: "100%" }}>Run AI Subscription Audit</button>
            </div>
          )}

          {/* ── WHATSAPP BOT TAB ── */}
          {activeTab === "WhatsApp Bot" && (
            <div className="si" style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 20, maxWidth: 860, alignItems: "start" }}>
              <div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 24, color: textPrimary, lineHeight: 1.2, fontFamily: "'DM Serif Display',serif" }}>WhatsApp AI</div>
                  <div style={{ fontWeight: 400, fontSize: 24, color: "#00b386", lineHeight: 1.2, fontFamily: "'DM Serif Display',serif", fontStyle: "italic" }}>Assistant</div>
                  <div style={{ fontSize: 13, color: textSecondary, marginTop: 8, lineHeight: 1.65 }}>Your personal wealth architect is now just a text away.</div>
                </div>
                <div style={{ background: dark ? "#1a2e1a" : "#f0fdf4", border: `1.5px solid ${dark ? "#1e4a2a" : "#bbf7d0"}`, borderRadius: 10, padding: "11px 14px", display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#00b386", display: "flex", alignItems: "center", justifyContent: "center" }}><SvgIcon d="M5 13l4 4L19 7" size={13} color="white" sw={2.5} /></div>
                  <div>
                    <div style={{ fontSize: 9, fontWeight: 700, color: "#16a34a", textTransform: "uppercase", letterSpacing: 0.5 }}>STATUS</div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary }}>System Operational</div>
                  </div>
                </div>
                <div style={{ background: "#111b21", borderRadius: 13, overflow: "hidden", border: "1px solid #2a3a2a" }}>
                  <div style={{ background: "#202c33", padding: "10px 13px", display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 33, height: 33, borderRadius: "50%", background: "linear-gradient(135deg,#25d366,#128c7e)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <SvgIcon d="M22 12h-4l-3 9L9 3l-3 9H2" size={14} color="white" sw={2} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: "#e9edef" }}>FinMate AI</div>
                      <div style={{ fontSize: 11, color: "#25d366" }}>online</div>
                    </div>
                  </div>
                  <div style={{ background: "#0b141a", padding: 12, height: 280, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
                    {waBotMessages.map((msg, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start" }}>
                        <div className={msg.from === "user" ? "wbu" : "wbb"} style={{ whiteSpace: "pre-wrap" }}>{msg.text}</div>
                      </div>
                    ))}
                    {waBotLoading && (
                      <div style={{ display: "flex" }}>
                        <div className="wbb" style={{ display: "flex", gap: 4, alignItems: "center" }}>
                          {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#25d366", animation: `pls ${0.7 + i * 0.2}s infinite` }} />)}
                        </div>
                      </div>
                    )}
                  </div>
                  <div style={{ background: "#202c33", padding: "8px 10px", display: "flex", gap: 8, alignItems: "center" }}>
                    <input
                      style={{ flex: 1, background: "#2a3942", border: "none", borderRadius: 20, padding: "8px 14px", color: "#e9edef", fontSize: 13, outline: "none", fontFamily: "'DM Sans',sans-serif" }}
                      placeholder="Type a message"
                      value={waBotInput}
                      onChange={e => setWaBotInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && sendWaMessage()}
                    />
                    <button onClick={sendWaMessage} disabled={waBotLoading || !waBotInput.trim()} style={{ width: 34, height: 34, borderRadius: "50%", background: "#25d366", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <SvgIcon d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" size={14} color="white" sw={2} />
                    </button>
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: textSecondary, letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 8 }}>Quick Commands</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {["balance", "SIP explanation", "save Rs 10k in 3 months", "tax saving tips"].map(q => (
                      <button key={q} className="qc-pill-wa" onClick={() => setWaBotInput(q)}>{q}</button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="card">
                  <div style={{ fontWeight: 700, fontSize: 15, color: textPrimary, marginBottom: 14 }}>Real Integration Architecture</div>
                  {[
                    { n: "1", title: "Twilio / WATI API", desc: "The gateway that captures user messages from WhatsApp and securely transmits them to our servers." },
                    { n: "2", title: "Secure Webhook", desc: "Our Node.js endpoint validates the request and processes the incoming payload with user context." },
                    { n: "3", title: "Claude 3.5 Sonnet API", desc: "The AI engine analyzes the query using your financial profile to generate a personalized response." },
                    { n: "4", title: "Send Reply", desc: "The formatted response is pushed back through the API to the user's WhatsApp chat in real-time." },
                  ].map((s, i) => (
                    <div key={s.n} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: i < 3 ? `1px solid ${border}` : "none" }}>
                      <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#00b386", color: "white", fontWeight: 800, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.n}</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: textPrimary }}>{s.title}</div>
                        <div style={{ fontSize: 12, color: textSecondary, marginTop: 3, lineHeight: 1.55 }}>{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 12 }}>Production Tech Stack</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {[["WhatsApp Business API", "#25d366"], ["Twilio Hub", "#f97316"], ["Claude AI 3.5", "#6366f1"], ["Node.js Express", "#22c55e"], ["Redis Cache", "#ef4444"], ["PostgreSQL", "#00b386"], ["AWS Lambda", "#f59e0b"]].map(([t, c]) => (
                      <span key={t} style={{ background: dark ? "#21262d" : "#f9fafb", borderLeft: `3px solid ${c}`, border: `1px solid ${border}`, borderLeftWidth: 3, borderLeftColor: c, color: textSecondary, padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 500 }}>{t}</span>
                    ))}
                  </div>
                </div>
                <div className="card" style={{ background: dark ? "#1a2e1a" : "#f0fdf4", border: `1.5px solid ${dark ? "#1e4a2a" : "#bbf7d0"}` }}>
                  <div style={{ display: "flex", gap: 10 }}>
                    <SvgIcon d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" size={18} color="#00b386" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: dark ? "#4ade80" : "#065f46", marginBottom: 4 }}>Enterprise Grade Security</div>
                      <div style={{ fontSize: 12, color: dark ? "#6b7280" : "#166534", lineHeight: 1.55 }}>All WhatsApp communications are end-to-end encrypted. Raw message data is never stored after processing.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [userName, setUserName] = useState("Vikram");
  const [userProfile, setUserProfile] = useState({
    name: "Vikram Sharma",
    email: "vikram@example.com",
    phone: "",
    bank: ""
  });
  const [dark, setDark] = useState(false);
  const toggleDark = () => setDark(d => !d);

  const handleLogin = (name, profileData) => {
    setUserName(name);
    setUserProfile(p => ({
      ...p,
      name: profileData?.name || name,
      email: profileData?.email || p.email
    }));
    setPage("dashboard");
  };

  if (page === "landing") return (
    <LandingPage onGetStarted={() => setPage("login")} onLogin={() => setPage("login")} dark={dark} onToggleDark={toggleDark} />
  );
  if (page === "login") return (
    <LoginPage onLogin={handleLogin} onBack={() => setPage("landing")} dark={dark} onToggleDark={toggleDark} />
  );
  return (
    <Dashboard
      userName={userName}
      userProfile={userProfile}
      onUpdateProfile={(updated) => setUserProfile(updated)}
      onSignOut={() => setPage("landing")}
      dark={dark}
      onToggleDark={toggleDark}
    />
  );
}