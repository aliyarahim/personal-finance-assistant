"use client";

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  textColor: string;
}

export function ThemeToggle({ isDark, onToggle, textColor }: ThemeToggleProps) {
  return (
    <button
      onClick={onToggle}
      style={{
        background: isDark ? "#334155" : "#e2e8f0",
        border: "none",
        cursor: "pointer",
        padding: "0.5rem 1rem",
        borderRadius: "20px",
        fontSize: "0.85rem",
        fontWeight: "600",
        color: textColor,
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        transition: "background-color 0.2s ease, color 0.2s ease",
      }}
    >
      <span>{isDark ? "🌙 Dark" : "☀️ Light"}</span>
    </button>
  );
}