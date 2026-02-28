"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const tabs = [
  { label: "Dashboard", href: "/", icon: "📊" },
  { label: "Rounds", href: "/rounds", icon: "🏌️" },
  { label: "Analysis", href: "/analysis", icon: "📈" },
  { label: "Short Game", href: "/short-game", icon: "⛳" },
  { label: "Handicap", href: "/handicap", icon: "📉" },
];
export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav style={{ position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:"430px",backgroundColor:"#111",borderTop:"1px solid #222",display:"flex",height:"65px",zIndex:100 }}>
      {tabs.map((tab) => {
        const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textDecoration:"none",color:isActive?"#22c55e":"#666",fontSize:"10px",gap:"3px" }}>
            <span style={{ fontSize:"22px" }}>{tab.icon}</span>
            <span style={{ fontWeight:isActive?"600":"400" }}>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
