// themes.ts - Design system tokens for each theme
export interface Theme {
  id: string;
  name: string;
  // Backgrounds
  bg: string;
  bgCard: string;
  bgCardAlt: string;
  bgNav: string;
  // Text
  text: string;
  textMuted: string;
  textSubtle: string;
  // Accent
  accent: string;
  accentMuted: string;
  accentText: string;
  // Borders
  border: string;
  borderActive: string;
  // Buttons
  btnRadius: string;
  btnPrimary: string;
  btnPrimaryText: string;
  btnSecondary: string;
  btnSecondaryText: string;
  // Cards
  cardRadius: string;
  cardShadow: string;
  // Nav
  navHeight: string;
  // Charts
  chartPositive: string;
  chartNegative: string;
  chartNeutral: string;
  // Font
  fontFamily: string;
  fontWeight: string;
  // Special
  danger: string;
  warning: string;
  success: string;
}

export const THEMES: Record<string, Theme> = {

  shotscope: {
    id: "shotscope", name: "Shot Scope",
    bg: "#0d0d0d", bgCard: "#1a1a1a", bgCardAlt: "#141414", bgNav: "#111111",
    text: "#ffffff", textMuted: "#888888", textSubtle: "#555555",
    accent: "#00e5a0", accentMuted: "#00e5a020", accentText: "#000000",
    border: "#2a2a2a", borderActive: "#00e5a0",
    btnRadius: "6px", btnPrimary: "#00e5a0", btnPrimaryText: "#000000",
    btnSecondary: "#1f1f1f", btnSecondaryText: "#ffffff",
    cardRadius: "8px", cardShadow: "none",
    navHeight: "60px",
    chartPositive: "#00e5a0", chartNegative: "#ff4757", chartNeutral: "#444",
    fontFamily: "'Inter', sans-serif", fontWeight: "600",
    danger: "#ff4757", warning: "#ffa502", success: "#00e5a0",
  },

  arccos: {
    id: "arccos", name: "Arccos",
    bg: "#0a1628", bgCard: "#112040", bgCardAlt: "#0d1a33", bgNav: "#091422",
    text: "#e8f0fe", textMuted: "#7a9cc4", textSubtle: "#4a6a8a",
    accent: "#4a9eff", accentMuted: "#4a9eff20", accentText: "#ffffff",
    border: "#1e3a5f", borderActive: "#4a9eff",
    btnRadius: "20px", btnPrimary: "#4a9eff", btnPrimaryText: "#ffffff",
    btnSecondary: "#1e3a5f", btnSecondaryText: "#e8f0fe",
    cardRadius: "16px", cardShadow: "0 4px 24px rgba(74,158,255,0.08)",
    navHeight: "65px",
    chartPositive: "#4a9eff", chartNegative: "#ff6b6b", chartNeutral: "#1e3a5f",
    fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif", fontWeight: "500",
    danger: "#ff6b6b", warning: "#ffd166", success: "#06d6a0",
  },

  garminGolf: {
    id: "garminGolf", name: "Garmin Golf",
    bg: "#0f1b0f", bgCard: "#192819", bgCardAlt: "#142014", bgNav: "#0a150a",
    text: "#c8e6c9", textMuted: "#7aaa7a", textSubtle: "#4a7a4a",
    accent: "#76c442", accentMuted: "#76c44220", accentText: "#000000",
    border: "#2a4a2a", borderActive: "#76c442",
    btnRadius: "4px", btnPrimary: "#76c442", btnPrimaryText: "#000000",
    btnSecondary: "#2a3a2a", btnSecondaryText: "#c8e6c9",
    cardRadius: "4px", cardShadow: "none",
    navHeight: "56px",
    chartPositive: "#76c442", chartNegative: "#f44336", chartNeutral: "#2a4a2a",
    fontFamily: "'Roboto Condensed', 'Roboto', sans-serif", fontWeight: "700",
    danger: "#f44336", warning: "#ff9800", success: "#76c442",
  },

  garminConnect: {
    id: "garminConnect", name: "Garmin Connect",
    bg: "#1a1a2e", bgCard: "#16213e", bgCardAlt: "#0f3460", bgNav: "#0d0d1a",
    text: "#e2e2e2", textMuted: "#9999bb", textSubtle: "#5555aa",
    accent: "#00d4ff", accentMuted: "#00d4ff20", accentText: "#000000",
    border: "#2a2a4a", borderActive: "#00d4ff",
    btnRadius: "24px", btnPrimary: "#00d4ff", btnPrimaryText: "#000000",
    btnSecondary: "#2a2a4a", btnSecondaryText: "#e2e2e2",
    cardRadius: "12px", cardShadow: "0 2px 12px rgba(0,212,255,0.1)",
    navHeight: "64px",
    chartPositive: "#00d4ff", chartNegative: "#ff4444", chartNeutral: "#2a2a4a",
    fontFamily: "'Nunito', 'Segoe UI', sans-serif", fontWeight: "600",
    danger: "#ff4444", warning: "#ffaa00", success: "#00d4ff",
  },

  ios: {
    id: "ios", name: "iOS / Apple",
    bg: "#000000", bgCard: "#1c1c1e", bgCardAlt: "#2c2c2e", bgNav: "#1c1c1e",
    text: "#ffffff", textMuted: "#8e8e93", textSubtle: "#48484a",
    accent: "#0a84ff", accentMuted: "#0a84ff20", accentText: "#ffffff",
    border: "#38383a", borderActive: "#0a84ff",
    btnRadius: "12px", btnPrimary: "#0a84ff", btnPrimaryText: "#ffffff",
    btnSecondary: "#2c2c2e", btnSecondaryText: "#ffffff",
    cardRadius: "14px", cardShadow: "none",
    navHeight: "68px",
    chartPositive: "#30d158", chartNegative: "#ff453a", chartNeutral: "#48484a",
    fontFamily: "-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif", fontWeight: "590",
    danger: "#ff453a", warning: "#ffd60a", success: "#30d158",
  },

  android: {
    id: "android", name: "Android / Material",
    bg: "#1a1a1a", bgCard: "#242424", bgCardAlt: "#2e2e2e", bgNav: "#1a1a1a",
    text: "#e6e1e5", textMuted: "#938f99", textSubtle: "#49454f",
    accent: "#d0bcff", accentMuted: "#d0bcff20", accentText: "#381e72",
    border: "#49454f", borderActive: "#d0bcff",
    btnRadius: "100px", btnPrimary: "#d0bcff", btnPrimaryText: "#381e72",
    btnSecondary: "#49454f", btnSecondaryText: "#e6e1e5",
    cardRadius: "16px", cardShadow: "0 1px 3px rgba(0,0,0,0.4)",
    navHeight: "80px",
    chartPositive: "#aff4c6", chartNegative: "#f2b8b8", chartNeutral: "#49454f",
    fontFamily: "'Google Sans', 'Roboto', sans-serif", fontWeight: "500",
    danger: "#f2b8b8", warning: "#f9dedc", success: "#aff4c6",
  },

  windows: {
    id: "windows", name: "Windows 11 / Fluent",
    bg: "#202020", bgCard: "#2d2d2d", bgCardAlt: "#3a3a3a", bgNav: "#1c1c1c",
    text: "#ffffff", textMuted: "#9d9d9d", textSubtle: "#6d6d6d",
    accent: "#60cdff", accentMuted: "#60cdff20", accentText: "#003050",
    border: "#404040", borderActive: "#60cdff",
    btnRadius: "4px", btnPrimary: "#60cdff", btnPrimaryText: "#003050",
    btnSecondary: "#3a3a3a", btnSecondaryText: "#ffffff",
    cardRadius: "8px", cardShadow: "0 2px 8px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(255,255,255,0.05)",
    navHeight: "56px",
    chartPositive: "#60cdff", chartNegative: "#fc9a9a", chartNeutral: "#404040",
    fontFamily: "'Segoe UI Variable', 'Segoe UI', sans-serif", fontWeight: "400",
    danger: "#fc9a9a", warning: "#fce100", success: "#6ccb5f",
  },

  cyberpunk: {
    id: "cyberpunk", name: "Cyberpunk / Neon",
    bg: "#0a0014", bgCard: "#120022", bgCardAlt: "#1a0030", bgNav: "#08000f",
    text: "#f0e0ff", textMuted: "#aa80cc", textSubtle: "#6040aa",
    accent: "#ff00ff", accentMuted: "#ff00ff20", accentText: "#000000",
    border: "#3a0060", borderActive: "#ff00ff",
    btnRadius: "0px", btnPrimary: "#ff00ff", btnPrimaryText: "#000000",
    btnSecondary: "#200040", btnSecondaryText: "#ff00ff",
    cardRadius: "0px", cardShadow: "0 0 20px rgba(255,0,255,0.15), inset 0 0 0 1px #3a0060",
    navHeight: "60px",
    chartPositive: "#00ffcc", chartNegative: "#ff0055", chartNeutral: "#3a0060",
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace", fontWeight: "700",
    danger: "#ff0055", warning: "#ffee00", success: "#00ffcc",
  },

  augusta: {
    id: "augusta", name: "Augusta / Classic Golf",
    bg: "#0f1a0f", bgCard: "#162416", bgCardAlt: "#1c2e1c", bgNav: "#0a120a",
    text: "#f5f0e8", textMuted: "#a09070", textSubtle: "#605040",
    accent: "#c9a84c", accentMuted: "#c9a84c20", accentText: "#1a0f00",
    border: "#2a3a2a", borderActive: "#c9a84c",
    btnRadius: "2px", btnPrimary: "#c9a84c", btnPrimaryText: "#1a0f00",
    btnSecondary: "#2a3a2a", btnSecondaryText: "#f5f0e8",
    cardRadius: "4px", cardShadow: "0 1px 4px rgba(0,0,0,0.5)",
    navHeight: "60px",
    chartPositive: "#c9a84c", chartNegative: "#cc4444", chartNeutral: "#2a3a2a",
    fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: "400",
    danger: "#cc4444", warning: "#dd9933", success: "#c9a84c",
  },

};

export const DEFAULT_THEME = "shotscope";
