"use client";
import { useState } from "react";
import { useTheme } from "@/lib/ThemeContext";
import { THEMES } from "@/lib/themes";

const THEME_PREVIEWS: Record<string, { emoji: string; desc: string }> = {
  shotscope:     { emoji: "🟢", desc: "Teal on black, sharp & data-dense" },
  arccos:        { emoji: "🔵", desc: "Navy blue, rounded, premium feel" },
  garminGolf:    { emoji: "💚", desc: "Military green, rugged, condensed" },
  garminConnect: { emoji: "🩵", desc: "Purple-navy, cyan accent, sporty" },
  ios:           { emoji: "⬛", desc: "Apple design language, clean sheets" },
  android:       { emoji: "🟣", desc: "Material You, lavender, pill buttons" },
  windows:       { emoji: "💠", desc: "Fluent Design, frosted, sky blue" },
  cyberpunk:     { emoji: "🟪", desc: "Neon magenta, sharp edges, sci-fi" },
  augusta:       { emoji: "🟡", desc: "Masters gold, serif, classic golf" },
};

export default function ThemeSwitcher() {
  const { themeId, setThemeId, theme: t } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: "fixed",
          top: "16px",
          right: "16px",
          zIndex: 1000,
          backgroundColor: t.accent,
          color: t.accentText,
          border: "none",
          borderRadius: t.btnRadius,
          padding: "8px 12px",
          fontSize: "12px",
          fontWeight: "700",
          fontFamily: t.fontFamily,
          cursor: "pointer",
          boxShadow: `0 2px 12px ${t.accent}60`,
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        🎨 {t.name}
      </button>

      {/* Drawer */}
      {open && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 999,
          backgroundColor: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "flex-end",
        }} onClick={() => setOpen(false)}>
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: "100%", maxWidth: "430px", margin: "0 auto",
              backgroundColor: t.bgCard,
              borderRadius: "20px 20px 0 0",
              padding: "20px",
              maxHeight: "80vh",
              overflowY: "auto",
              fontFamily: t.fontFamily,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ fontSize: "16px", fontWeight: "700", color: t.text }}>Choose Design</div>
              <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: t.textMuted, fontSize: "20px", cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {Object.values(THEMES).map(th => {
                const preview = THEME_PREVIEWS[th.id];
                const active = th.id === themeId;
                return (
                  <button
                    key={th.id}
                    onClick={() => { setThemeId(th.id); setOpen(false); }}
                    style={{
                      display: "flex", alignItems: "center", gap: "12px",
                      padding: "12px 14px",
                      borderRadius: t.cardRadius,
                      border: active ? `2px solid ${t.accent}` : `1px solid ${t.border}`,
                      backgroundColor: active ? t.accentMuted : t.bgCardAlt,
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                    }}
                  >
                    <span style={{ fontSize: "20px" }}>{preview?.emoji ?? "🎨"}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "13px", fontWeight: "700", color: active ? t.accent : t.text }}>{th.name}</div>
                      <div style={{ fontSize: "11px", color: t.textMuted, marginTop: "2px" }}>{preview?.desc}</div>
                    </div>
                    {active && <span style={{ color: t.accent, fontSize: "16px" }}>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
