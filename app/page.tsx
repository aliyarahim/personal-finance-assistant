"use client";

import { useState, useEffect } from "react";
import { fetchFinancialAnalysis } from "@/utils/aiService";
import { UserButton } from "@clerk/nextjs";

import { MetricCard } from "./components/MetricCards";
import { ChatInterface } from "./components/ChatInterface";

type UIState = "idle" | "loading" | "response" | "error";

interface LedgerTotals {
  totalExpenses: string;
  entertainmentSpend: string;
  diversityScore: string;
}

interface TransactionItem {
  date: string;
  merchant: string;
  category: string;
  amount: number;
}

export default function DashboardPage() {
  const [uiState, setUiState] = useState<UIState>("idle");
  const [analysis, setAnalysis] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [userQuestion, setUserQuestion] = useState<string>("");
  
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [totals, setTotals] = useState<LedgerTotals>({
    totalExpenses: "$0.00",
    entertainmentSpend: "$0.00",
    diversityScore: "0%"
  });

  const [rawTransactions, setRawTransactions] = useState<TransactionItem[]>([]);
  const [activeModal, setActiveModal] = useState<"expenses" | "entertainment" | "diversity" | null>(null);

  const refreshDatabaseMetrics = async () => {
    try {
      const res = await fetch("/api/transactions/totals");
      if (res.ok) {
        const data = await res.json();
        setTotals({
          totalExpenses: data.totalExpenses || "$0.00",
          entertainmentSpend: data.entertainmentSpend || "$0.00",
          diversityScore: data.diversityScore || "0%"
        });
        if (data.rows) {
          setRawTransactions(data.rows);
        }
      }
    } catch (err) {
      console.error("Could not sync live card database values:", err);
    }
  };

  useEffect(() => {
    const activeTheme = document.documentElement.getAttribute("data-theme");
    if (activeTheme === "dark") {
      setIsDark(true);
    } else {
      const systemPreference = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setIsDark(systemPreference);
    }

    setMounted(true);
    refreshDatabaseMetrics();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDark(e.matches);
      document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
      document.documentElement.style.backgroundColor = e.matches ? "#0f172a" : "#ffffff";
    };
    mediaQuery.addEventListener("change", handleChange);
    
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // 🚀 FIXED: Added the handler methods back into the component execution tree
  const handleGetInsights = async (model: string, question: string) => {
    setUiState("loading");
    setError("");
    setAnalysis("");
    const result = await fetchFinancialAnalysis(model, question);
    if (result.error) {
      setError(result.error);
      setUiState("error");
    } else if (result.analysis) {
      setAnalysis(result.analysis);
      setUiState("response");
      refreshDatabaseMetrics();
    }
  };

  const handleReset = () => {
    setUiState("idle");
    setAnalysis("");
    setError("");
    setUserQuestion("");
    refreshDatabaseMetrics();
  };

  if (!mounted) {
    return <div style={{ minHeight: "100vh", backgroundColor: "#0f172a" }} />;
  }

  const bgColor = isDark ? "#0f172a" : "#ffffff";
  const cardBg = isDark ? "#1e293b" : "#f8fafc";
  const textColor = isDark ? "#f1f5f9" : "#0f172a";
  const subTextColor = isDark ? "#94a3b8" : "#64748b";
  const borderColor = isDark ? "#334155" : "#e2e8f0";

  const entertainmentItems = rawTransactions.filter(t => t.category?.toLowerCase().trim() === "entertainment");
  const distinctCategories = Array.from(new Set(rawTransactions.map(t => t.category).filter(Boolean)));

  return (
    <div style={{ minHeight: "100vh", backgroundColor: bgColor, color: textColor, transition: "background-color 0.2s ease, color 0.2s ease", display: "flex", flexDirection: "column" }}>
      
      <header style={{ borderBottom: `1px solid ${borderColor}`, backgroundColor: isDark ? "#1e293b" : "#f8fafc", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.5rem" }}>💰</span>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", margin: 0 }}>
            FinanceFlow
          </h1>
        </div>
        <UserButton />
      </header>

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem", width: "100%", flex: "1 0 auto" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem" }}>Welcome to Your Financial Dashboard</h2>
          <p style={{ color: subTextColor, fontSize: "1.05rem" }}>Get personalized AI insights about your portfolio and spending patterns</p>
        </div>

        <div style={{ marginBottom: "2.5rem" }}>
          <ChatInterface 
            onRunAnalysis={handleGetInsights} 
            uiState={uiState} 
            analysis={analysis} 
            error={error} 
            isDark={isDark}
            textColor={textColor}
            subTextColor={subTextColor}
            borderColor={borderColor}
            onReset={handleReset}
            userQuestion={userQuestion}
            setUserQuestion={setUserQuestion}
          />
        </div>

        <h3 style={{ fontSize: "1.2rem", fontWeight: "600", marginBottom: "1rem" }}>Live Database Aggregates (Click card to reveal itemized ledger)</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
          <div onClick={() => setActiveModal("expenses")} style={{ cursor: "pointer", transition: "transform 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.02)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
            <MetricCard label="TOTAL REAL EXPENSES" value={totals.totalExpenses} icon="💳" cardBg={cardBg} subTextColor={subTextColor} borderColor={borderColor} />
          </div>
          <div onClick={() => setActiveModal("entertainment")} style={{ cursor: "pointer", transition: "transform 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.02)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
            <MetricCard label="ENTERTAINMENT LEAKAGE" value={totals.entertainmentSpend} icon="🍿" cardBg={cardBg} subTextColor={subTextColor} borderColor={borderColor} />
          </div>
          <div onClick={() => setActiveModal("diversity")} style={{ cursor: "pointer", transition: "transform 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.02)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
            <MetricCard label="BUDGET SPREAD DIVERSITY" value={totals.diversityScore} icon="📊" cardBg={cardBg} subTextColor={subTextColor} borderColor={borderColor} />
          </div>
        </div>

        {activeModal && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)" }}>
            <div style={{ backgroundColor: isDark ? "#1e293b" : "#ffffff", border: `1px solid ${borderColor}`, padding: "2rem", borderRadius: "16px", width: "90%", maxWidth: "600px", boxShadow: "0 20px 40px rgba(0,0,0,0.3)", color: textColor }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", borderBottom: `1px solid ${borderColor}`, paddingBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.3rem", fontWeight: "700", margin: 0 }}>
                  {activeModal === "expenses" && "📝 Itemized Expenses Breakdown"}
                  {activeModal === "entertainment" && "🍿 Entertainment Spending Logs"}
                  {activeModal === "diversity" && "📊 Unique Ledger Categories"}
                </h3>
                <button onClick={() => setActiveModal(null)} style={{ background: "transparent", border: "none", color: textColor, fontSize: "1.5rem", cursor: "pointer" }}>✕</button>
              </div>
              <div style={{ maxHeight: "300px", overflowY: "auto", paddingRight: "0.5rem" }}>
                {activeModal === "expenses" && (
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                    <thead>
                      <tr style={{ textAlign: "left", borderBottom: `2px solid ${borderColor}`, color: subTextColor }}>
                        <th style={{ padding: "0.5rem" }}>Date</th>
                        <th style={{ padding: "0.5rem" }}>Merchant</th>
                        <th style={{ padding: "0.5rem", textAlign: "right" }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rawTransactions.map((t, idx) => (
                        <tr key={idx} style={{ borderBottom: `1px solid ${borderColor}` }}>
                          <td style={{ padding: "0.5rem" }}>{t.date}</td>
                          <td style={{ padding: "0.5rem" }}>{t.merchant}</td>
                          <td style={{ padding: "0.5rem", textAlign: "right", color: Number(t.amount) < 0 ? "#ef4444" : "inherit" }}>
                            {Number(t.amount) < 0 ? "-" : ""}${Math.abs(t.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {activeModal === "entertainment" && (
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                    <thead>
                      <tr style={{ textAlign: "left", borderBottom: `2px solid ${borderColor}`, color: subTextColor }}>
                        <th style={{ padding: "0.5rem" }}>Merchant</th>
                        <th style={{ padding: "0.5rem", textAlign: "right" }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entertainmentItems.map((t, idx) => (
                        <tr key={idx} style={{ borderBottom: `1px solid ${borderColor}` }}>
                          <td style={{ padding: "0.5rem" }}>{t.merchant}</td>
                          <td style={{ padding: "0.5rem", textAlign: "right", color: "#ef4444" }}>-${Math.abs(t.amount).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {activeModal === "diversity" && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {distinctCategories.map((cat, idx) => (
                      <span key={idx} style={{ backgroundColor: isDark ? "#334155" : "#e2e8f0", padding: "0.5rem 1rem", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "500" }}>🏷️ {cat}</span>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1.5rem", borderTop: `1px solid ${borderColor}`, paddingTop: "1rem" }}>
                <button onClick={() => setActiveModal(null)} style={{ padding: "0.5rem 1.5rem", borderRadius: "8px", border: "none", background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)", color: "#fff", fontWeight: "600", cursor: "pointer" }}>Got it</button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer style={{ borderTop: `1px solid ${borderColor}`, backgroundColor: isDark ? "#1e293b" : "#f8fafc", padding: "1.5rem 2rem", marginTop: "auto", flexShrink: 0, fontSize: "0.875rem", color: subTextColor }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <strong>FinanceFlow</strong> Assistant &copy; 2026, built with ❤️ by Aliya.
          </div>
          <div style={{ display: "flex", gap: "1.5rem" }}>
              <span>© 2026 All Rights Reserved</span>
          </div>
        </div>
      </footer>

    </div>
  );
}