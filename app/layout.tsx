import type { Metadata } from "next";
import BottomNav from "@/components/BottomNav";
export const metadata: Metadata = { title: "Golf Stats", description: "Track your golf game" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin:0,padding:0,backgroundColor:"#0a0a0a",color:"#fff",fontFamily:"system-ui,-apple-system,sans-serif",display:"flex",justifyContent:"center",minHeight:"100vh" }}>
        <div style={{ width:"100%",maxWidth:"430px",position:"relative",minHeight:"100vh" }}>
          <main style={{ paddingBottom:"70px",minHeight:"100vh" }}>{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
