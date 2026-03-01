"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";

const TABS = [
  { href: "/",           label: "Home",    icon: "◉" },
  { href: "/rounds",     label: "Rounds",  icon: "📋" },
  { href: "/analysis",   label: "Stats",   icon: "📈" },
  { href: "/short-game", label: "Short",   icon: "⛳" },
  { href: "/handicap",   label: "HCP",     icon: "🏆" },
  { href: "/garmin",     label: "Garmin",  icon: "⌚" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { theme: t } = useTheme();
  return (
    <nav style={{ position:"fixed",bottom:0,left:0,right:0,zIndex:100,backgroundColor:t.bgNav,borderTop:`1px solid ${t.border}`,height:t.navHeight,display:"flex",alignItems:"center",maxWidth:"430px",margin:"0 auto",fontFamily:t.fontFamily }}>
      {TABS.map(tab => {
        const active = pathname === tab.href;
        return (
          <Link key={tab.href} href={tab.href} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textDecoration:"none",gap:"2px",color:active?t.accent:t.textMuted,paddingBottom:"4px" }}>
            <span style={{ fontSize:"16px",lineHeight:1 }}>{tab.icon}</span>
            <span style={{ fontSize:"8px",fontWeight:active?"700":"500",borderBottom:active?`2px solid ${t.accent}`:"2px solid transparent",paddingBottom:"1px" }}>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
