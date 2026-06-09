// app/sign-in/page.tsx
"use client";

import { SignIn } from "@clerk/nextjs";
import { useEffect, useState } from "react";

export default function SignInPage() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check system preference for dark mode
    setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        backgroundColor: isDark ? "#0f172a" : "#ffffff",
      }}
    >
      {/* Left Side: Branding & Value Proposition */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "2rem",
          background: isDark
            ? "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
            : "linear-gradient(135deg, #0070f3 0%, #7c3aed 100%)",
          color: "#ffffff",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated background elements */}
        <div
          style={{
            position: "absolute",
            width: "300px",
            height: "300px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.1)",
            top: "-50px",
            left: "-50px",
            filter: "blur(60px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.05)",
            bottom: "-80px",
            right: "-40px",
            filter: "blur(40px)",
          }}
        />

        {/* Content */}
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: "400px" }}>
          {/* Logo/Icon */}
          <div
            style={{
              width: "80px",
              height: "80px",
              background: "rgba(255, 255, 255, 0.15)",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 2rem",
              fontSize: "40px",
              backdropFilter: "blur(10px)",
            }}
          >
            💰
          </div>

          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "700",
              marginBottom: "1rem",
              letterSpacing: "-0.02em",
            }}
          >
            FinanceFlow
          </h1>

          <p
            style={{
              fontSize: "1.125rem",
              marginBottom: "2rem",
              opacity: 0.95,
              lineHeight: "1.6",
            }}
          >
            Intelligent AI-powered personal finance management at your fingertips
          </p>

          {/* Feature highlights */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1.5rem",
              marginTop: "2.5rem",
            }}
          >
            {[
              { icon: "🔒", label: "Bank-Grade Security" },
              { icon: "🤖", label: "AI Insights" },
              { icon: "📊", label: "Smart Analytics" },
              { icon: "⚡", label: "Real-Time Sync" },
            ].map((feature) => (
              <div key={feature.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>
                  {feature.icon}
                </div>
                <p style={{ fontSize: "0.875rem", fontWeight: "500" }}>{feature.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side: Sign-In Form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "2rem",
          backgroundColor: isDark ? "#1e293b" : "#f8fafc",
          position: "relative",
        }}
      >
        {/* Responsive: Stack on mobile */}
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          {/* Header text */}
          <div style={{ textAlign: "center", marginBottom: "1rem" }}>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: "700",
                marginBottom: "0.5rem",
                color: isDark ? "#f1f5f9" : "#0f172a",
              }}
            >
              Welcome Back
            </h2>
            <p
              style={{
                color: isDark ? "#94a3b8" : "#64748b",
                fontSize: "0.95rem",
              }}
            >
              Sign in to access your financial dashboard
            </p>
          </div>

          {/* Clerk SignIn component */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "500px",
            }}
          >
            <SignIn routing="hash" signUpUrl="/sign-up" />
          </div>

          {/* Footer text */}
          <p
            style={{
              fontSize: "0.875rem",
              color: isDark ? "#94a3b8" : "#64748b",
              textAlign: "center",
              marginTop: "1rem",
            }}
          >
            Don't have an account?{" "}
            <a
              href="/sign-up"
              style={{
                color: "#0070f3",
                textDecoration: "none",
                fontWeight: "600",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Sign up here
            </a>
          </p>
        </div>
      </div>

      {/* Mobile Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          div:has(> div:nth-child(1)) {
            flex-direction: column !important;
          }

          div[style*="flex: 1"][style*="linear-gradient"] {
            padding: 2rem 1rem !important;
            min-height: 300px !important;
          }

          div[style*="flex: 1"][style*="backgroundColor"] {
            padding: 1.5rem !important;
            min-height: auto !important;
          }

          h1 {
            font-size: 1.875rem !important;
          }

          h2 {
            font-size: 1.5rem !important;
          }

          p {
            font-size: 0.9375rem !important;
          }
        }

        @media (max-width: 480px) {
          div[style*="maxWidth: \"400px\""] {
            max-width: 100% !important;
          }

          div[style*="gridTemplateColumns: \"1fr 1fr\""] {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }

          h1 {
            font-size: 1.5rem !important;
          }

          h2 {
            font-size: 1.25rem !important;
          }
        }
      `}</style>
    </div>
  );
}