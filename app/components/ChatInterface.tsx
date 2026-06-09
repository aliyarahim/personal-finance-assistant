"use client";

import { useState } from "react";
import { ModelSelector, ModelOption } from "./ModelSelector";

interface ChatInterfaceProps {
  onRunAnalysis: (model: string, query: string) => void;
  uiState: string;
  analysis: string;
  error: string;
  isDark: boolean;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  onReset: () => void;
  userQuestion: string;
  setUserQuestion: (val: string) => void;
}

export function ChatInterface({
  onRunAnalysis,
  uiState,
  analysis,
  error,
  isDark,
  textColor,
  subTextColor,
  borderColor,
  onReset,
  userQuestion,
  setUserQuestion
}: ChatInterfaceProps) {
  const [selectedModel, setSelectedModel] = useState("google/gemini-2.5-flash");

  const modelsList: ModelOption[] = [
    { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash", description: "Fast, balanced responses", tag: "New" },
    { id: "openai/gpt-4o-mini", name: "GPT 4.1 Mini", description: "Smart reasoning assistant" },
    { id: "deepseek/deepseek-chat", name: "Deepseek", description: "Advanced code and context structure" }
  ];

  const activeModelObject = modelsList.find(m => m.id === selectedModel) || modelsList[0];

  // Dynamic container styling to add high contrast and a subtle glow when in Dark Mode 🌟
  const assistantContainerBg = isDark ? "#1e293b" : "#ffffff";
  const headerGradient = isDark 
    ? "linear-gradient(135deg, #1e40af 0%, #5b21b6 100%)" // Slightly deeper contrast for dark backgrounds
    : "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)";

  return (
    <div 
      style={{ 
        backgroundColor: assistantContainerBg, 
        borderRadius: "16px", 
        border: `1px solid ${borderColor}`, 
        overflow: "hidden",
        boxShadow: isDark ? "0 4px 20px rgba(0, 0, 0, 0.4)" : "0 4px 12px rgba(0, 0, 0, 0.03)",
        transition: "background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease"
      }}
    >
      {/* Dynamic Header Block */}
      <div style={{ background: headerGradient, padding: "2rem", color: "#ffffff", transition: "background 0.2s ease" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.5rem" }}>🤖</span>
          <h3 style={{ fontSize: "1.375rem", fontWeight: "700", margin: 0 }}>AI Financial Insights</h3>
        </div>
      </div>

      <div style={{ padding: "2rem" }}>
        {uiState === "idle" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ position: "relative", border: `1px solid ${borderColor}`, borderRadius: "12px", backgroundColor: isDark ? "#0f172a" : "#ffffff", padding: "1rem", transition: "background-color 0.2s ease, border-color 0.2s ease" }}>
              <textarea
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                placeholder="Ask FinanceFlow anything about your portfolio or transactions..."
                style={{ width: "100%", height: "100px", border: "none", outline: "none", backgroundColor: "transparent", color: textColor, fontSize: "1rem", resize: "none", fontFamily: "inherit" }}
              />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
                <ModelSelector
                  modelsList={modelsList}
                  selectedModel={selectedModel}
                  onSelectModel={setSelectedModel}
                  isDark={isDark}
                  borderColor={borderColor}
                  textColor={textColor}
                  subTextColor={subTextColor}
                />

                <button
                  onClick={() => onRunAnalysis(selectedModel, userQuestion)}
                  style={{ background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)", color: "#ffffff", border: "none", width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "1.1rem" }}
                >
                  ➔
                </button>
              </div>
            </div>
          </div>
        )}

        {uiState === "loading" && (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <div style={{ width: "40px", height: "40px", border: "3px solid rgba(0, 112, 243, 0.1)", borderRadius: "50%", borderTop: "3px solid #0070f3", animation: "spin 0.8s linear infinite", margin: "0 auto 1.5rem" }} />
            <p style={{ color: subTextColor, fontWeight: "500", marginBottom: "2rem" }}>Analyzing dataset via {activeModelObject.name}...</p>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {uiState === "response" && (
          <div>
            <div style={{ backgroundColor: isDark ? "#0f172a" : "#f0f4f8", padding: "1.5rem", borderRadius: "8px", marginBottom: "1.5rem", whiteSpace: "pre-line", lineHeight: "1.8", color: isDark ? "#e0e7ff" : "#1f2937", maxHeight: "500px", overflow: "auto", border: `1px solid ${borderColor}`, transition: "background-color 0.2s ease" }}>
              {analysis}
            </div>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button onClick={onReset} style={{ background: "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)", color: "#ffffff", border: "none", padding: "0.75rem 1.5rem", borderRadius: "8px", fontWeight: "600", cursor: "pointer" }}>
                Ask Another Question
              </button>
            </div>
          </div>
        )}

        {uiState === "error" && (
          <div style={{ backgroundColor: "#fee2e2", color: "#991b1b", padding: "1.5rem", borderRadius: "8px", borderLeft: "4px solid #ef4444" }}>
            <p style={{ fontWeight: "bold" }}>Analysis Failed</p>
            <p>{error}</p>
            <button onClick={onReset} style={{ background: "#ef4444", color: "#ffffff", border: "none", padding: "0.625rem 1rem", borderRadius: "6px", fontWeight: "600", cursor: "pointer", marginTop: "1rem" }}>
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}