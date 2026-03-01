"use client";
import { useState, useEffect, useRef } from "react";
import { ALL_ROUNDS, DEFAULT_PANELS, DashboardPanel, calcHandicap, calcGIR, calcFairways, calcPutts, calcAvgScore, calcFlagProximity, calcUpAndDown, calcAvgStableford, calcStrokesGained, calcSparkline, getHcpEquivalent } from "@/lib/data";
import { useTheme } from "@/lib/ThemeContext";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

const METRIC_CONFIG: Record<string,{label:string;unit:string;sparkMetric?:'gir'|'fairways'|'putts'|'score'|'stableford';hcpKey?:'gir'|'fir'|'putts'|'updown'}> = {
  gir:       { label:"GIR %",       unit:"%",        sparkMetric:"gir",        hcpKey:"gir"    },
  fairways:  { label:"Fairways %",  unit:"%",        sparkMetric:"fairways",   hcpKey:"fir"    },
  putts:     { label:"Avg Putts",   unit:"/round",   sparkMetric:"putts",      hcpKey:"putts"  },
  score:     { label:"Avg Score",   unit:"",         sparkMetric:"score"                       },
  handicap:  { label:"Handicap",    unit:""                                                    },
  flagProx:  { label:"Flag Prox",   unit:"m avg"                                               },
  updown:    { label:"Up & Down",   unit:"%",                                  hcpKey:"updown" },
  stableford:{ label:"Stableford",  unit:"pts avg",  sparkMetric:"stableford"                  },
};

function getValue(metric: string, rounds: typeof ALL_ROUNDS, handicap: number): number {
  if(metric==="gir") return calcGIR(rounds);
  if(metric==="fairways") return calcFairways(rounds);
  if(metric==="putts") return calcPutts(rounds);
  if(metric==="score") return calcAvgScore(rounds);
  if(metric==="handicap") return handicap;
  if(metric==="flagProx") return calcFlagProximity(rounds);
  if(metric==="updown") return calcUpAndDown(rounds);
  if(metric==="stableford") return calcAvgStableford(rounds);
  return 0;
}

function StatCard({ panel, rounds, handicap, onLongPress }: { panel:DashboardPanel; rounds:typeof ALL_ROUNDS; handicap:number; onLongPress:(id:string)=>void }) {
  const { theme: t } = useTheme();
  const cfg = METRIC_CONFIG[panel.metric];
  const value = getValue(panel.metric, rounds, handicap);
  const sparkData = cfg.sparkMetric ? calcSparkline(rounds, cfg.sparkMetric) : null;
  const hcpEq = cfg.hcpKey ? getHcpEquivalent(cfg.hcpKey, value) : null;
  const pressTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const handlePressStart = () => { pressTimer.current = setTimeout(()=>onLongPress(panel.id), 600); };
  const handlePressEnd = () => { if(pressTimer.current) clearTimeout(pressTimer.current); };

  return (
    <div
      onMouseDown={handlePressStart} onMouseUp={handlePressEnd} onMouseLeave={handlePressEnd}
      onTouchStart={handlePressStart} onTouchEnd={handlePressEnd}
      style={{ backgroundColor:t.bgCard, borderRadius:t.cardRadius, padding:"14px", cursor:"grab", border:`1px solid ${t.border}`, boxShadow:t.cardShadow, userSelect:"none", fontFamily:t.fontFamily }}
    >
      <div style={{ fontSize:"11px", color:t.textMuted, marginBottom:"6px" }}>{cfg.label}</div>
      <div style={{ display:"flex", alignItems:"baseline", gap:"4px", marginBottom:"4px" }}>
        <span style={{ fontSize:"26px", fontWeight:"700", color:t.text }}>{value}</span>
        <span style={{ fontSize:"11px", color:t.textMuted }}>{cfg.unit}</span>
      </div>
      {hcpEq && <div style={{ fontSize:"11px", color:t.accent, fontWeight:"700", marginBottom:"6px" }}>{hcpEq}</div>}
      {sparkData && (
        <ResponsiveContainer width="100%" height={36}>
          <LineChart data={sparkData}><Line type="monotone" dataKey="value" stroke={t.accent} strokeWidth={2} dot={false} /></LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function PanelEditor({ panels, onSave, onClose }: { panels:DashboardPanel[]; onSave:(p:DashboardPanel[])=>void; onClose:()=>void }) {
  const { theme: t } = useTheme();
  const ALL_METRICS = Object.keys(METRIC_CONFIG) as DashboardPanel["metric"][];
  const [local, setLocal] = useState(panels);
  const toggle = (metric: DashboardPanel["metric"]) => {
    const existing = local.find(p=>p.metric===metric);
    if(existing) setLocal(local.map(p=>p.metric===metric?{...p,visible:!p.visible}:p));
    else setLocal([...local,{id:metric,metric,position:local.length,visible:true}]);
  };
  return (
    <div style={{ position:"fixed",inset:0,backgroundColor:"rgba(0,0,0,0.85)",zIndex:200,display:"flex",alignItems:"flex-end" }}>
      <div style={{ backgroundColor:t.bgCard, borderRadius:`20px 20px 0 0`, padding:"24px", width:"100%", maxWidth:"430px", margin:"0 auto", fontFamily:t.fontFamily }}>
        <div style={{ display:"flex",justifyContent:"space-between",marginBottom:"20px" }}>
          <div style={{ fontWeight:"700",fontSize:"16px",color:t.text }}>Customise Dashboard</div>
          <button onClick={onClose} style={{ background:"none",border:"none",color:t.textMuted,fontSize:"20px",cursor:"pointer" }}>✕</button>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"20px" }}>
          {ALL_METRICS.map(m=>{
            const p=local.find(x=>x.metric===m);
            const on=p?.visible!==false;
            return (
              <button key={m} onClick={()=>toggle(m)} style={{ padding:"12px",borderRadius:t.btnRadius,border:`1px solid ${on?t.accent:t.border}`,backgroundColor:on?t.accentMuted:t.bgCardAlt,color:on?t.accent:t.textMuted,fontSize:"12px",fontWeight:"600",cursor:"pointer",fontFamily:t.fontFamily }}>
                {on?"✓ ":""}{METRIC_CONFIG[m].label}
              </button>
            );
          })}
        </div>
        <button onClick={()=>onSave(local)} style={{ width:"100%",padding:"14px",borderRadius:t.btnRadius,border:"none",backgroundColor:t.accent,color:t.accentText,fontWeight:"700",fontSize:"14px",cursor:"pointer",fontFamily:t.fontFamily }}>Save</button>
      </div>
    </div>
  );
}

export default function Home() {
  const { theme: t } = useTheme();
  const rounds = ALL_ROUNDS;
  const handicap = calcHandicap(rounds);
  const [panels, setPanels] = useState<DashboardPanel[]>(DEFAULT_PANELS);
  const [editingPanel, setEditingPanel] = useState<string|null>(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(()=>{ try { const s=localStorage.getItem("golf_panels"); if(s) setPanels(JSON.parse(s)); } catch {} },[]);

  const savePanels = (p: DashboardPanel[]) => { setPanels(p); localStorage.setItem("golf_panels",JSON.stringify(p)); setShowEditor(false); };
  const deletePanel = (id: string) => { const p=panels.map(x=>x.id===id?{...x,visible:false}:x); setPanels(p); localStorage.setItem("golf_panels",JSON.stringify(p)); setEditingPanel(null); };

  const visible = panels.filter(p=>p.visible).sort((a,b)=>a.position-b.position);
  const sg = calcStrokesGained(rounds);
  const sgData = [{name:"Driving",value:sg.driving},{name:"Approach",value:sg.approach},{name:"Short Game",value:sg.shortGame},{name:"Putting",value:sg.putting}].sort((a,b)=>a.value-b.value);

  return (
    <div style={{ padding:"20px", backgroundColor:t.bg, minHeight:"100vh", fontFamily:t.fontFamily }}>
      {editingPanel && (
        <div style={{ position:"fixed",inset:0,backgroundColor:"rgba(0,0,0,0.85)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center" }}>
          <div style={{ backgroundColor:t.bgCard,borderRadius:t.cardRadius,padding:"24px",width:"280px",boxShadow:t.cardShadow }}>
            <div style={{ fontWeight:"700",marginBottom:"16px",color:t.text }}>Panel Options</div>
            <button onClick={()=>deletePanel(editingPanel)} style={{ width:"100%",padding:"12px",marginBottom:"10px",borderRadius:t.btnRadius,border:`1px solid ${t.danger}`,backgroundColor:"transparent",color:t.danger,cursor:"pointer",fontFamily:t.fontFamily }}>🗑 Remove Panel</button>
            <button onClick={()=>setEditingPanel(null)} style={{ width:"100%",padding:"12px",borderRadius:t.btnRadius,border:`1px solid ${t.border}`,backgroundColor:"transparent",color:t.textMuted,cursor:"pointer",fontFamily:t.fontFamily }}>Cancel</button>
          </div>
        </div>
      )}
      {showEditor && <PanelEditor panels={panels} onSave={savePanels} onClose={()=>setShowEditor(false)} />}
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"20px",paddingTop:"40px" }}>
        <div>
          <div style={{ fontSize:"22px",fontWeight:"700",color:t.text }}>Dashboard</div>
          <div style={{ fontSize:"12px",color:t.textMuted }}>{rounds.length} rounds</div>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:"12px" }}>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:"11px",color:t.textMuted }}>Handicap</div>
            <div style={{ fontSize:"32px",fontWeight:"800",color:t.accent }}>{handicap}</div>
          </div>
          <button onClick={()=>setShowEditor(true)} style={{ backgroundColor:t.bgCardAlt,border:`1px solid ${t.border}`,borderRadius:t.btnRadius,padding:"8px 12px",color:t.text,fontSize:"18px",cursor:"pointer" }}>⚙️</button>
        </div>
      </div>
      <div style={{ fontSize:"11px",color:t.textSubtle,marginBottom:"12px" }}>💡 Hold any card to remove it</div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"24px" }}>
        {visible.map(p=><StatCard key={p.id} panel={p} rounds={rounds} handicap={handicap} onLongPress={setEditingPanel} />)}
      </div>
      <div style={{ backgroundColor:t.bgCard,borderRadius:t.cardRadius,padding:"16px",boxShadow:t.cardShadow }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px",color:t.text }}>Strokes Gained</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={sgData} layout="vertical" margin={{left:20}}>
            <XAxis type="number" tick={{fill:t.textMuted,fontSize:10}} />
            <YAxis type="category" dataKey="name" tick={{fill:t.text,fontSize:11}} width={75} />
            <Bar dataKey="value" radius={[0,4,4,0]}>
              {sgData.map((d,i)=><Cell key={i} fill={d.value>=0?t.chartPositive:t.chartNegative} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
