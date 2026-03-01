"use client";
import { ALL_ROUNDS, calcHandicap, calcHandicapTrend, calcGIR, calcFairways, calcPutts, calcUpAndDown, getHcpEquivalent } from "@/lib/data";
import { useTheme } from "@/lib/ThemeContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function Handicap() {
  const { theme: t } = useTheme();
  const rounds = ALL_ROUNDS;
  const current = calcHandicap(rounds);
  const trend = calcHandicapTrend(rounds);
  const diffs = rounds.map(r=>r.handicapDifferential);
  const best = Math.round(Math.min(...diffs)*10)/10;
  const worst = Math.round(Math.max(...diffs)*10)/10;
  const last5 = calcHandicap(rounds.slice(-5));
  const prev5 = calcHandicap(rounds.slice(-10,-5));
  const delta = Math.round((last5-prev5)*10)/10;
  const categories = [
    {label:"Off the Tee",metric:"fir" as const,value:calcFairways(rounds),unit:"% FIR"},
    {label:"Approach",metric:"gir" as const,value:calcGIR(rounds),unit:"% GIR"},
    {label:"Short Game",metric:"updown" as const,value:calcUpAndDown(rounds),unit:"% U&D"},
    {label:"Putting",metric:"putts" as const,value:calcPutts(rounds),unit:"/round"},
  ];
  const card = { backgroundColor:t.bgCard, borderRadius:t.cardRadius, padding:"16px", marginBottom:"14px", boxShadow:t.cardShadow };

  return (
    <div style={{ padding:"20px", backgroundColor:t.bg, minHeight:"100vh", fontFamily:t.fontFamily }}>
      <div style={{ fontSize:"22px",fontWeight:"700",marginBottom:"6px",color:t.text,paddingTop:"40px" }}>Handicap</div>
      <div style={{ fontSize:"12px",color:t.textMuted,marginBottom:"16px" }}>WHS — best 8 of last 20 × 0.96</div>
      <div style={{ ...card, textAlign:"center" }}>
        <div style={{ fontSize:"11px",color:t.textMuted,marginBottom:"4px" }}>Current Index</div>
        <div style={{ fontSize:"64px",fontWeight:"800",color:t.accent,lineHeight:1 }}>{current}</div>
        <div style={{ fontSize:"13px",color:delta<=0?t.success:t.danger,marginTop:"8px" }}>
          {delta<=0?"▼":"▲"} {Math.abs(delta)} vs previous 5 rounds
        </div>
      </div>
      <div style={{ display:"flex",gap:"10px",marginBottom:"14px" }}>
        {[{v:best,l:"Best Diff",c:t.success},{v:worst,l:"Worst Diff",c:t.danger},{v:rounds.length,l:"Rounds",c:t.text}].map(x=>(
          <div key={x.l} style={{ flex:1,...card,textAlign:"center",marginBottom:0 }}>
            <div style={{ fontSize:"18px",fontWeight:"700",color:x.c }}>{x.v}</div>
            <div style={{ fontSize:"10px",color:t.textMuted }}>{x.l}</div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"4px",color:t.text }}>Category Handicap Equivalents</div>
        <div style={{ fontSize:"11px",color:t.textMuted,marginBottom:"14px" }}>What your stats suggest per category</div>
        {categories.map(cat=>(
          <div key={cat.label} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${t.bgCardAlt}` }}>
            <div>
              <div style={{ fontSize:"13px",fontWeight:"600",color:t.text }}>{cat.label}</div>
              <div style={{ fontSize:"11px",color:t.textMuted }}>{cat.value} {cat.unit}</div>
            </div>
            <div style={{ backgroundColor:t.accentMuted,borderRadius:t.btnRadius,padding:"6px 12px" }}>
              <span style={{ color:t.accent,fontWeight:"700",fontSize:"12px" }}>{getHcpEquivalent(cat.metric,cat.value)}</span>
            </div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>Handicap Trend</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={trend} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
            <XAxis dataKey="date" tick={{fill:t.textMuted,fontSize:8}} tickFormatter={v=>v.slice(5)} />
            <YAxis tick={{fill:t.textMuted,fontSize:9}} reversed domain={["auto","auto"]} />
            <Tooltip contentStyle={{backgroundColor:t.bgCard,border:`1px solid ${t.border}`,fontSize:11,color:t.text}} />
            <ReferenceLine y={current} stroke={t.accent} strokeDasharray="3 3" />
            <Line type="monotone" dataKey="handicap" stroke={t.accent} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{ marginTop:"14px",backgroundColor:t.bgCardAlt,border:`1px solid ${t.accent}40`,borderRadius:t.cardRadius,padding:"14px" }}>
        <div style={{ fontSize:"12px",color:t.accent,fontWeight:"600",marginBottom:"6px" }}>🔗 Garmin Integration</div>
        <div style={{ fontSize:"11px",color:t.textMuted,lineHeight:"1.5" }}>Garmin Golf API available via enterprise partner program. Apply at developer.garmin.com. Covers round scores, GPS shot tracking, club distances, approach proximity.</div>
      </div>
    </div>
  );
}
