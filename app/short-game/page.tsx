"use client";
import { useState } from "react";
import { ALL_ROUNDS, calcUpAndDown, calcFlagProximity, calcPutts, getHcpEquivalent } from "@/lib/data";
import { useTheme } from "@/lib/ThemeContext";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LineChart, Line } from "recharts";

export default function ShortGame() {
  const { theme: t } = useTheme();
  const rounds = ALL_ROUNDS;
  const [upDownDef, setUpDownDef] = useState<"putt"|"distance">("putt");
  const [upDownDist, setUpDownDist] = useState(20);

  const upDown = upDownDef==="putt" ? calcUpAndDown(rounds) : (() => {
    let missed=0,saved=0;
    rounds.forEach(r=>r.holes.forEach(h=>{ if(!h.gir&&h.flagProximity!==null&&h.flagProximity<=upDownDist){missed++;if(h.score<=h.par)saved++;} }));
    return missed?Math.round((saved/missed)*1000)/10:0;
  })();

  const avgProx = calcFlagProximity(rounds);
  const avgPutts = calcPutts(rounds);
  const upDownHcp = getHcpEquivalent("updown", upDown);
  const puttsHcp = getHcpEquivalent("putts", avgPutts);

  const buckets = [{label:"0-3m",count:0},{label:"3-6m",count:0},{label:"6-9m",count:0},{label:"9-12m",count:0},{label:"12m+",count:0}];
  rounds.forEach(r=>r.holes.forEach(h=>{
    if(h.flagProximity!==null){
      if(h.flagProximity<=3) buckets[0].count++;
      else if(h.flagProximity<=6) buckets[1].count++;
      else if(h.flagProximity<=9) buckets[2].count++;
      else if(h.flagProximity<=12) buckets[3].count++;
      else buckets[4].count++;
    }
  }));

  const puttTrend = rounds.slice(-20).map((r,i)=>({round:i+1,putts:r.holes.reduce((s,h)=>s+h.putts,0)}));
  const card = { backgroundColor:t.bgCard, borderRadius:t.cardRadius, padding:"16px", marginBottom:"14px", boxShadow:t.cardShadow };

  return (
    <div style={{ padding:"20px", backgroundColor:t.bg, minHeight:"100vh", fontFamily:t.fontFamily }}>
      <div style={{ fontSize:"22px", fontWeight:"700", marginBottom:"20px", color:t.text, paddingTop:"40px" }}>Short Game</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"10px", marginBottom:"20px" }}>
        {[{v:`${upDown}%`,l:"Up & Down",sub:upDownHcp},{v:String(avgPutts),l:"Avg Putts",sub:puttsHcp},{v:`${avgProx}m`,l:"Flag Prox",sub:avgProx<=3?"🚩 Flag zone":""}].map(x=>(
          <div key={x.l} style={{ ...card, textAlign:"center", marginBottom:0 }}>
            <div style={{ fontSize:"20px", fontWeight:"700", color:t.accent }}>{x.v}</div>
            <div style={{ fontSize:"9px", color:t.textMuted, marginTop:"2px" }}>{x.l}</div>
            {x.sub&&<div style={{ fontSize:"10px", color:t.accent, fontWeight:"600", marginTop:"4px" }}>{x.sub}</div>}
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{ fontSize:"13px", fontWeight:"600", marginBottom:"12px", color:t.text }}>Up & Down Definition</div>
        <div style={{ display:"flex", gap:"8px", marginBottom:"12px" }}>
          <button onClick={()=>setUpDownDef("putt")} style={{ flex:1,padding:"8px",borderRadius:t.btnRadius,border:"none",backgroundColor:upDownDef==="putt"?t.accent:t.bgCardAlt,color:upDownDef==="putt"?t.accentText:t.text,fontSize:"11px",fontWeight:"600",cursor:"pointer",fontFamily:t.fontFamily }}>1 putt + par</button>
          <button onClick={()=>setUpDownDef("distance")} style={{ flex:1,padding:"8px",borderRadius:t.btnRadius,border:"none",backgroundColor:upDownDef==="distance"?t.accent:t.bgCardAlt,color:upDownDef==="distance"?t.accentText:t.text,fontSize:"11px",fontWeight:"600",cursor:"pointer",fontFamily:t.fontFamily }}>By distance</button>
        </div>
        {upDownDef==="distance"&&(
          <div>
            <div style={{ fontSize:"12px",color:t.textMuted,marginBottom:"8px" }}>Max distance: <b style={{color:t.text}}>{upDownDist}m</b></div>
            <input type="range" min="5" max="50" value={upDownDist} onChange={e=>setUpDownDist(Number(e.target.value))} style={{ width:"100%",accentColor:t.accent }} />
          </div>
        )}
        <div style={{ marginTop:"12px",backgroundColor:t.bgCardAlt,borderRadius:t.cardRadius,padding:"12px",textAlign:"center" }}>
          <div style={{ fontSize:"28px",fontWeight:"700",color:t.accent }}>{upDown}%</div>
          <div style={{ fontSize:"11px",color:t.textMuted }}>Up & Down • <span style={{color:t.accent}}>{upDownHcp}</span></div>
        </div>
      </div>
      <div style={card}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>🚩 Flag Proximity Distribution</div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={buckets} margin={{top:0,right:0,left:-20,bottom:0}}>
            <XAxis dataKey="label" tick={{fill:t.textMuted,fontSize:9}} />
            <YAxis tick={{fill:t.textMuted,fontSize:9}} />
            <Bar dataKey="count" radius={[4,4,0,0]}>
              {buckets.map((_,i)=><Cell key={i} fill={i===0?t.success:i===1?t.chartPositive:i===2?t.warning:i===3?"#f97316":t.danger} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={card}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>Putts per Round (last 20)</div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={puttTrend} margin={{top:5,right:10,left:-25,bottom:0}}>
            <XAxis dataKey="round" tick={{fill:t.textMuted,fontSize:9}} />
            <YAxis tick={{fill:t.textMuted,fontSize:9}} domain={["auto","auto"]} />
            <Line type="monotone" dataKey="putts" stroke={t.accent} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
