"use client";

interface MetricCardProps {
  label: string;
  value: string;
  icon: string;
  cardBg: string;
  subTextColor: string;
  borderColor: string;
}

export function MetricCard({ label, value, icon, cardBg, subTextColor, borderColor }: MetricCardProps) {
  return (
    <div style={{ backgroundColor: cardBg, borderRadius: "12px", padding: "1.5rem", border: `1px solid ${borderColor}` }}>
      <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>{icon}</div>
      <h3 style={{ fontSize: "0.875rem", color: subTextColor, fontWeight: "600", marginBottom: "0.5rem" }}>{label}</h3>
      <p style={{ fontSize: "1.5rem", fontWeight: "700", margin: 0 }}>{value}</p>
    </div>
  );
}