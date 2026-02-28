"use client";
import { useState } from "react";
import { ALL_ROUNDS, calcUpAndDown, calcFlagProximity, calcPutts, getHcpEquivalent } from "@/lib/data";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LineChart, Line } from "recharts";

export default function ShortGame() {
  const rounds = ALL_ROUNDS;
  const [upDownDef, setUpDownDef] = useState<"putt"|"distance">("putt");
  const [upDownDist, setUpDownDist] = useState(20);

  const upDown = upDownDef==="putt"
    ? calcUpAndDown(rounds)
    : (() => {
        let missed=0,saved=0;
        rounds.forEach(r=>r.holes.forEach(h=>{
          if(!h.gir && h.flagProximity!==null && h.flagProximity<=upDownDist){
            missed++; if(h.score<=h.par) saved++;
          }
        }));
        return missed?Math.round((saved/missed)*1000)/10:0;
      })();

  const avgProx = calcFlagProximity(rounds);
  const avgPutts = calcPutts(rounds);
  const upDownHcp = getHcpEquivalent("updown", upDown);
  const puttsHcp = getHcpEquivalent("putts", avgPutts);

  const proximityBuckets = [{label:"0-3m",max:3,count:0},{label:"3-6m",max:6,count:0},{label:"6-9m",max:9,count:0},{label:"9-12m",max:12,count:0},{label:"12m+",max:999,count:0}];
  rounds.forEach(r=>r.holes.forEach(h=>{
    if(h.flagProximity!==null){
      const b=proximityBuckets.find((bk,i)=>h.flagProximity!<=bk.max||(i===proximityBuckets.length-1));
      if(b) b.count++;
    }
  }));

  // Properly bucket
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

  return (
    <div style={{ padding:"20px" }}>
      <div style={{ fontSize:"22px",fontWeight:"700",marginBottom:"20px" }}>Short Game</div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px",marginBottom:"20px" }}>
        <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"12px",textAlign:"center" }}>
          <div style={{ fontSize:"22px",fontWeight:"700",color:"#22c55e" }}>{upDown}%</div>
          <div style={{ fontSize:"9px",color:"#888",marginTop:"2px" }}>Up & Down</div>
          <div style={{ fontSize:"10px",color:"#22c55e",fontWeight:"600",marginTop:"4px" }}>{upDownHcp}</div>
        </div>
        <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"12px",textAlign:"center" }}>
          <div style={{ fontSize:"22px",fontWeight:"700",color:"#a78bfa" }}>{avgPutts}</div>
          <div style={{ fontSize:"9px",color:"#888",marginTop:"2px" }}>Avg Putts</div>
          <div style={{ fontSize:"10px",color:"#a78bfa",fontWeight:"600",marginTop:"4px" }}>{puttsHcp}</div>
        </div>
        <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"12px",textAlign:"center" }}>
          <div style={{ fontSize:"22px",fontWeight:"700",color:"#f59e0b" }}>{avgProx}m</div>
          <div style={{ fontSize:"9px",color:"#888",marginTop:"2px" }}>Flag Prox</div>
          <div style={{ fontSize:"10px",color:avgProx<=3?"#22c55e":"#f59e0b",fontWeight:"600",marginTop:"4px" }}>{avgProx<=3?"🚩 Flag zone":""}</div>
        </div>
      </div>

      <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"16px",marginBottom:"14px" }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px" }}>Up & Down Definition</div>
        <div style={{ display:"flex",gap:"8px",marginBottom:"12px" }}>
          <button onClick={()=>setUpDownDef("putt")} style={{ flex:1,padding:"8px",borderRadius:"8px",border:"none",backgroundColor:upDownDef==="putt"?"#22c55e":"#222",color:upDownDef==="putt"?"#000":"#fff",fontSize:"11px",fontWeight:"600",cursor:"pointer" }}>1 putt + par or better</button>
          <button onClick={()=>setUpDownDef("distance")} style={{ flex:1,padding:"8px",borderRadius:"8px",border:"none",backgroundColor:upDownDef==="distance"?"#22c55e":"#222",color:upDownDef==="distance"?"#000":"#fff",fontSize:"11px",fontWeight:"600",cursor:"pointer" }}>By distance</button>
        </div>
        {upDownDef==="distance" && (
          <div>
            <div style={{ fontSize:"12px",color:"#888",marginBottom:"8px" }}>Max distance from green: <b style={{color:"#fff"}}>{upDownDist}m</b></div>
            <input type="range" min="5" max="50" value={upDownDist} onChange={e=>setUpDownDist(Number(e.target.value))} style={{ width:"100%",accentColor:"#22c55e" }} />
            <div style={{ fontSize:"10px",color:"#555",marginTop:"4px" }}>Typical chipping zone: 5-30m. Tour players: 80% success ≤20m.</div>
          </div>
        )}
        <div style={{ marginTop:"12px",backgroundColor:"#0a1a0a",borderRadius:"10px",padding:"12px",textAlign:"center" }}>
          <div style={{ fontSize:"28px",fontWeight:"700",color:"#22c55e" }}>{upDown}%</div>
          <div style={{ fontSize:"11px",color:"#888" }}>Up & Down Success • <span style={{color:"#22c55e"}}>{upDownHcp}</span></div>
        </div>
      </div>

      <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"16px",marginBottom:"14px" }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px" }}>🚩 Flag Proximity Distribution</div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={buckets} margin={{top:0,right:0,left:-20,bottom:0}}>
            <XAxis dataKey="label" tick={{fill:"#888",fontSize:9}} />
            <YAxis tick={{fill:"#888",fontSize:9}} />
            <Bar dataKey="count" radius={[4,4,0,0]}>
              {buckets.map((d,i)=><Cell key={i} fill={i===0?"#22c55e":i===1?"#4ade80":i===2?"#f59e0b":i===3?"#f97316":"#ef4444"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ fontSize:"10px",color:"#888",marginTop:"8px",textAlign:"center" }}>
          🚩 Within 2.5m (flag zone): <b style={{color:"#22c55e"}}>{rounds.reduce((s,r)=>s+r.holes.filter(h=>h.flagProximity!==null&&h.flagProximity<=2.5).length,0)}</b> shots
        </div>
      </div>

      <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"16px" }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px" }}>Putts per Round (last 20)</div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={puttTrend} margin={{top:5,right:10,left:-25,bottom:0}}>
            <XAxis dataKey="round" tick={{fill:"#888",fontSize:9}} />
            <YAxis tick={{fill:"#888",fontSize:9}} domain={["auto","auto"]} />
            <Line type="monotone" dataKey="putts" stroke="#a78bfa" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
