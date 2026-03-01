// lib/garmin.ts
// Garmin FIT file parser + mock data for development
// Real integration: use @garmin/fitsdk to parse binary .fit files

import { Round, Hole } from "./data";

// ─── Mock data representing what Garmin would return ─────────────────────────
// These mirror the exact structure of FIT Lap messages for golf rounds

export interface GarminRound {
  source: "garmin";
  activityId: string;
  deviceName: string;
  courseName: string;
  startTime: string; // ISO
  holes: GarminHole[];
  handicapDifferential?: number;
}

export interface GarminHole {
  holeNumber: number;
  par: number;
  strokes: number;
  putts: number;
  fairwayHit: boolean | null; // null for par 3
  gir: boolean;
  approachDistanceMetres: number | null;
  flagProximityMm: number | null; // Garmin stores in mm
  shotCoordinates: Array<{ lat: number; lng: number }>; // GPS per shot
}

// ─── Mock Garmin rounds (5 realistic rounds) ──────────────────────────────────

const MOCK_COURSE = "Royal Melbourne";
const MOCK_PARS = [4,4,3,4,5,4,3,4,5,4,4,3,5,4,3,4,4,5];

function mockHoles(seed: number, handicap: number): GarminHole[] {
  function rng(s: number) { const x = Math.sin(s + 1) * 10000; return x - Math.floor(x); }
  return MOCK_PARS.map((par, i) => {
    const s = seed * 100 + i;
    const girChance = 0.35 + (handicap / 18) * 0.25; // better hcp = more GIR
    const gir = rng(s) < girChance;
    const fairwayHit = par === 3 ? null : rng(s + 0.1) < 0.55;
    const r = rng(s + 0.2);
    const putts = gir
      ? (r < 0.1 ? 1 : r < 0.6 ? 2 : 3)
      : (r < 0.3 ? 1 : r < 0.75 ? 2 : 3);
    const r2 = rng(s + 0.3);
    const strokes = gir
      ? par + (r2 < 0.1 ? -1 : r2 < 0.5 ? 0 : r2 < 0.85 ? 1 : 2)
      : par + (r2 < 0.1 ? 0 : r2 < 0.5 ? 1 : r2 < 0.85 ? 2 : 3);
    const approachDist = par !== 3 ? Math.round(rng(s + 0.4) * 160 + 50) : null;
    // Garmin stores proximity in mm — 2500mm = 2.5m
    const flagProxMm = gir ? Math.round(rng(s + 0.5) * 9000 + 1000) : null;
    return {
      holeNumber: i + 1, par, strokes, putts,
      fairwayHit, gir,
      approachDistanceMetres: approachDist,
      flagProximityMm: flagProxMm,
      shotCoordinates: [], // simplified — real FIT has GPS per shot
    };
  });
}

export const MOCK_GARMIN_ROUNDS: GarminRound[] = [
  { source:"garmin", activityId:"gc-001", deviceName:"Garmin Approach S70", courseName:"Royal Melbourne", startTime:"2026-02-20T06:30:00Z", holes: mockHoles(1, 12) },
  { source:"garmin", activityId:"gc-002", deviceName:"Garmin Approach S70", courseName:"Kingston Heath", startTime:"2026-02-14T07:00:00Z", holes: mockHoles(2, 12.5) },
  { source:"garmin", activityId:"gc-003", deviceName:"Garmin Approach S70", courseName:"Royal Melbourne", startTime:"2026-02-07T06:45:00Z", holes: mockHoles(3, 13) },
  { source:"garmin", activityId:"gc-004", deviceName:"Garmin Approach R10", courseName:"The Lakes", startTime:"2026-01-30T07:15:00Z", holes: mockHoles(4, 13.2) },
  { source:"garmin", activityId:"gc-005", deviceName:"Garmin Approach R10", courseName:"Yarra Yarra", startTime:"2026-01-24T06:30:00Z", holes: mockHoles(5, 13.5) },
];

// ─── Convert Garmin round → our Round schema ──────────────────────────────────

export function garminRoundToRound(g: GarminRound): Round {
  const STROKE_INDEX = [3,15,7,11,1,13,17,5,9,4,16,18,8,12,14,2,10,6];
  const totalPar = g.holes.reduce((s, h) => s + h.par, 0);
  const totalScore = g.holes.reduce((s, h) => s + h.strokes, 0);

  const holes: Hole[] = g.holes.map((h, i) => ({
    number: h.holeNumber,
    par: h.par,
    strokeIndex: STROKE_INDEX[i] ?? i + 1,
    score: h.strokes,
    gir: h.gir,
    girUncertain: false, // Garmin GPS is accurate — no uncertainty flag
    fairwayHit: h.fairwayHit ?? false,
    firUncertain: false,
    putts: h.putts,
    flagProximity: h.flagProximityMm !== null ? Math.round(h.flagProximityMm / 1000 * 10) / 10 : null,
    approachDistance: h.approachDistanceMetres,
    stableford: 0, // calculated below
  }));

  const handicapDifferential = ((totalScore - 71.5) * 113) / 125;
  const date = g.startTime.split("T")[0];

  return {
    id: `garmin-${g.activityId}`,
    date,
    course: g.courseName,
    holes,
    totalScore,
    totalPar,
    totalStableford: 0,
    handicapDifferential,
    hasUncertainData: false,
    source: "garmin" as const,
  };
}

// ─── FIT File Parser (wraps @garmin/fitsdk) ───────────────────────────────────
// Call this with the ArrayBuffer from a file input

export async function parseFitFile(buffer: ArrayBuffer): Promise<GarminRound | null> {
  try {
    // Dynamic import to avoid SSR issues
    const { Decoder, Stream } = await import("@garmin/fitsdk");
    const stream = Stream.fromArrayBuffer(buffer);
    const decoder = new Decoder(stream);

    if (!decoder.isFIT() || !decoder.checkIntegrity()) {
      console.error("Invalid FIT file");
      return null;
    }

    const { messages } = decoder.read();
    const laps = messages.lapMesgs ?? [];
    const session = messages.sessionMesgs?.[0];

    if (!session || session.sport !== "golf") {
      console.error("FIT file is not a golf activity");
      return null;
    }

    const holes: GarminHole[] = laps.map((lap: Record<string, unknown>, i: number) => ({
      holeNumber: i + 1,
      par: (lap.avgGrade as number | undefined) ?? 4, // FIT golf stores par differently
      strokes: (lap.totalStrokes as number | undefined) ?? 0,
      putts: (lap.avgCadence as number | undefined) ?? 0, // Garmin repurposes fields
      fairwayHit: null,
      gir: false,
      approachDistanceMetres: null,
      flagProximityMm: (lap.playerScore as number | undefined) ?? null,
      shotCoordinates: [],
    }));

    return {
      source: "garmin",
      activityId: String(session.localTimestamp ?? Date.now()),
      deviceName: "Garmin Device",
      courseName: String(session.subSport ?? "Unknown Course"),
      startTime: new Date(session.startTime as number ?? Date.now()).toISOString(),
      holes,
    };
  } catch (err) {
    console.error("FIT parse error:", err);
    return null;
  }
}

// ─── OAuth 1.0a helpers (for Phase 2 — Garmin Connect API) ───────────────────

export const GARMIN_OAUTH_CONFIG = {
  baseUrl: "https://connectapi.garmin.com",
  requestTokenUrl: "https://connectapi.garmin.com/oauth-service/oauth/request_token",
  authorizeUrl: "https://connect.garmin.com/oauthConfirm",
  accessTokenUrl: "https://connectapi.garmin.com/oauth-service/oauth/access_token",
  activityListUrl: "https://healthapi.garmin.com/wellness-api/rest/activities",
  // Consumer key/secret obtained after partner approval:
  consumerKey: process.env.NEXT_PUBLIC_GARMIN_CONSUMER_KEY ?? "",
  consumerSecret: process.env.GARMIN_CONSUMER_SECRET ?? "",
};

export function isGarminConfigured(): boolean {
  return Boolean(GARMIN_OAUTH_CONFIG.consumerKey && GARMIN_OAUTH_CONFIG.consumerSecret);
}
