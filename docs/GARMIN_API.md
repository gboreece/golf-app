# Garmin Integration

## What Garmin Can Provide
Via the Garmin Health API and Connect IQ SDK:
- Round scores (hole by hole)
- GPS shot tracking (club used, distance, location)
- Green proximity / approach distances
- Handicap index (synced from golf apps)
- Putting distances
- Club distances (personalised averages)

## What Is NOT Available via Public API
- Real-time shot streaming (requires enterprise SDK)
- Raw GPS coordinates of each shot (privacy restricted)
- Course-specific slope/rating data (third-party DB needed)

## How to Access
1. Apply at: https://developer.garmin.com/gc-developer-program/
2. Garmin Health API: enterprise partners only
3. Connect IQ: public SDK for watch face/data field development
4. Health SDK (Standard/Companion): request via Garmin Health team

## Alternative: Open Golf APIs
- **Golf Course API** (rapidapi.com/golf-course-api): 40k+ courses, slope/rating, hole layouts
- **TheGolfAPI**: course database with GPS coordinates
- **R&A API**: official handicap data (WHS member associations)

## Integration Plan (Future Sprint)
- OAuth connect to Garmin Connect account
- Pull round history via Health API
- Map Garmin shot data to our Round/Hole schema
- Auto-import rounds instead of manual entry
