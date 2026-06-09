"use client";

import { useState, useEffect } from "react";
import { fetchFinancialAnalysis } from "@/utils/aiService";
import { UserButton } from "@clerk/nextjs";

type UIState = "idle" | "loading" | "response" | "error";

export default function DashboardPage() {
  // State management for AI analysis workflow
  const [uiState, setUiState] = useState<UIState>("idle");
  const [analysis, setAnalysis] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isDark, setIsDark] = useState(false);
  const [selectedModel, setSelectedModel] = useState("openrouter/auto");
  const [userQuestion, setUserQuestion] = useState("");

  // Detect dark mode preference
  useEffect(() => {
    setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Handle AI insights generation with selected model and question
  const handleAskAssistant = async () => {
    setUiState("loading");
    setError("");
    setAnalysis("");

    const result = await fetchFinancialAnalysis(selectedModel, userQuestion);

    if (result.error) {
      setError(result.error);
      setUiState("error");
    } else if (result.analysis) {
      setAnalysis(result.analysis);
      setUiState("response");
    }
  };

  // Reset to idle state
  const handleReset = () => {
    setUiState("idle");
    setAnalysis("");
    setError("");
    setUserQuestion("");
  };

  const bgColor = isDark ? "#0f172a" : "#ffffff";
  const cardBg = isDark ? "#1e293b" : "#f8fafc";
  const textColor = isDark ? "#f1f5f9" : "#0f172a";
  const subTextColor = isDark ? "#94a3b8" : "#64748b";
  const borderColor = isDark ? "#334155" : "#e2e8f0";
  const inputBg = isDark ? "#0f172a" : "#ffffff";
  const inputBorder = isDark ? "#475569" : "#cbd5e1";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: bgColor,
        color: textColor,
        transition: "background-color 0.3s ease, color 0.3s ease",
      }}
    >
      {/* Navigation Header */}
      <header
        style={{
          borderBottom: `1px solid ${borderColor}`,
          backgroundColor: isDark ? "#1e293b" : "#f8fafc",
          padding: "1rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 50,
          backdropFilter: "blur(10px)",
          backgroundImage: isDark
            ? "linear-gradient(rgba(30, 41, 59, 0.8), rgba(30, 41, 59, 0.8))"
            : "linear-gradient(rgba(248, 250, 252, 0.8), rgba(248, 250, 252, 0.8))",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.5rem" }}>💰</span>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: "700",
              background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: 0,
            }}
          >
            FinanceFlow
          </h1>
        </div>

        {/* User Profile Button */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <UserButton />
        </div>
      </header>

      {/* Main Content Area */}
      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "2rem",
        }}
      >
        {/* Welcome Section */}
        <div style={{ marginBottom: "2.5rem" }}>
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: "700",
              marginBottom: "0.5rem",
              letterSpacing: "-0.02em",
            }}
          >
            Interactive AI Financial Assistant
          </h2>
          <p style={{ color: subTextColor, fontSize: "1.05rem" }}>
            Ask custom questions about your finances and select the AI model you'd like to use
          </p>
        </div>

        {/* Main Chat Interface Card */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: "16px",
            border: `1px solid ${borderColor}`,
            overflow: "hidden",
            transition: "all 0.3s ease",
          }}
        >
          {/* Card Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)",
              padding: "2rem",
              color: "#ffffff",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "1.5rem" }}>🤖</span>
              <h3 style={{ fontSize: "1.375rem", fontWeight: "700", margin: 0 }}>AI Financial Consultant</h3>
            </div>
            <p style={{ opacity: 0.9, margin: 0, fontSize: "0.95rem" }}>
              Choose a model and ask any financial question about your portfolio
            </p>
          </div>

          {/* Card Body */}
          <div style={{ padding: "2rem" }}>
            {/* Input Section - Always Visible */}
            <div style={{ marginBottom: "2rem" }}>
              {/* Model Selection Dropdown */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    color: subTextColor,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  Select AI Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={uiState === "loading"}
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    backgroundColor: inputBg,
                    color: textColor,
                    fontSize: "1rem",
                    fontWeight: "500",
                    cursor: uiState === "loading" ? "not-allowed" : "pointer",
                    opacity: uiState === "loading" ? 0.6 : 1,
                    transition: "all 0.2s ease",
                    appearance: "none",
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23${isDark ? "94a3b8" : "64748b"}' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 1rem center",
                    paddingRight: "2.5rem",
                  }}
                  onMouseEnter={(e) => {
                    if (uiState !== "loading") {
                      (e.target as HTMLSelectElement).style.borderColor = "#0070f3";
                    }
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLSelectElement).style.borderColor = inputBorder;
                  }}
                >
                  <option value="openrouter/auto">Auto Selection</option>
                  <option value="google/gemini-2.5-flash">Google Gemini</option>
                  <option value="deepseek/deepseek-v4-flash">DeepSeek Flash</option>
                  <option value="meta-llama/llama-3.3-70b-instruct:free">Meta Llama</option>
                </select>
              </div>

              {/* User Question Textarea */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    color: subTextColor,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  Your Question
                </label>
                <textarea
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  disabled={uiState === "loading"}
                  placeholder="e.g., Can I afford a $300 gadget next week? Give me a breakdown of my grocery expenses..."
                  style={{
                    width: "100%",
                    padding: "1rem",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    backgroundColor: inputBg,
                    color: textColor,
                    fontSize: "0.95rem",
                    fontFamily: "inherit",
                    lineHeight: "1.5",
                    minHeight: "120px",
                    resize: "vertical",
                    cursor: uiState === "loading" ? "not-allowed" : "text",
                    opacity: uiState === "loading" ? 0.6 : 1,
                    transition: "all 0.2s ease",
                  }}
                  onFocus={(e) => {
                    if (uiState !== "loading") {
                      e.target.style.borderColor = "#0070f3";
                      e.target.style.boxShadow = "0 0 0 3px rgba(0, 112, 243, 0.1)";
                    }
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = inputBorder;
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>

              {/* Ask Button - Always Visible in Input Section */}
              {uiState !== "response" && (
                <button
                  onClick={handleAskAssistant}
                  disabled={uiState === "loading"}
                  style={{
                    width: "100%",
                    background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)",
                    color: "#ffffff",
                    border: "none",
                    padding: "1rem",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: uiState === "loading" ? "not-allowed" : "pointer",
                    transition: "all 0.2s ease",
                    boxShadow: "0 4px 12px rgba(0, 112, 243, 0.3)",
                    opacity: uiState === "loading" ? 0.7 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (uiState !== "loading") {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 6px 20px rgba(0, 112, 243, 0.4)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (uiState !== "loading") {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 112, 243, 0.3)";
                    }
                  }}
                >
                  {uiState === "loading" ? "Analyzing..." : "Ask AI Assistant"}
                </button>
              )}
            </div>

            {/* LOADING STATE - Show spinner and skeleton */}
            {uiState === "loading" && (
              <div style={{ textAlign: "center", padding: "2rem 0" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    border: "3px solid rgba(0, 112, 243, 0.1)",
                    borderRadius: "50%",
                    borderTop: "3px solid #0070f3",
                    animation: "spin 0.8s linear infinite",
                    margin: "0 auto 1.5rem",
                  }}
                />
                <p style={{ color: subTextColor, fontWeight: "500", marginBottom: "2rem", margin: "0 0 2rem 0" }}>
                  Analyzing your portfolio...
                </p>

                {/* Skeleton loaders */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      style={{
                        height: "20px",
                        backgroundColor: isDark ? "#334155" : "#e2e8f0",
                        borderRadius: "4px",
                        animation: "pulse 2s ease-in-out infinite",
                        opacity: 0.6,
                        width: i === 3 ? "70%" : "100%",
                      }}
                    />
                  ))}
                </div>

                <style>{`
                  @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                  }
                  @keyframes pulse {
                    0%, 100% { opacity: 0.6; }
                    50% { opacity: 1; }
                  }
                `}</style>
              </div>
            )}

            {/* RESPONSE STATE - Display analysis with proper formatting */}
            {uiState === "response" && (
              <div>
                <div
                  style={{
                    backgroundColor: isDark ? "#0f172a" : "#f0f4f8",
                    padding: "1.5rem",
                    borderRadius: "8px",
                    marginBottom: "1.5rem",
                    borderLeft: "4px solid #0070f3",
                    whiteSpace: "pre-line",
                    lineHeight: "1.8",
                    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, monospace",
                    fontSize: "0.95rem",
                    color: isDark ? "#e0e7ff" : "#1f2937",
                    overflow: "auto",
                    maxHeight: "400px",
                  }}
                >
                  {analysis}
                </div>

                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <button
                    onClick={handleReset}
                    style={{
                      background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)",
                      color: "#ffffff",
                      border: "none",
                      padding: "0.75rem 1.5rem",
                      borderRadius: "8px",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 6px 20px rgba(0, 112, 243, 0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    Ask Another Question
                  </button>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(analysis);
                      alert("Analysis copied to clipboard!");
                    }}
                    style={{
                      background: "transparent",
                      color: "#0070f3",
                      border: `2px solid #0070f3`,
                      padding: "0.75rem 1.5rem",
                      borderRadius: "8px",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = isDark ? "#0f172a" : "#f0f4f8";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    📋 Copy to Clipboard
                  </button>
                </div>
              </div>
            )}

            {/* ERROR STATE - Display error message gracefully */}
            {uiState === "error" && (
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#991b1b",
                  padding: "1.5rem",
                  borderRadius: "8px",
                  borderLeft: "4px solid #ef4444",
                  marginBottom: "1.5rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
                  <span style={{ fontSize: "1.25rem" }}>⚠️</span>
                  <h4 style={{ fontSize: "1rem", fontWeight: "700", margin: 0 }}>Analysis Failed</h4>
                </div>
                <p style={{ margin: "0 0 1rem 0", opacity: 0.9 }}>{error}</p>
                <p style={{ fontSize: "0.875rem", opacity: 0.8, margin: "0 0 1rem 0" }}>
                  Please check your connection and try again
                </p>
                <button
                  onClick={handleReset}
                  style={{
                    background: "#ef4444",
                    color: "#ffffff",
                    border: "none",
                    padding: "0.625rem 1rem",
                    borderRadius: "6px",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#dc2626";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#ef4444";
                  }}
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div
          style={{
            marginTop: "2rem",
            padding: "1.5rem",
            backgroundColor: cardBg,
            borderRadius: "12px",
            border: `1px solid ${borderColor}`,
            borderLeft: "4px solid #7c3aed",
          }}
        >
          <h4 style={{ fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.75rem", margin: "0 0 0.75rem 0" }}>
            💡 Tips for Better Insights
          </h4>
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.5rem",
              color: subTextColor,
              fontSize: "0.9rem",
              lineHeight: "1.6",
            }}
          >
            <li>Be specific about what you'd like to know (budgets, goals, expenses)</li>
            <li>Try different AI models to compare analysis perspectives</li>
            <li>Include timeframes if asking about specific spending patterns</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
