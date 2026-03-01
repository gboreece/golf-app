"use client";
import { useState } from "react";
import { ALL_ROUNDS, Round } from "@/lib/data";
import { useTheme } from "@/lib/ThemeContext";

function Scorecard({ round, onClose, onUpdateGIR, onUpdateFIR }: {
  round: Round; onClose:()=>void;
  onUpdateGIR:(id:string,hole:number,v:boolean)=>void;
  onUpdateFIR:(id:string,hole:number,v:boolean)=>void;
}) {
  const { theme: t } = useTheme();
  return (
    <div style={{ position:"fixed",inset:0,backgroundColor:t.bg,zIndex:200,overflowY:"auto",paddingBottom:"80px",fontFamily:t.fontFamily }}>
      <div style={{ padding:"20px",maxWidth:"430px",margin:"0 auto" }}>
        <div style={{ display:"flex",alignItems:"center",gap:"12px",marginBottom:"20px",paddingTop:"8px" }}>
          <button onClick={onClose} style={{ background:"none",border:"none",color:t.accent,fontSize:"24px",cursor:"pointer" }}>←</button>
          <div>
            <div style={{ fontWeight:"700",fontSize:"16px",color:t.text }}>{round.course}</div>
            <div style={{ fontSize:"12px",color:t.textMuted }}>{round.date}</div>
          </div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"6px",marginBottom:"20px" }}>
          {[{l:"Score",v:round.totalScore},{l:"vs Par",v:round.totalScore-round.totalPar>0?`+${round.totalScore-round.totalPar}`:round.totalScore-round.totalPar},{l:"Stableford",v:round.totalStableford},{l:"Diff",v:round.handicapDifferential.toFixed(1)}].map(x=>(
            <div key={x.l} style={{ backgroundColor:t.bgCard,borderRadius:t.cardRadius,padding:"10px",textAlign:"center",boxShadow:t.cardShadow }}>
              <div style={{ fontSize:"18px",fontWeight:"700",color:t.accent }}>{x.v}</div>
              <div style={{ fontSize:"9px",color:t.textMuted,marginTop:"2px" }}>{x.l}</div>
            </div>
          ))}
        </div>
        {round.hasUncertainData && (
          <div style={{ backgroundColor:t.bgCardAlt,border:`1px solid ${t.warning}`,borderRadius:t.cardRadius,padding:"12px",marginBottom:"16px",fontSize:"12px",color:t.warning }}>
            ⚠️ GPS uncertainty on some holes. Tap GIR/FIR to correct.
          </div>
        )}
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",fontSize:"11px",fontFamily:t.fontFamily }}>
            <thead>
              <tr style={{ color:t.textMuted }}>
                {["Hole","Par","SI","Score","SF","GIR","FIR","Putts","Prox"].map(h=>(
                  <th key={h} style={{ padding:"6px 4px",textAlign:"center",borderBottom:`1px solid ${t.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {round.holes.map(h=>{
                const vsPar=h.score-h.par;
                const scoreColor=vsPar<=-2?t.success:vsPar===-1?t.chartPositive:vsPar===0?t.text:vsPar===1?t.warning:t.danger;
                return (
                  <tr key={h.number} style={{ borderBottom:`1px solid ${t.bgCardAlt}` }}>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:t.textMuted }}>{h.number}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:t.text }}>{h.par}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:t.textMuted }}>{h.strokeIndex}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center" }}>
                      <span style={{ color:scoreColor,fontWeight:"700" }}>{h.score}</span>
                    </td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:t.accent }}>{h.stableford}</td>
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
                    <td style={{ padding:"7px 4px",textAlign:"center",color:t.text }}>{h.putts}</td>
                    <td style={{ padding:"7px 4px",textAlign:"center",color:t.textMuted }}>{h.flagProximity?`${h.flagProximity}m`:"—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop:"16px",fontSize:"10px",color:t.textSubtle,textAlign:"center" }}>
          🟢 Confirmed &nbsp;🟡 GPS uncertain &nbsp;⚪ Miss
        </div>
      </div>
    </div>
  );
}

export default function Rounds() {
  const { theme: t } = useTheme();
  const [rounds, setRounds] = useState(ALL_ROUNDS);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"date"|"score"|"name">("date");
  const [selected, setSelected] = useState<Round|null>(null);

  const updateGIR = (id:string,hole:number,gir:boolean) => {
    setRounds(prev=>prev.map(r=>r.id!==id?r:{...r,holes:r.holes.map(h=>h.number!==hole?h:{...h,gir,girUncertain:false})}));
    setSelected(prev=>prev?.id===id?{...prev,holes:prev.holes.map(h=>h.number!==hole?h:{...h,gir,girUncertain:false})}:prev);
  };
  const updateFIR = (id:string,hole:number,fir:boolean) => {
    setRounds(prev=>prev.map(r=>r.id!==id?r:{...r,holes:r.holes.map(h=>h.number!==hole?h:{...h,fairwayHit:fir,firUncertain:false})}));
    setSelected(prev=>prev?.id===id?{...prev,holes:prev.holes.map(h=>h.number!==hole?h:{...h,fairwayHit:fir,firUncertain:false})}:prev);
  };

  const filtered = rounds
    .filter(r=>r.course.toLowerCase().includes(search.toLowerCase())||r.date.includes(search))
    .sort((a,b)=>sort==="score"?a.totalScore-b.totalScore:sort==="name"?a.course.localeCompare(b.course):b.date.localeCompare(a.date));

  if(selected) return <Scorecard round={selected} onClose={()=>setSelected(null)} onUpdateGIR={updateGIR} onUpdateFIR={updateFIR} />;

  return (
    <div style={{ padding:"20px",backgroundColor:t.bg,minHeight:"100vh",fontFamily:t.fontFamily }}>
      <div style={{ fontSize:"22px",fontWeight:"700",marginBottom:"16px",color:t.text,paddingTop:"40px" }}>Rounds</div>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search course or date..."
        style={{ width:"100%",padding:"10px 14px",borderRadius:t.btnRadius,border:`1px solid ${t.border}`,backgroundColor:t.bgCard,color:t.text,fontSize:"13px",marginBottom:"12px",boxSizing:"border-box",fontFamily:t.fontFamily }} />
      <div style={{ display:"flex",gap:"8px",marginBottom:"16px" }}>
        {(["date","score","name"] as const).map(s=>(
          <button key={s} onClick={()=>setSort(s)} style={{ flex:1,padding:"7px",borderRadius:t.btnRadius,border:"none",backgroundColor:sort===s?t.accent:t.bgCardAlt,color:sort===s?t.accentText:t.text,fontSize:"11px",fontWeight:"600",cursor:"pointer",textTransform:"capitalize",fontFamily:t.fontFamily }}>{s}</button>
        ))}
      </div>
      <div style={{ fontSize:"12px",color:t.textMuted,marginBottom:"12px" }}>{filtered.length} rounds</div>
      <div style={{ display:"flex",flexDirection:"column",gap:"8px" }}>
        {filtered.map(r=>{
          const vsPar=r.totalScore-r.totalPar;
          const girPct=Math.round(r.holes.filter(h=>h.gir).length/18*100);
          const putts=r.holes.reduce((s,h)=>s+h.putts,0);
          const fw=r.holes.filter(h=>h.par!==3);
          const fwPct=fw.length?Math.round(fw.filter(h=>h.fairwayHit).length/fw.length*100):0;
          return (
            <div key={r.id} onClick={()=>setSelected(r)} style={{ backgroundColor:t.bgCard,borderRadius:t.cardRadius,padding:"14px",cursor:"pointer",border:r.hasUncertainData?`1px solid ${t.warning}40`:`1px solid ${t.border}`,boxShadow:t.cardShadow }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontWeight:"600",fontSize:"14px",color:t.text,display:"flex",alignItems:"center",gap:"6px" }}>
                    {r.course}{r.hasUncertainData&&<span style={{ fontSize:"10px",color:t.warning }}>⚠️</span>}
                  </div>
                  <div style={{ fontSize:"11px",color:t.textMuted,marginTop:"2px" }}>{r.date}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <span style={{ fontSize:"24px",fontWeight:"700",color:vsPar<=0?t.success:vsPar<=5?t.warning:t.danger }}>{r.totalScore}</span>
                  <div style={{ fontSize:"11px",color:t.textMuted }}>{vsPar>0?"+":""}{vsPar} • {r.totalStableford}pts</div>
                </div>
              </div>
              <div style={{ display:"flex",gap:"12px",marginTop:"10px",paddingTop:"8px",borderTop:`1px solid ${t.bgCardAlt}`,fontSize:"11px",color:t.textMuted }}>
                <span>GIR <b style={{color:t.accent}}>{girPct}%</b></span>
                <span>FW <b style={{color:t.text}}>{fwPct}%</b></span>
                <span>Putts <b style={{color:t.text}}>{putts}</b></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
