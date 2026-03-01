"use client";
import { ALL_ROUNDS, calcGIR, calcFairways, getHcpEquivalent } from "@/lib/data";
import { useTheme } from "@/lib/ThemeContext";
import { useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";

const PGA_PROX: Record<string, number> = { "50y":8.5,"75y":11.2,"100y":14.8,"125y":18.3,"150y":21.7,"175y":26.1,"200y":31.4 };
const COLLEGE_PROX: Record<string, number> = { "50y":10.2,"75y":14.1,"100y":18.6,"125y":23.4,"150y":28.9,"175y":34.2,"200y":40.1 };
const AMATEUR_PROX: Record<string, number> = { "50y":14.5,"75y":20.3,"100y":27.8,"125y":35.4,"150y":43.2,"175y":52.6,"200y":62.1 };

export default function Analysis() {
  const { theme: t } = useTheme();
  const rounds = ALL_ROUNDS;
  const [tab, setTab] = useState<"gir"|"proximity">("gir");
  const [proxRef, setProxRef] = useState<"pga"|"college"|"amateur">("pga");

  const scatterData = rounds.slice(-50).map(r => ({ gir: Math.round(r.holes.filter(h=>h.gir).length/18*100), score: r.totalScore }));
  const holeGIR = Array.from({length:18},(_,i)=>({ hole:i+1, gir:Math.round(rounds.filter(r=>r.holes[i]?.gir).length/rounds.length*100) }));
  const girRounds = rounds.filter(r=>r.holes.filter(h=>h.gir).length>=9);
  const nonGirRounds = rounds.filter(r=>r.holes.filter(h=>h.gir).length<9);
  const avgGIR = girRounds.length?(girRounds.reduce((s,r)=>s+r.holes.reduce((hs,h)=>hs+h.putts,0),0)/girRounds.length).toFixed(1):"—";
  const avgNoGIR = nonGirRounds.length?(nonGirRounds.reduce((s,r)=>s+r.holes.reduce((hs,h)=>hs+h.putts,0),0)/nonGirRounds.length).toFixed(1):"—";
  const girPct = calcGIR(rounds);
  const fwPct = calcFairways(rounds);

  const userAvg: Record<string,number[]> = {"50y":[],"75y":[],"100y":[],"125y":[],"150y":[],"175y":[],"200y":[]};
  rounds.forEach(r=>r.holes.forEach(h=>{
    if(h.approachDistance!==null&&h.flagProximity!==null){
      const d=h.approachDistance;
      if(d<63) userAvg["50y"].push(h.flagProximity);
      else if(d<88) userAvg["75y"].push(h.flagProximity);
      else if(d<113) userAvg["100y"].push(h.flagProximity);
      else if(d<138) userAvg["125y"].push(h.flagProximity);
      else if(d<163) userAvg["150y"].push(h.flagProximity);
      else if(d<188) userAvg["175y"].push(h.flagProximity);
      else userAvg["200y"].push(h.flagProximity);
    }
  }));
  const refData = proxRef==="pga"?PGA_PROX:proxRef==="college"?COLLEGE_PROX:AMATEUR_PROX;
  const proxData = Object.keys(refData).map(key=>({ dist:key, you:userAvg[key]?.length?parseFloat((userAvg[key].reduce((a,b)=>a+b,0)/userAvg[key].length).toFixed(1)):null, benchmark:refData[key] })).filter(d=>d.you!==null);

  const card = { backgroundColor:t.bgCard, borderRadius:t.cardRadius, padding:"16px", marginBottom:"14px", boxShadow:t.cardShadow };

  return (
    <div style={{ padding:"20px", backgroundColor:t.bg, minHeight:"100vh", fontFamily:t.fontFamily }}>
      <div style={{ fontSize:"22px", fontWeight:"700", marginBottom:"16px", color:t.text, paddingTop:"40px" }}>Analysis</div>
      <div style={{ display:"flex", gap:"10px", marginBottom:"16px" }}>
        {[{v:girPct,l:"GIR Rate",hk:"gir" as const},{v:fwPct,l:"Fairways",hk:"fir" as const}].map(x=>(
          <div key={x.l} style={{ flex:1, ...card, textAlign:"center", marginBottom:0 }}>
            <div style={{ fontSize:"26px", fontWeight:"700", color:t.accent }}>{x.v}%</div>
            <div style={{ fontSize:"10px", color:t.textMuted }}>{x.l}</div>
            <div style={{ fontSize:"11px", color:t.accent, fontWeight:"700", marginTop:"4px" }}>{getHcpEquivalent(x.hk,x.v)}</div>
          </div>
        ))}
        <div style={{ flex:1, ...card, textAlign:"center", marginBottom:0 }}>
          <div style={{ fontSize:"26px", fontWeight:"700", color:t.chartNeutral === t.accent ? t.text : "#a78bfa" }}>{avgGIR}</div>
          <div style={{ fontSize:"10px", color:t.textMuted }}>Putts (GIR)</div>
        </div>
      </div>
      <div style={{ display:"flex", gap:"8px", marginBottom:"16px" }}>
        <button onClick={()=>setTab("gir")} style={{ flex:1,padding:"8px",borderRadius:t.btnRadius,border:"none",backgroundColor:tab==="gir"?t.accent:t.bgCardAlt,color:tab==="gir"?t.accentText:t.text,fontWeight:"600",fontSize:"12px",cursor:"pointer",fontFamily:t.fontFamily }}>GIR Charts</button>
        <button onClick={()=>setTab("proximity")} style={{ flex:1,padding:"8px",borderRadius:t.btnRadius,border:"none",backgroundColor:tab==="proximity"?t.accent:t.bgCardAlt,color:tab==="proximity"?t.accentText:t.text,fontWeight:"600",fontSize:"12px",cursor:"pointer",fontFamily:t.fontFamily }}>Pitching ⚠️</button>
      </div>
      {tab==="gir"&&(<>
        <div style={card}>
          <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>GIR % vs Score</div>
          <ResponsiveContainer width="100%" height={160}>
            <ScatterChart margin={{top:5,right:10,bottom:5,left:-10}}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
              <XAxis dataKey="gir" name="GIR%" type="number" tick={{fill:t.textMuted,fontSize:9}} />
              <YAxis dataKey="score" name="Score" type="number" tick={{fill:t.textMuted,fontSize:9}} />
              <Tooltip contentStyle={{backgroundColor:t.bgCard,border:`1px solid ${t.border}`,fontSize:11,color:t.text}} cursor={{strokeDasharray:"3 3"}} />
              <Scatter data={scatterData} fill={t.accent} fillOpacity={0.6} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>Avg Putts: GIR vs Miss</div>
          <div style={{ display:"flex",gap:"10px" }}>
            <div style={{ flex:1,backgroundColor:t.bgCardAlt,borderRadius:t.cardRadius,padding:"14px",textAlign:"center" }}>
              <div style={{ fontSize:"24px",fontWeight:"700",color:t.success }}>{avgGIR}</div>
              <div style={{ fontSize:"10px",color:t.textMuted,marginTop:"4px" }}>GIR rounds</div>
            </div>
            <div style={{ flex:1,backgroundColor:t.bgCardAlt,borderRadius:t.cardRadius,padding:"14px",textAlign:"center" }}>
              <div style={{ fontSize:"24px",fontWeight:"700",color:t.danger }}>{avgNoGIR}</div>
              <div style={{ fontSize:"10px",color:t.textMuted,marginTop:"4px" }}>Missed GIR</div>
            </div>
          </div>
        </div>
        <div style={card}>
          <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>GIR % by Hole</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={holeGIR} margin={{top:0,right:0,left:-25,bottom:0}}>
              <XAxis dataKey="hole" tick={{fill:t.textMuted,fontSize:9}} />
              <YAxis tick={{fill:t.textMuted,fontSize:9}} />
              <Bar dataKey="gir" radius={[3,3,0,0]}>
                {holeGIR.map((d,i)=><Cell key={i} fill={d.gir>=55?t.success:d.gir>=40?t.warning:t.danger} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </>)}
      {tab==="proximity"&&(
        <div style={card}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"10px" }}>
            <div style={{ fontSize:"13px",fontWeight:"600",color:t.text }}>Pitching Proximity</div>
            <span style={{ fontSize:"10px",color:t.warning }}>⚠️ approximate</span>
          </div>
          <div style={{ display:"flex",gap:"6px",marginBottom:"14px" }}>
            {(["pga","college","amateur"] as const).map(x=>(
              <button key={x} onClick={()=>setProxRef(x)} style={{ flex:1,padding:"6px",borderRadius:t.btnRadius,border:"none",backgroundColor:proxRef===x?t.accent:t.bgCardAlt,color:proxRef===x?t.accentText:t.text,fontSize:"10px",fontWeight:"600",cursor:"pointer",fontFamily:t.fontFamily }}>
                {x==="pga"?"PGA Tour":x==="college"?"College":"Amateur"}
              </button>
            ))}
          </div>
          {proxData.length>0?(
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={proxData} margin={{top:0,right:0,left:-20,bottom:0}}>
                <XAxis dataKey="dist" tick={{fill:t.textMuted,fontSize:9}} />
                <YAxis tick={{fill:t.textMuted,fontSize:9}} unit="m" />
                <Tooltip contentStyle={{backgroundColor:t.bgCard,border:`1px solid ${t.border}`,fontSize:11,color:t.text}} />
                <Bar dataKey="you" name="You" fill={t.chartPositive} radius={[3,3,0,0]} />
                <Bar dataKey="benchmark" name="Benchmark" fill={t.chartNeutral} radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ):(
            <div style={{ textAlign:"center",padding:"30px",color:t.textMuted,fontSize:"13px" }}>Not enough approach data yet.</div>
          )}
          <div style={{ fontSize:"10px",color:t.textSubtle,marginTop:"8px" }}>Lower = closer to flag. Data: PGA ShotLink / NCAA / Arccos.</div>
        </div>
      )}
    </div>
  );
}
