export interface Hole {
  number: number;
  par: number;
  strokeIndex: number;
  score: number;
  gir: boolean;
  girUncertain: boolean;
  fairwayHit: boolean;
  firUncertain: boolean;
  putts: number;
  flagProximity: number | null;
  approachDistance: number | null;
  stableford: number;
}

export interface Round {
  source?: "synthetic" | "garmin" | "manual";
  id: string;
  date: string;
  course: string;
  holes: Hole[];
  totalScore: number;
  totalPar: number;
  totalStableford: number;
  handicapDifferential: number;
  hasUncertainData: boolean;
}

export interface DashboardPanel {
  id: string;
  metric: 'gir' | 'fairways' | 'putts' | 'score' | 'handicap' | 'flagProx' | 'updown' | 'stableford';
  position: number;
  visible: boolean;
}

export const DEFAULT_PANELS: DashboardPanel[] = [
  { id: 'gir', metric: 'gir', position: 0, visible: true },
  { id: 'fairways', metric: 'fairways', position: 1, visible: true },
  { id: 'putts', metric: 'putts', position: 2, visible: true },
  { id: 'score', metric: 'score', position: 3, visible: true },
  { id: 'handicap', metric: 'handicap', position: 4, visible: true },
  { id: 'flagProx', metric: 'flagProx', position: 5, visible: true },
  { id: 'updown', metric: 'updown', position: 6, visible: true },
  { id: 'stableford', metric: 'stableford', position: 7, visible: true },
];

// Handicap equivalent benchmarks (based on Arccos/Shot Scope published data)
export const BENCHMARKS = {
  gir: { pro: 72, plus3: 65, scratch: 56, hcp5: 46, hcp10: 36, hcp15: 27, hcp20: 18 },
  fir: { pro: 62, plus3: 58, scratch: 54, hcp5: 50, hcp10: 47, hcp15: 44, hcp20: 41 },
  putts: { pro: 28.5, plus3: 29.2, scratch: 30.0, hcp5: 31.5, hcp10: 32.5, hcp15: 33.5, hcp20: 34.5 },
  updown: { pro: 60, plus3: 52, scratch: 43, hcp5: 34, hcp10: 26, hcp15: 19, hcp20: 13 },
};

export const PGA_PROXIMITY: Record<number, number> = {
  50: 8.5, 75: 11.2, 100: 14.8, 125: 18.3, 150: 21.7, 175: 26.1, 200: 31.4
};
export const COLLEGE_PROXIMITY: Record<number, number> = {
  50: 10.2, 75: 14.1, 100: 18.6, 125: 23.4, 150: 28.9, 175: 34.2, 200: 40.1
};
export const AMATEUR_PROXIMITY: Record<number, number> = {
  50: 14.5, 75: 20.3, 100: 27.8, 125: 35.4, 150: 43.2, 175: 52.6, 200: 62.1
};

export function getHcpEquivalent(metric: keyof typeof BENCHMARKS, value: number): string {
  const b = BENCHMARKS[metric];
  const higherIsBetter = metric !== 'putts';
  if (higherIsBetter) {
    if (value >= b.pro) return '+7 (Pro)';
    if (value >= b.plus3) return '+3';
    if (value >= b.scratch) return 'Scratch';
    if (value >= b.hcp5) return 'Hcp 5';
    if (value >= b.hcp10) return 'Hcp 10';
    if (value >= b.hcp15) return 'Hcp 15';
    return 'Hcp 20+';
  } else {
    if (value <= b.pro) return '+7 (Pro)';
    if (value <= b.plus3) return '+3';
    if (value <= b.scratch) return 'Scratch';
    if (value <= b.hcp5) return 'Hcp 5';
    if (value <= b.hcp10) return 'Hcp 10';
    if (value <= b.hcp15) return 'Hcp 15';
    return 'Hcp 20+';
  }
}

const COURSES = [
  'Pebble Beach','Augusta National','St Andrews','Pinehurst No.2',
  'Torrey Pines','Bethpage Black','Royal Melbourne','Kingston Heath',
  'The Lakes','Yarra Yarra','Peninsula Kingswood','Whistling Straits',
];
const PARS = [4,4,3,4,5,4,3,4,5,4,4,3,5,4,3,4,4,5];
const STROKE_INDEX = [3,15,7,11,1,13,17,5,9,4,16,18,8,12,14,2,10,6];
const TOTAL_PAR = PARS.reduce((s,p)=>s+p,0);
const GPS_ERROR_MARGIN = 3; // metres

function rng(seed: number): number { const x=Math.sin(seed+1)*10000; return x-Math.floor(x); }

function calcStableford(score: number, par: number, strokeIndex: number, handicap: number): number {
  const strokes = Math.floor(handicap / 18) + (strokeIndex <= (handicap % 18) ? 1 : 0);
  const nett = score - strokes;
  const diff = par - nett;
  return Math.max(0, diff + 2);
}

export function generateSyntheticRounds(n=100): Round[] {
  const rounds: Round[]=[];
  const now=new Date('2026-02-28');
  const twoYearsAgo=new Date(now); twoYearsAgo.setFullYear(now.getFullYear()-2);

  for(let i=0;i<n;i++){
    const progress=i/n;
    const handicap = 18 - progress * 6;
    const girChance=0.35+progress*0.20;
    const fwChance=0.45+progress*0.20;
    const dateMs=twoYearsAgo.getTime()+progress*(now.getTime()-twoYearsAgo.getTime());
    const date=new Date(dateMs).toISOString().split('T')[0];
    const course=COURSES[i%COURSES.length];
    let hasUncertainData=false;

    const holes: Hole[]=PARS.map((par,idx)=>{
      const seed=i*100+idx;
      const gir=rng(seed)<girChance;
      const fairwayHit=par===3?false:rng(seed+0.1)<fwChance;
      const r2=rng(seed+0.2);
      const putts=gir?(r2<0.05?1:r2<0.50?2:r2<0.90?3:4):(r2<0.35?1:r2<0.80?2:r2<0.96?3:4);
      const r3=rng(seed+0.3);
      const score=gir?(par+(r3<0.05?-1:r3<0.50?0:r3<0.85?1:2)):(par+(r3<0.15?0:r3<0.55?1:r3<0.85?2:3));
      const rawProximity=gir?Math.round(rng(seed+0.4)*12+1):null;
      // GPS uncertainty: shots within error margin are flagged
      const girUncertain=!gir && rawProximity!==null ? false : (rawProximity!==null && rawProximity<=GPS_ERROR_MARGIN);
      const firUncertain=par!==3 && Math.abs(rng(seed+0.6)-0.5)<0.05;
      if(girUncertain||firUncertain) hasUncertainData=true;
      const approachDistance=par!==3?Math.round(rng(seed+0.5)*180+50):null;
      const sf=calcStableford(score,par,STROKE_INDEX[idx],handicap);
      return {
        number:idx+1, par, strokeIndex:STROKE_INDEX[idx], score, gir,
        girUncertain, fairwayHit, firUncertain, putts,
        flagProximity:rawProximity, approachDistance, stableford:sf,
      };
    });

    const totalScore=holes.reduce((s,h)=>s+h.score,0);
    const totalStableford=holes.reduce((s,h)=>s+h.stableford,0);
    const handicapDifferential=((totalScore-71.5)*113)/125;
    rounds.push({id:'round-'+i,date,course,holes,totalScore,totalPar:TOTAL_PAR,totalStableford,handicapDifferential,hasUncertainData});
  }
  return rounds.sort((a,b)=>a.date.localeCompare(b.date));
}

export const ALL_ROUNDS=generateSyntheticRounds(100);

export function calcHandicap(rounds: Round[]): number {
  const recent=rounds.slice(-20); if(recent.length<3) return 18.0;
  const diffs=recent.map(r=>r.handicapDifferential).sort((a,b)=>a-b);
  const count=Math.min(8,Math.ceil(recent.length*0.4));
  return Math.max(0,Math.round(diffs.slice(0,count).reduce((s,d)=>s+d,0)/count*0.96*10)/10);
}
export function calcGIR(rounds: Round[]): number {
  if(!rounds.length) return 0; let total=0,hit=0;
  rounds.forEach(r=>r.holes.forEach(h=>{total++;if(h.gir)hit++;}));
  return Math.round((hit/total)*1000)/10;
}
export function calcFairways(rounds: Round[]): number {
  if(!rounds.length) return 0; let total=0,hit=0;
  rounds.forEach(r=>r.holes.forEach(h=>{if(h.par!==3){total++;if(h.fairwayHit)hit++;}}));
  return Math.round((hit/total)*1000)/10;
}
export function calcPutts(rounds: Round[]): number {
  if(!rounds.length) return 0;
  return Math.round(rounds.reduce((s,r)=>s+r.holes.reduce((hs,h)=>hs+h.putts,0),0)/rounds.length*10)/10;
}
export function calcAvgScore(rounds: Round[]): number {
  if(!rounds.length) return 0;
  return Math.round(rounds.reduce((s,r)=>s+r.totalScore,0)/rounds.length*10)/10;
}
export function calcFlagProximity(rounds: Round[]): number {
  let total=0,count=0;
  rounds.forEach(r=>r.holes.forEach(h=>{if(h.flagProximity!==null){total+=h.flagProximity;count++;}}));
  return count?Math.round((total/count)*10)/10:0;
}
export function calcUpAndDown(rounds: Round[]): number {
  let missed=0,saved=0;
  rounds.forEach(r=>r.holes.forEach(h=>{if(!h.gir){missed++;if(h.score<=h.par)saved++;}}));
  return missed?Math.round((saved/missed)*1000)/10:0;
}
export function calcAvgStableford(rounds: Round[]): number {
  if(!rounds.length) return 0;
  return Math.round(rounds.reduce((s,r)=>s+r.totalStableford,0)/rounds.length*10)/10;
}
export function calcSparkline(rounds: Round[],metric:'gir'|'fairways'|'putts'|'score'|'stableford',last=10){
  return rounds.slice(-last).map((r,i)=>{
    let value=0;
    if(metric==='gir') value=Math.round(r.holes.filter(h=>h.gir).length/18*100);
    if(metric==='fairways'){const fw=r.holes.filter(h=>h.par!==3);value=fw.length?Math.round(fw.filter(h=>h.fairwayHit).length/fw.length*100):0;}
    if(metric==='putts') value=r.holes.reduce((s,h)=>s+h.putts,0);
    if(metric==='score') value=r.totalScore;
    if(metric==='stableford') value=r.totalStableford;
    return {round:i+1,value};
  });
}
export function calcHandicapTrend(rounds: Round[]){
  return rounds.slice(-20).map((_,i,arr)=>({date:arr[i].date,handicap:calcHandicap(rounds.slice(0,rounds.indexOf(arr[i])+1))}));
}
export function calcStrokesGained(rounds: Round[]){
  const fw=calcFairways(rounds)/100; const gir=calcGIR(rounds)/100; const putts=calcPutts(rounds);
  return { driving:Math.round((fw-0.54)*18*10)/10, approach:Math.round((gir-0.36)*18*10)/10, shortGame:Math.round((0.36-gir)*5*10)/10, putting:Math.round((33-putts)*10)/10 };
}
export function calcHoleDifficulty(rounds: Round[]){
  return Array.from({length:18},(_,i)=>{
    const avg=rounds.reduce((s,r)=>s+(r.holes[i].score-r.holes[i].par),0)/rounds.length;
    return {hole:i+1,par:PARS[i],si:STROKE_INDEX[i],avgVsPar:Math.round(avg*100)/100};
  }).sort((a,b)=>b.avgVsPar-a.avgVsPar);
}
export function calcProximityByDistance(rounds: Round[]): Record<number,[number,number]> {
  const buckets: Record<number,number[]> = {50:[],75:[],100:[],125:[],150:[],175:[],200:[]};
  rounds.forEach(r=>r.holes.forEach(h=>{
    if(h.approachDistance!==null&&h.flagProximity!==null){
      const dist=h.approachDistance;
      const bucket=Object.keys(buckets).map(Number).reduce((a,b)=>Math.abs(b-dist)<Math.abs(a-dist)?b:a);
      buckets[bucket].push(h.flagProximity);
    }
  }));
  const result: Record<number,[number,number]>={};
  for(const [d,vals] of Object.entries(buckets)){
    if(vals.length>0) result[Number(d)]=[Math.round(vals.reduce((s,v)=>s+v,0)/vals.length*10)/10,vals.length];
  }
  return result;
}

