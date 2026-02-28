"use client";
import { useState } from "react";
import { ALL_ROUNDS, Round } from "@/lib/data";

function Scorecard({ round, onClose, onUpdateGIR, onUpdateFIR }: {
  round: Round;
  onClose: ()=>void;
  onUpdateGIR: (roundId:string, holeNum:number, gir:boolean)=>void;
  onUpdateFIR: (roundId:string, holeNum:number, fir:boolean)=>void;
}) {
  return (
    <div style={{ position:"fixed",inset:0,backgroundColor:"#0a0a0a",zIndex:200,overflowY:"auto",paddingBottom:"80px" }}>
      <div style={{ padding:"20px",maxWidth:"430px",margin:"0 auto" }}>
        <div style={{ display:"flex",alignItems:"center",gap:"12px",marginBottom:"20px" }}>
          <button onClick={onClose} style={{ background:"none",border:"none",color:"#22c55e",fontSize:"24px",cursor:"pointer" }}>←</button>
          <div>
            <div style={{ fontWeight:"700",fontSize:"16px" }}>{round.course}</div>
            <div style={{ fontSize:"12px",color:"#888" }}>{round.date}</div>
          </div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"6px",marginBottom:"20px" }}>
          {[{l:"Score",v:round.totalScore},{l:"vs Par",v:round.totalScore-round.totalPar>0?`+${round.totalScore-round.totalPar}`:round.totalScore-round.totalPar},{l:"Stableford",v:round.totalStableford},{l:"Diff",v:round.handicapDifferential.toFixed(1)}].map(x=>(
            <div key={x.l} style={{ backgroundColor:"#111",borderRadius:"10px",padding:"10px",textAlign:"center" }}>
              <div style={{ fontSize:"18px",fontWeight:"700",color:"#22c55e" }}>{x.v}</div>
              <div style={{ fontSize:"9px",color:"#888",marginTop:"2px" }}>{x.l}</div>
            </div>
          ))}
        </div>
        {round.hasUncertainData && (
          <div style={{ backgroundColor:"#1a1500",border:"1px solid #f59e0b",borderRadius:"10px",padding:"12px",marginBottom:"16px",fontSize:"12px",color:"#f59e0b" }}>
            ⚠️ Some holes have GPS uncertainty. Tap GIR/FIR to correct.
          </div>
        )}
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",fontSize:"11px" }}>
            <thead>
              <tr style={{ color:"#888" }}>
                {["Hole","Par","SI","Score","SF","GIR","FIR","Putts","Prox"].map(h=>(
                  <th key={h} style={{ padding:"6px 4px",textAlign:"center",borderBottom:"1px solid #222" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {round.holes.map(h=>{
                const vsPar=h.score-h.par;
                const scoreColor=vsPar<=-2?"#22c55e":vsPar===-1?"#86efac":vsPar===0?"#fff":vsPar===1?"#fca5a5":"#ef4444";
                return (
                  <tr key={h.number} style={{ borderBottom:"1px solid #111" }}>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:"#888" }}>{h.number}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center" }}>{h.par}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:"#888" }}>{h.strokeIndex}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center" }}>
                      <span style={{ backgroundColor:vsPar===0?"transparent":vsPar<0?"#052e16":vsPar===1?"#2a0a0a":"#1a0000",color:scoreColor,padding:"2px 6px",borderRadius:"50%",fontWeight:"700",display:"inline-block",minWidth:"22px" }}>{h.score}</span>
                    </td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:"#22c55e" }}>{h.stableford}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center" }}>
                      <button onClick={()=>onUpdateGIR(round.id,h.number,!h.gir)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:"14px" }}>
                        {h.girUncertain?"🟡":h.gir?"🟢":"⚪"}
                      </button>
                    </td>
                    <td style={{ padding:"7px 4px",textAlign:"center" }}>
                      <button onClick={()=>onUpdateFIR(round.id,h.number,!h.fairwayHit)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:"14px" }}>
                        {h.par===3?"—":h.firUncertain?"🟡":h.fairwayHit?"🟢":"⚪"}
                      </button>
                    </td>
                    <td style={{ padding:"7px 4px",textAlign:"center" }}>{h.putts}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:"#888" }}>{h.flagProximity?`${h.flagProximity}m`:"—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop:"16px",fontSize:"10px",color:"#555",textAlign:"center" }}>
          🟢 Confirmed &nbsp;🟡 GPS uncertain (tap to correct) &nbsp;⚪ Miss
        </div>
      </div>
    </div>
  );
}

export default function Rounds() {
  const [rounds, setRounds] = useState(ALL_ROUNDS);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"date"|"score"|"name">("date");
  const [selected, setSelected] = useState<Round|null>(null);

  const updateGIR = (roundId: string, holeNum: number, gir: boolean) => {
    setRounds(prev=>prev.map(r=>r.id!==roundId?r:{...r,holes:r.holes.map(h=>h.number!==holeNum?h:{...h,gir,girUncertain:false})}));
    if(selected?.id===roundId) setSelected(prev=>prev?{...prev,holes:prev.holes.map(h=>h.number!==holeNum?h:{...h,gir,girUncertain:false})}:null);
  };
  const updateFIR = (roundId: string, holeNum: number, fir: boolean) => {
    setRounds(prev=>prev.map(r=>r.id!==roundId?r:{...r,holes:r.holes.map(h=>h.number!==holeNum?h:{...h,fairwayHit:fir,firUncertain:false})}));
    if(selected?.id===roundId) setSelected(prev=>prev?{...prev,holes:prev.holes.map(h=>h.number!==holeNum?h:{...h,fairwayHit:fir,firUncertain:false})}:null);
  };

  const filtered = rounds
    .filter(r=>r.course.toLowerCase().includes(search.toLowerCase())||r.date.includes(search))
    .sort((a,b)=>{
      if(sort==="score") return a.totalScore-b.totalScore;
      if(sort==="name") return a.course.localeCompare(b.course);
      return b.date.localeCompare(a.date);
    });

  if(selected) return <Scorecard round={selected} onClose={()=>setSelected(null)} onUpdateGIR={updateGIR} onUpdateFIR={updateFIR} />;

  return (
    <div style={{ padding:"20px" }}>
      <div style={{ fontSize:"22px",fontWeight:"700",marginBottom:"16px" }}>Rounds</div>
      <input
        value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search course or date..."
        style={{ width:"100%",padding:"10px 14px",borderRadius:"10px",border:"1px solid #333",backgroundColor:"#111",color:"#fff",fontSize:"13px",marginBottom:"12px",boxSizing:"border-box" }}
      />
      <div style={{ display:"flex",gap:"8px",marginBottom:"16px" }}>
        {(["date","score","name"] as const).map(s=>(
          <button key={s} onClick={()=>setSort(s)} style={{ flex:1,padding:"7px",borderRadius:"8px",border:"none",backgroundColor:sort===s?"#22c55e":"#222",color:sort===s?"#000":"#fff",fontSize:"11px",fontWeight:"600",cursor:"pointer",textTransform:"capitalize" }}>{s}</button>
        ))}
      </div>
      <div style={{ fontSize:"12px",color:"#888",marginBottom:"12px" }}>{filtered.length} rounds</div>
      <div style={{ display:"flex",flexDirection:"column",gap:"8px" }}>
        {filtered.map(r=>{
          const vsPar=r.totalScore-r.totalPar;
          const gir=Math.round(r.holes.filter(h=>h.gir).length/18*100);
          const putts=r.holes.reduce((s,h)=>s+h.putts,0);
          const fw=r.holes.filter(h=>h.par!==3);
          const fwPct=fw.length?Math.round(fw.filter(h=>h.fairwayHit).length/fw.length*100):0;
          return (
            <div key={r.id} onClick={()=>setSelected(r)} style={{ backgroundColor:"#111",borderRadius:"12px",padding:"14px",cursor:"pointer",border:r.hasUncertainData?"1px solid #f59e0b40":"1px solid transparent" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontWeight:"600",fontSize:"14px",display:"flex",alignItems:"center",gap:"6px" }}>
                    {r.course}
                    {r.hasUncertainData && <span style={{ fontSize:"10px",color:"#f59e0b" }}>⚠️ GPS</span>}
                  </div>
                  <div style={{ fontSize:"11px",color:"#888",marginTop:"2px" }}>{r.date}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <span style={{ fontSize:"24px",fontWeight:"700",color:vsPar<=0?"#22c55e":vsPar<=5?"#f59e0b":"#ef4444" }}>{r.totalScore}</span>
                  <div style={{ fontSize:"11px",color:"#888" }}>{vsPar>0?"+":""}{vsPar} • {r.totalStableford}pts</div>
                </div>
              </div>
              <div style={{ display:"flex",gap:"12px",marginTop:"10px",paddingTop:"8px",borderTop:"1px solid #1f1f1f",fontSize:"11px",color:"#888" }}>
                <span>GIR <b style={{color:"#22c55e"}}>{gir}%</b></span>
                <span>FW <b style={{color:"#fff"}}>{fwPct}%</b></span>
                <span>Putts <b style={{color:"#fff"}}>{putts}</b></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
