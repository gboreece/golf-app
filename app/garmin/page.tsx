"use client";
import { useState } from "react";
import { useTheme } from "@/lib/ThemeContext";
import { MOCK_GARMIN_ROUNDS, garminRoundToRound, parseFitFile, isGarminConfigured, GarminRound } from "@/lib/garmin";

export default function GarminPage() {
  const { theme: t } = useTheme();
  const [imported, setImported] = useState<GarminRound[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMock, setShowMock] = useState(false);

  const card = { backgroundColor: t.bgCard, borderRadius: t.cardRadius, padding: "16px", marginBottom: "14px", boxShadow: t.cardShadow };

  const handleFitFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true); setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const round = await parseFitFile(buffer);
      if (round) {
        setImported(prev => [round, ...prev]);
      } else {
        setError("Could not parse FIT file. Make sure it is a golf activity from Garmin Connect.");
      }
    } catch (err) {
      setError("Parse error: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    setImported(MOCK_GARMIN_ROUNDS);
    setShowMock(true);
  };

  const allRounds = showMock ? MOCK_GARMIN_ROUNDS : imported;

  return (
    <div style={{ padding: "20px", backgroundColor: t.bg, minHeight: "100vh", fontFamily: t.fontFamily }}>
      <div style={{ fontSize: "22px", fontWeight: "700", marginBottom: "6px", color: t.text, paddingTop: "40px" }}>Garmin</div>
      <div style={{ fontSize: "12px", color: t.textMuted, marginBottom: "20px" }}>Import rounds from your Garmin device</div>

      {/* Status banner */}
      <div style={{ ...card, border: `1px solid ${isGarminConfigured() ? t.success : t.warning}40` }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "24px" }}>{isGarminConfigured() ? "✅" : "⚠️"}</span>
          <div>
            <div style={{ fontSize: "13px", fontWeight: "700", color: t.text }}>
              {isGarminConfigured() ? "Garmin Connect linked" : "API not configured"}
            </div>
            <div style={{ fontSize: "11px", color: t.textMuted, marginTop: "2px" }}>
              {isGarminConfigured()
                ? "Your Garmin Connect account is linked. Rounds sync automatically."
                : "Apply for partner access at developer.garmin.com to enable auto-sync."}
            </div>
          </div>
        </div>
      </div>

      {/* Import options */}
      <div style={card}>
        <div style={{ fontSize: "14px", fontWeight: "700", color: t.text, marginBottom: "14px" }}>Import Rounds</div>

        {/* FIT file upload */}
        <div style={{ marginBottom: "16px" }}>
          <div style={{ fontSize: "12px", color: t.textMuted, marginBottom: "8px" }}>
            📁 Import from .FIT file (export from Garmin Connect app)
          </div>
          <label style={{ display: "block", padding: "14px", borderRadius: t.btnRadius, border: `2px dashed ${t.border}`, textAlign: "center", cursor: "pointer", color: t.textMuted, fontSize: "13px" }}>
            {loading ? "Parsing..." : "Tap to select .FIT file"}
            <input type="file" accept=".fit" onChange={handleFitFile} style={{ display: "none" }} disabled={loading} />
          </label>
          {error && <div style={{ color: t.danger, fontSize: "11px", marginTop: "8px" }}>{error}</div>}
        </div>

        <div style={{ textAlign: "center", color: t.textSubtle, fontSize: "11px", marginBottom: "16px" }}>— or —</div>

        {/* Mock data button */}
        <button onClick={loadMockData} style={{ width: "100%", padding: "12px", borderRadius: t.btnRadius, border: `1px solid ${t.border}`, backgroundColor: t.bgCardAlt, color: t.text, fontSize: "13px", fontWeight: "600", cursor: "pointer", fontFamily: t.fontFamily }}>
          🎮 Load sample Garmin data (5 rounds)
        </button>

        {/* OAuth connect (disabled until configured) */}
        <div style={{ marginTop: "12px", opacity: 0.4 }}>
          <button disabled style={{ width: "100%", padding: "12px", borderRadius: t.btnRadius, border: "none", backgroundColor: t.accent, color: t.accentText, fontSize: "13px", fontWeight: "700", cursor: "not-allowed", fontFamily: t.fontFamily }}>
            🔗 Connect Garmin Account (requires partner API key)
          </button>
          <div style={{ fontSize: "10px", color: t.textMuted, marginTop: "6px", textAlign: "center" }}>
            Apply at garmin.com/en-US/forms/GarminConnectDeveloperAccess
          </div>
        </div>
      </div>

      {/* Imported rounds */}
      {allRounds.length > 0 && (
        <div>
          <div style={{ fontSize: "14px", fontWeight: "700", color: t.text, marginBottom: "12px" }}>
            {showMock ? "📋 Sample Data" : "✅ Imported"} — {allRounds.length} rounds
          </div>
          {allRounds.map(r => {
            const conv = garminRoundToRound(r);
            const vsPar = conv.totalScore - conv.totalPar;
            const gir = Math.round(conv.holes.filter(h => h.gir).length / 18 * 100);
            const putts = conv.holes.reduce((s, h) => s + h.putts, 0);
            return (
              <div key={r.activityId} style={{ ...card, marginBottom: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontWeight: "700", fontSize: "14px", color: t.text }}>{r.courseName}</div>
                    <div style={{ fontSize: "11px", color: t.textMuted }}>{conv.date} · {r.deviceName}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "24px", fontWeight: "700", color: vsPar <= 0 ? t.success : vsPar <= 5 ? t.warning : t.danger }}>{conv.totalScore}</div>
                    <div style={{ fontSize: "11px", color: t.textMuted }}>{vsPar > 0 ? "+" : ""}{vsPar}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "12px", marginTop: "8px", paddingTop: "8px", borderTop: `1px solid ${t.border}`, fontSize: "11px", color: t.textMuted }}>
                  <span>GIR <b style={{ color: t.accent }}>{gir}%</b></span>
                  <span>Putts <b style={{ color: t.text }}>{putts}</b></span>
                  <span>Diff <b style={{ color: t.text }}>{conv.handicapDifferential.toFixed(1)}</b></span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* How to export from Garmin */}
      <div style={{ ...card, border: `1px solid ${t.border}` }}>
        <div style={{ fontSize: "13px", fontWeight: "700", color: t.text, marginBottom: "12px" }}>How to export from Garmin Connect</div>
        {[
          "Open Garmin Connect app on your phone",
          "Tap ☰ menu → Activities",
          "Select a Golf round",
          "Tap ··· menu → Export to FIT",
          "Share the .fit file and import above",
        ].map((step, i) => (
          <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
            <div style={{ width: "22px", height: "22px", borderRadius: "50%", backgroundColor: t.accentMuted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", color: t.accent, flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontSize: "12px", color: t.textMuted, paddingTop: "2px" }}>{step}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
