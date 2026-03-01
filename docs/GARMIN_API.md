# Garmin Golf Integration Guide

## Executive Summary

Garmin does NOT have a public, golf-specific shot-tracking API. Golf data is available 
through two pathways — both require an application/approval process.

---

## Pathway 1: Garmin Connect Developer Program (Cloud API)

**URL:** https://developer.garmin.com/gc-developer-program/overview/

### What you get:
- **Activity API** — Full activity data including Golf rounds stored as .FIT files
- **Health API** — Steps, heart rate, sleep (not golf-specific)
- FIT files contain: GPS coordinates per shot, club used, distances, round score

### What Golf FIT files contain:
```
Record messages (per shot):
  - timestamp
  - position_lat / position_long (GPS coordinates)
  - distance (from tee)
  - shot_type (drive, approach, chip, putt)
  - club (driver, 7-iron, putter, etc.)

Lap messages (per hole):
  - hole_number
  - par
  - score / strokes
  - fairway_hit (boolean)
  - gir (boolean)  
  - putts
  - distance_to_pin (approach distance)
  - closest_distance_to_hole (flag proximity in mm)
  
Session message (round summary):
  - total_strokes
  - total_distance
  - course_name
  - handicap_index
```

### How to apply:
1. Go to: https://www.garmin.com/en-US/forms/GarminConnectDeveloperAccess/
2. Fill in: company name, use case, expected user volume
3. Approval takes 1-4 weeks
4. Free for approved partners

### Limitations:
- Data only available AFTER user syncs device with Garmin Connect
- OAuth flow required — user must authorise your app
- Rate limits apply (not published, approximately 1 req/sec per user)
- No real-time streaming

---

## Pathway 2: Connect IQ SDK (On-Device)

**URL:** https://developer.garmin.com/connect-iq/overview/

### What you get:
- Build watch apps / data fields that run ON the Garmin device
- Access to real-time GPS, heart rate, shot detection during round
- Can push data to your backend via Garmin's CIQ Comm APIs

### Golf-specific CIQ APIs:
- `Toybox.UserProfile.getProfile()` — handicap index
- `Toybox.Position` — GPS coordinates (real-time)
- Activity recording — write FIT messages during round

### Not useful for our current app — requires native CIQ development.

---

## Pathway 3: FIT File Import (Immediate, No Approval Needed)

Users can export .FIT files directly from Garmin Connect:
1. Garmin Connect app → Activities → Select round → Export
2. Export as .FIT or .GPX

**We can implement FIT file import RIGHT NOW** using the FIT SDK for JavaScript.

### FIT SDK (JavaScript):
- npm: `@garmin/fitsdk`
- GitHub: https://github.com/garmin/fit-javascript-sdk
- Parses binary FIT files into structured JavaScript objects
- No API key or approval needed

---

## Implementation Plan

### Phase 1: FIT File Import (Implement now)
- Add "Import from Garmin" button on Rounds page
- File input accepts .fit files
- Parse using @garmin/fitsdk
- Map to our Round/Hole schema
- Store in localStorage

### Phase 2: OAuth Connect (After partner approval)
- OAuth 1.0a flow (Garmin uses OAuth 1.0a, not 2.0)
- Fetch recent activities via Activity API
- Auto-import golf rounds

### Phase 3: Connect IQ Companion (Future)
- Companion app on phone that receives data from watch
- Real-time shot tracking during round

---

## Data Mapping: Garmin FIT → Our Schema

```typescript
// Garmin FIT Lap message → Our Hole interface
interface GarminHoleLap {
  message_index: number;          // → hole.number
  start_position_lat: number;     // GPS
  start_position_long: number;    // GPS
  total_strokes: number;          // → hole.score
  avg_stroke_distance: number;    // approach distance
  player_score: number;           // gross score
  penalties: number;
  // Golf-specific (in FIT Profile):
  hole_playing_handicap: number;  // → stroke index approx
  fairway_balls_hit: number;      // → hole.fairwayHit
  balls_hit_green_in_regulation: boolean; // → hole.gir
  putts: number;                  // → hole.putts
  closest_distance_to_hole_mm: number; // → hole.flagProximity (÷1000 for metres)
}
```

---

## OAuth 1.0a Flow (for Phase 2)

Garmin uses OAuth 1.0a — more complex than OAuth 2.0:
```
1. GET /oauth/request_token  → get request token
2. Redirect user to: /oauth/authorize?oauth_token=XXX
3. User approves → callback with oauth_verifier
4. POST /oauth/access_token  → get access token
5. Use access token for all subsequent API calls
   (signed with HMAC-SHA1)
```

Base URL: `https://connectapi.garmin.com`

---

## Test Data (for development before API access)

See: `lib/garmin-mock.ts` — realistic mock FIT data for 5 rounds
