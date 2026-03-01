import type { Metadata } from "next";
import { ThemeProvider } from "@/lib/ThemeContext";
import BottomNav from "@/components/BottomNav";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export const metadata: Metadata = {
  title: "Golf Stats",
  description: "Personal golf statistics tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Roboto+Condensed:wght@400;700&family=Nunito:wght@400;500;600;700&family=Orbitron:wght@700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: "#0a0a0a", color: "#fff", fontFamily: "sans-serif" }}>
        <ThemeProvider>
          <div style={{ maxWidth: "430px", margin: "0 auto", minHeight: "100vh", position: "relative" }}>
            <ThemeSwitcher />
            <main style={{ paddingBottom: "80px", paddingTop: "8px" }}>
              {children}
            </main>
            <BottomNav />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
