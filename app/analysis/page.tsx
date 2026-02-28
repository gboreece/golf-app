"use client";
import { ALL_ROUNDS, calcGIR, calcFairways, calcProximityByDistance, PGA_PROXIMITY, COLLEGE_PROXIMITY, AMATEUR_PROXIMITY, getHcpEquivalent } from "@/lib/data";
import { useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";

export default function Analysis() {
  const rounds = ALL_ROUNDS;
  const [proximityRef, setProximityRef] = useState<"pga"|"college"|"amateur">("pga");

  const scatterData = rounds.map(r => ({
    gir: Math.round(r.holes.filter(h => h.gir).length / 18 * 100),
    score: r.totalScore,
  }));

  const holeGIR = Array.from({ length: 18 }, (_, i) => ({
    hole: i + 1,
    gir: Math.round(rounds.filter(r => r.holes[i].gir).length / rounds.length * 100),
  }));

  const userProx = calcProximityByDistance(rounds);
  const refData = proximityRef === "pga" ? PGA_PROXIMITY : proximityRef === "college" ? COLLEGE_PROXIMITY : AMATEUR_PROXIMITY;

  const proximityData = Object.keys(refData).map(d => {
    const dist = Number(d);
    const userData = userProx[dist];
    return {
      dist: `${d}y`,
      user: userData ? userData[0] : null,
      ref: refData[dist],
    };
  }).filter(d => d.user !== null);

  const girPct = calcGIR(rounds);
  const fwPct = calcFairways(rounds);
  const girHcp = getHcpEquivalent("gir", girPct);
  const fwHcp = getHcpEquivalent("fir", fwPct);

  const girRounds = rounds.filter(r => r.holes.filter(h => h.gir).length >= 9);
  const nonGirRounds = rounds.filter(r => r.holes.filter(h => h.gir).length < 9);
  const avgPuttsGIR = girRounds.length
    ? Math.round(girRounds.reduce((s, r) => s + r.holes.reduce((hs, h) => hs + h.putts, 0), 0) / girRounds.length * 10) / 10
    : 0;
  const avgPuttsNoGIR = nonGirRounds.length
    ? Math.round(nonGirRounds.reduce((s, r) => s + r.holes.reduce((hs, h) => hs + h.putts, 0), 0) / nonGirRounds.length * 10) / 10
    : 0;

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ fontSize: "22px", fontWeight: "700", marginBottom: "20px" }}>GIR Analysis</div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        <div style={{ flex: 1, backgroundColor: "#111", borderRadius: "12px", padding: "14px", textAlign: "center" }}>
          <div style={{ fontSize: "26px", fontWeight: "700", color: "#22c55e" }}>{girPct}%</div>
          <div style={{ fontSize: "10px", color: "#888" }}>GIR Rate</div>
          <div style={{ fontSize: "11px", color: "#22c55e", fontWeight: "600", marginTop: "4px" }}>{girHcp}</div>
        </div>
        <div style={{ flex: 1, backgroundColor: "#111", borderRadius: "12px", padding: "14px", textAlign: "center" }}>
          <div style={{ fontSize: "26px", fontWeight: "700", color: "#3b82f6" }}>{fwPct}%</div>
          <div style={{ fontSize: "10px", color: "#888" }}>Fairways Hit</div>
          <div style={{ fontSize: "11px", color: "#3b82f6", fontWeight: "600", marginTop: "4px" }}>{fwHcp}</div>
        </div>
      </div>

      <div style={{ backgroundColor: "#111", borderRadius: "12px", padding: "16px", marginBottom: "14px" }}>
        <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "12px" }}>GIR % vs Score</div>
        <ResponsiveContainer width="100%" height={160}>
          <ScatterChart margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#222" />
            <XAxis dataKey="gir" name="GIR%" tick={{ fill: "#888", fontSize: 9 }} />
            <YAxis dataKey="score" name="Score" tick={{ fill: "#888", fontSize: 9 }} />
            <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #333", fontSize: 11 }} />
            <Scatter data={scatterData} fill="#22c55e" fillOpacity={0.5} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div style={{ backgroundColor: "#111", borderRadius: "12px", padding: "16px", marginBottom: "14px" }}>
        <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "12px" }}>Putts: GIR vs Missed GIR</div>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: 1, backgroundColor: "#0a1f0a", borderRadius: "10px", padding: "12px", textAlign: "center" }}>
            <div style={{ fontSize: "22px", fontWeight: "700", color: "#22c55e" }}>{avgPuttsGIR}</div>
            <div style={{ fontSize: "10px", color: "#888" }}>avg putts (GIR)</div>
          </div>
          <div style={{ flex: 1, backgroundColor: "#1f0a0a", borderRadius: "10px", padding: "12px", textAlign: "center" }}>
            <div style={{ fontSize: "22px", fontWeight: "700", color: "#ef4444" }}>{avgPuttsNoGIR}</div>
            <div style={{ fontSize: "10px", color: "#888" }}>avg putts (no GIR)</div>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: "#111", borderRadius: "12px", padding: "16px", marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <div style={{ fontSize: "13px", fontWeight: "600" }}>Pitching Proximity</div>
          <span style={{ fontSize: "10px", color: "#f59e0b" }}>⚠️ approx</span>
        </div>
        <div style={{ display: "flex", gap: "6px", marginBottom: "12px" }}>
          {(["pga", "college", "amateur"] as const).map(t => (
            <button key={t} onClick={() => setProximityRef(t)} style={{ flex: 1, padding: "6px", borderRadius: "8px", border: "none", backgroundColor: proximityRef === t ? "#22c55e" : "#222", color: proximityRef === t ? "#000" : "#fff", fontSize: "10px", fontWeight: "600", cursor: "pointer" }}>
              {t === "pga" ? "PGA Tour" : t === "college" ? "College" : "Amateur"}
            </button>
          ))}
        </div>
        {proximityData.length > 0 ? (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={proximityData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="dist" tick={{ fill: "#888", fontSize: 9 }} />
              <YAxis tick={{ fill: "#888", fontSize: 9 }} />
              <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #333", fontSize: 11 }} />
              <Bar dataKey="user" name="You" fill="#22c55e" radius={[3, 3, 0, 0]} />
              <Bar dataKey="ref" name="Benchmark" fill="#444" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ textAlign: "center", color: "#888", fontSize: "12px", padding: "20px" }}>Not enough approach data yet</div>
        )}
        <div style={{ fontSize: "10px", color: "#555", marginTop: "8px" }}>⚠️ Based on published PGA ShotLink, NCAA, and Arccos amateur averages. Approximate only.</div>
      </div>

      <div style={{ backgroundColor: "#111", borderRadius: "12px", padding: "16px" }}>
        <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "12px" }}>GIR % by Hole</div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={holeGIR} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
            <XAxis dataKey="hole" tick={{ fill: "#888", fontSize: 9 }} />
            <YAxis tick={{ fill: "#888", fontSize: 9 }} />
            <Bar dataKey="gir" radius={[3, 3, 0, 0]}>
              {holeGIR.map((d, i) => (
                <Cell key={i} fill={d.gir >= 55 ? "#22c55e" : d.gir >= 40 ? "#f59e0b" : "#ef4444"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
