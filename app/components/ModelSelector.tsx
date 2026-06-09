"use client";

import { useEffect, useRef, useState } from "react";

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  tag?: string;
}

interface ModelSelectorProps {
  modelsList: ModelOption[];
  selectedModel: string;
  onSelectModel: (id: string) => void;
  isDark: boolean;
  borderColor: string;
  textColor: string;
  subTextColor: string;
}

export function ModelSelector({ modelsList, selectedModel, onSelectModel, isDark, borderColor, textColor, subTextColor }: ModelSelectorProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const activeModel = modelsList.find(m => m.id === selectedModel) || modelsList[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div style={{ position: "relative" }} ref={menuRef}>
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          backgroundColor: isDark ? "#1e293b" : "#f1f5f9",
          border: `1px solid ${borderColor}`,
          borderRadius: "20px",
          padding: "0.5rem 1rem",
          color: textColor,
          fontSize: "0.875rem",
          fontWeight: "500",
          cursor: "pointer",
        }}
      >
        <span>✨ {activeModel.name}</span>
        <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>▼</span>
      </button>

      {isMenuOpen && (
        <div style={{
          position: "absolute",
          bottom: "calc(100% + 8px)",
          left: 0,
          backgroundColor: isDark ? "#1e293b" : "#ffffff",
          border: `1px solid ${borderColor}`,
          borderRadius: "12px",
          width: "280px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
          zIndex: 100,
          padding: "0.5rem 0",
          overflow: "hidden"
        }}>
          {modelsList.map((model) => (
            <div
              key={model.id}
              onClick={() => {
                onSelectModel(model.id);
                setIsMenuOpen(false);
              }}
              style={{
                padding: "0.75rem 1rem",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                backgroundColor: selectedModel === model.id ? (isDark ? "#334155" : "#e2e8f0") : "transparent",
                transition: "background-color 0.2s"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: "600", fontSize: "0.9rem", color: textColor }}>{model.name}</span>
                {model.tag && (
                  <span style={{ backgroundColor: "#0070f3", color: "#fff", fontSize: "0.7rem", padding: "0.1rem 0.4rem", borderRadius: "10px", fontWeight: "bold" }}>
                    {model.tag}
                  </span>
                )}
              </div>
              <span style={{ fontSize: "0.75rem", color: subTextColor, marginTop: "0.2rem" }}>{model.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}