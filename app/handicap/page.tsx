"use client";
import { ALL_ROUNDS, calcHandicap, calcHandicapTrend, calcGIR, calcFairways, calcPutts, calcUpAndDown, getHcpEquivalent } from "@/lib/data";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function Handicap() {
  const rounds = ALL_ROUNDS;
  const current = calcHandicap(rounds);
  const trend = calcHandicapTrend(rounds);
  const diffs = rounds.map(r=>r.handicapDifferential);
  const best = Math.min(...diffs);
  const worst = Math.max(...diffs);
  const last5 = calcHandicap(rounds.slice(-5));
  const prev5 = calcHandicap(rounds.slice(-10,-5));
  const delta = Math.round((last5-prev5)*10)/10;

  const categories = [
    { label:"Off the Tee", metric:"fir" as const, value:calcFairways(rounds), unit:"% FIR" },
    { label:"Approach", metric:"gir" as const, value:calcGIR(rounds), unit:"% GIR" },
    { label:"Short Game", metric:"updown" as const, value:calcUpAndDown(rounds), unit:"% U&D" },
    { label:"Putting", metric:"putts" as const, value:calcPutts(rounds), unit:"/round" },
  ];

  return (
    <div style={{ padding:"20px" }}>
      <div style={{ fontSize:"22px",fontWeight:"700",marginBottom:"6px" }}>Handicap</div>
      <div style={{ fontSize:"12px",color:"#888",marginBottom:"16px" }}>WHS — best 8 of last 20 × 0.96</div>

      <div style={{ backgroundColor:"#111",borderRadius:"16px",padding:"20px",textAlign:"center",marginBottom:"14px" }}>
        <div style={{ fontSize:"11px",color:"#888",marginBottom:"4px" }}>Current Index</div>
        <div style={{ fontSize:"64px",fontWeight:"800",color:"#22c55e",lineHeight:1 }}>{current}</div>
        <div style={{ fontSize:"13px",color:delta<=0?"#22c55e":"#ef4444",marginTop:"8px" }}>
          {delta<=0?"▼":"▲"} {Math.abs(delta)} vs previous 5 rounds
        </div>
      </div>

      <div style={{ display:"flex",gap:"10px",marginBottom:"14px" }}>
        <div style={{ flex:1,backgroundColor:"#111",borderRadius:"12px",padding:"14px",textAlign:"center" }}>
          <div style={{ fontSize:"18px",fontWeight:"700",color:"#22c55e" }}>{Math.round(best*10)/10}</div>
          <div style={{ fontSize:"10px",color:"#888" }}>Best Diff</div>
        </div>
        <div style={{ flex:1,backgroundColor:"#111",borderRadius:"12px",padding:"14px",textAlign:"center" }}>
          <div style={{ fontSize:"18px",fontWeight:"700",color:"#ef4444" }}>{Math.round(worst*10)/10}</div>
          <div style={{ fontSize:"10px",color:"#888" }}>Worst Diff</div>
        </div>
        <div style={{ flex:1,backgroundColor:"#111",borderRadius:"12px",padding:"14px",textAlign:"center" }}>
          <div style={{ fontSize:"18px",fontWeight:"700",color:"#fff" }}>{rounds.length}</div>
          <div style={{ fontSize:"10px",color:"#888" }}>Rounds</div>
        </div>
      </div>

      <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"16px",marginBottom:"14px" }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"4px" }}>Category Handicap Equivalents</div>
        <div style={{ fontSize:"11px",color:"#888",marginBottom:"14px" }}>What your stats suggest per category</div>
        {categories.map(cat=>(
          <div key={cat.label} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #1f1f1f" }}>
            <div>
              <div style={{ fontSize:"13px",fontWeight:"600" }}>{cat.label}</div>
              <div style={{ fontSize:"11px",color:"#888" }}>{cat.value} {cat.unit}</div>
            </div>
            <div style={{ backgroundColor:"#0a2a0a",borderRadius:"8px",padding:"6px 12px" }}>
              <span style={{ color:"#22c55e",fontWeight:"700",fontSize:"12px" }}>{getHcpEquivalent(cat.metric,cat.value)}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"16px" }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px" }}>Handicap Trend</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={trend} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
            <XAxis dataKey="date" tick={{fill:"#888",fontSize:8}} tickFormatter={v=>v.slice(5)} />
            <YAxis tick={{fill:"#888",fontSize:9}} reversed domain={["auto","auto"]} />
            <Tooltip contentStyle={{backgroundColor:"#111",border:"1px solid #333",fontSize:11}} />
            <ReferenceLine y={current} stroke="#22c55e" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="handicap" stroke="#22c55e" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop:"14px",backgroundColor:"#0a0a1a",border:"1px solid #3b82f6",borderRadius:"12px",padding:"14px" }}>
        <div style={{ fontSize:"12px",color:"#3b82f6",fontWeight:"600",marginBottom:"6px" }}>🔗 Garmin Integration</div>
        <div style={{ fontSize:"11px",color:"#888",lineHeight:"1.5" }}>
          Garmin Golf data is available via the <b style={{color:"#fff"}}>Garmin Health API</b> (enterprise partner program) and <b style={{color:"#fff"}}>Connect IQ</b> SDK for watch apps. Available data: round scores, hole-by-hole GPS shot tracking, club distances, green proximity, and handicap index. Apply at: developer.garmin.com
        </div>
      </div>
    </div>
  );
}
