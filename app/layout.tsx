// app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata = {
  title: "FinanceFlow Assistant",
  description: "AI Personal Finance Dashboard Workspace",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const antiFlashScript = `
    (function() {
      try {
        var stored = localStorage.getItem('theme');
        var isDarkSystem = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (stored === 'dark' || (!stored && isDarkSystem)) {
          document.documentElement.style.backgroundColor = '#0f172a';
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.documentElement.style.backgroundColor = '#ffffff';
          document.documentElement.setAttribute('data-theme', 'light');
        }
      } catch (e) {}
    })();
  `;

  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: antiFlashScript }} />
        </head>
        <body style={{ margin: 0, padding: 0 }}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}