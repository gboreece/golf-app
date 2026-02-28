"use client";
import { useState, useEffect, useRef } from "react";
import { ALL_ROUNDS, DEFAULT_PANELS, DashboardPanel, calcHandicap, calcGIR, calcFairways, calcPutts, calcAvgScore, calcFlagProximity, calcUpAndDown, calcAvgStableford, calcStrokesGained, calcSparkline, getHcpEquivalent } from "@/lib/data";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

const METRIC_CONFIG: Record<string,{label:string;unit:string;sparkMetric?:'gir'|'fairways'|'putts'|'score'|'stableford';hcpKey?:'gir'|'fir'|'putts'|'updown';color:string}> = {
  gir:       { label:"GIR %",        unit:"%",         sparkMetric:"gir",       hcpKey:"gir",    color:"#22c55e" },
  fairways:  { label:"Fairways %",   unit:"%",         sparkMetric:"fairways",  hcpKey:"fir",    color:"#3b82f6" },
  putts:     { label:"Avg Putts",    unit:"/round",    sparkMetric:"putts",     hcpKey:"putts",  color:"#a78bfa" },
  score:     { label:"Avg Score",    unit:"",          sparkMetric:"score",                      color:"#f59e0b" },
  handicap:  { label:"Handicap",     unit:"",                                                    color:"#22c55e" },
  flagProx:  { label:"Flag Prox",    unit:"m avg",                                               color:"#f59e0b" },
  updown:    { label:"Up & Down",    unit:"%",                                  hcpKey:"updown", color:"#ec4899" },
  stableford:{ label:"Stableford",   unit:"pts avg",   sparkMetric:"stableford",                 color:"#06b6d4" },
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

function StatCard({ panel, rounds, handicap, onLongPress, isDragging }: { panel:DashboardPanel; rounds:typeof ALL_ROUNDS; handicap:number; onLongPress:(id:string)=>void; isDragging:boolean }) {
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
      style={{ backgroundColor:isDragging?"#1a2a1a":"#111",borderRadius:"12px",padding:"14px",cursor:"grab",border:isDragging?"1px solid #22c55e":"1px solid transparent",userSelect:"none" }}
    >
      <div style={{ fontSize:"11px",color:"#888",marginBottom:"6px" }}>{cfg.label}</div>
      <div style={{ display:"flex",alignItems:"baseline",gap:"4px",marginBottom:"4px" }}>
        <span style={{ fontSize:"26px",fontWeight:"700",color:"#fff" }}>{value}</span>
        <span style={{ fontSize:"11px",color:"#888" }}>{cfg.unit}</span>
      </div>
      {hcpEq && <div style={{ fontSize:"11px",color:cfg.color,fontWeight:"600",marginBottom:"6px" }}>{hcpEq}</div>}
      {sparkData && (
        <ResponsiveContainer width="100%" height={36}>
          <LineChart data={sparkData}><Line type="monotone" dataKey="value" stroke={cfg.color} strokeWidth={2} dot={false} /></LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function PanelEditor({ panels, onSave, onClose }: { panels:DashboardPanel[]; onSave:(p:DashboardPanel[])=>void; onClose:()=>void }) {
  const ALL_METRICS = Object.keys(METRIC_CONFIG) as DashboardPanel["metric"][];
  const [local, setLocal] = useState(panels);
  const toggle = (metric: DashboardPanel["metric"]) => {
    const existing = local.find(p=>p.metric===metric);
    if(existing) setLocal(local.map(p=>p.metric===metric?{...p,visible:!p.visible}:p));
    else setLocal([...local,{id:metric,metric,position:local.length,visible:true}]);
  };
  return (
    <div style={{ position:"fixed",inset:0,backgroundColor:"rgba(0,0,0,0.85)",zIndex:200,display:"flex",alignItems:"flex-end" }}>
      <div style={{ backgroundColor:"#111",borderRadius:"16px 16px 0 0",padding:"24px",width:"100%",maxWidth:"430px",margin:"0 auto" }}>
        <div style={{ display:"flex",justifyContent:"space-between",marginBottom:"20px" }}>
          <div style={{ fontWeight:"700",fontSize:"16px" }}>Customise Dashboard</div>
          <button onClick={onClose} style={{ background:"none",border:"none",color:"#888",fontSize:"20px",cursor:"pointer" }}>✕</button>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"20px" }}>
          {ALL_METRICS.map(m=>{
            const p=local.find(x=>x.metric===m);
            const on=p?.visible!==false;
            return (
              <button key={m} onClick={()=>toggle(m)} style={{ padding:"12px",borderRadius:"10px",border:`1px solid ${on?"#22c55e":"#333"}`,backgroundColor:on?"#0a2a0a":"#1a1a1a",color:on?"#22c55e":"#888",fontSize:"12px",fontWeight:"600",cursor:"pointer" }}>
                {on?"✓ ":""}{METRIC_CONFIG[m].label}
              </button>
            );
          })}
        </div>
        <button onClick={()=>onSave(local)} style={{ width:"100%",padding:"14px",borderRadius:"12px",border:"none",backgroundColor:"#22c55e",color:"#000",fontWeight:"700",fontSize:"14px",cursor:"pointer" }}>Save</button>
      </div>
    </div>
  );
}

export default function Home() {
  const rounds = ALL_ROUNDS;
  const handicap = calcHandicap(rounds);
  const [panels, setPanels] = useState<DashboardPanel[]>(DEFAULT_PANELS);
  const [editingPanel, setEditingPanel] = useState<string|null>(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(()=>{
    try { const s=localStorage.getItem("golf_panels"); if(s) setPanels(JSON.parse(s)); } catch {}
  },[]);

  const savePanels = (p: DashboardPanel[]) => { setPanels(p); localStorage.setItem("golf_panels",JSON.stringify(p)); setShowEditor(false); };
  const handleLongPress = (id: string) => setEditingPanel(id);
  const deletePanel = (id: string) => { const p=panels.map(x=>x.id===id?{...x,visible:false}:x); setPanels(p); localStorage.setItem("golf_panels",JSON.stringify(p)); setEditingPanel(null); };

  const visible = panels.filter(p=>p.visible).sort((a,b)=>a.position-b.position);
  const sg = calcStrokesGained(rounds);
  const sgData = [{name:"Driving",value:sg.driving},{name:"Approach",value:sg.approach},{name:"Short Game",value:sg.shortGame},{name:"Putting",value:sg.putting}].sort((a,b)=>a.value-b.value);

  return (
    <div style={{ padding:"20px" }}>
      {editingPanel && (
        <div style={{ position:"fixed",inset:0,backgroundColor:"rgba(0,0,0,0.85)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center" }}>
          <div style={{ backgroundColor:"#111",borderRadius:"16px",padding:"24px",width:"280px" }}>
            <div style={{ fontWeight:"700",marginBottom:"16px" }}>Panel Options</div>
            <button onClick={()=>deletePanel(editingPanel)} style={{ width:"100%",padding:"12px",marginBottom:"10px",borderRadius:"10px",border:"1px solid #ef4444",backgroundColor:"transparent",color:"#ef4444",cursor:"pointer" }}>🗑 Remove Panel</button>
            <button onClick={()=>setEditingPanel(null)} style={{ width:"100%",padding:"12px",borderRadius:"10px",border:"1px solid #333",backgroundColor:"transparent",color:"#888",cursor:"pointer" }}>Cancel</button>
          </div>
        </div>
      )}
      {showEditor && <PanelEditor panels={panels} onSave={savePanels} onClose={()=>setShowEditor(false)} />}
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"20px" }}>
        <div>
          <div style={{ fontSize:"22px",fontWeight:"700" }}>Dashboard</div>
          <div style={{ fontSize:"12px",color:"#888" }}>{rounds.length} rounds</div>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:"12px" }}>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:"11px",color:"#888" }}>Handicap</div>
            <div style={{ fontSize:"32px",fontWeight:"800",color:"#22c55e" }}>{handicap}</div>
          </div>
          <button onClick={()=>setShowEditor(true)} style={{ backgroundColor:"#222",border:"none",borderRadius:"10px",padding:"8px 12px",color:"#fff",fontSize:"18px",cursor:"pointer" }}>⚙️</button>
        </div>
      </div>
      <div style={{ fontSize:"11px",color:"#888",marginBottom:"12px" }}>💡 Hold any card to remove it</div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"24px" }}>
        {visible.map(p=><StatCard key={p.id} panel={p} rounds={rounds} handicap={handicap} onLongPress={handleLongPress} isDragging={editingPanel===p.id} />)}
      </div>
      <div style={{ backgroundColor:"#111",borderRadius:"12px",padding:"16px" }}>
        <div style={{ fontSize:"13px",fontWeight:"600",marginBottom:"12px" }}>Strokes Gained</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={sgData} layout="vertical" margin={{left:20}}>
            <XAxis type="number" tick={{fill:"#888",fontSize:10}} />
            <YAxis type="category" dataKey="name" tick={{fill:"#fff",fontSize:11}} width={75} />
            <Bar dataKey="value" radius={[0,4,4,0]}>
              {sgData.map((d,i)=><Cell key={i} fill={d.value>=0?"#22c55e":"#ef4444"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
