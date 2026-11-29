import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, test } from "node:test";

const request = globalThis.fetch;
let server: Server;
let baseUrl: string;

before(async () => {
  process.env.GEMINI_API_KEY = "";
  const { app } = await import("../server.ts");
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

function post(path: string, body: string) {
  return request(baseUrl + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

test("invalid coordinates are rejected before contacting Open-Meteo", async (context) => {
  const provider = context.mock.method(globalThis, "fetch", async () => {
    throw new Error("Invalid coordinates must never reach Open-Meteo");
  });

  for (const query of ["", "?lat=&lon=77", "?lat=91&lon=0", "?lat=29&lon=181", "?lat=29&lat=30&lon=77"]) {
    const response = await request(baseUrl + "/api/air-quality" + query);
    assert.equal(response.status, 400, query);
    assert.equal(typeof (await response.json()).error, "string");
  }

  assert.equal(provider.mock.callCount(), 0);
});

test("location search maps upstream results and encodes the query", async (context) => {
  const provider = context.mock.method(globalThis, "fetch", async (input: URL | string) => {
    const url = new URL(input);
    assert.equal(url.hostname, "geocoding-api.open-meteo.com");
    assert.equal(url.searchParams.get("name"), "New Delhi & NCR");

    return Response.json({
      results: [
        { name: "New Delhi", admin1: "Delhi", country: "India", latitude: 28.6139, longitude: 77.209 },
      ],
    });
  });

  const response = await request(baseUrl + "/api/geocode?q=New%20Delhi%20%26%20NCR");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    results: [
      { id: "28.614,77.209", name: "New Delhi", region: "Delhi", country: "India", lat: 28.6139, lon: 77.209 },
    ],
  });
  assert.equal(provider.mock.callCount(), 1);
});

test("provider failures return a JSON error instead of air quality data", async (context) => {
  context.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));

  const response = await request(baseUrl + "/api/air-quality?lat=28.6&lon=77.2");
  assert.equal(response.status, 502);
  assert.equal(typeof (await response.json()).error, "string");
});

test("AI requests distinguish invalid input and unavailable configuration", async () => {
  const invalid = await post("/api/ai/coach", JSON.stringify({ question: 42 }));
  assert.equal(invalid.status, 400);
  assert.equal(typeof (await invalid.json()).error, "string");

  const unconfigured = await post("/api/ai/coach", JSON.stringify({ question: "Should I open my windows?" }));
  assert.equal(unconfigured.status, 503);
  assert.equal(typeof (await unconfigured.json()).error, "string");
});

test("malformed JSON and unknown API paths return JSON errors", async () => {
  const malformed = await post("/api/ai/coach", "{");
  assert.equal(malformed.status, 400);
  assert.equal(typeof (await malformed.json()).error, "string");

  const missing = await request(baseUrl + "/api/not-a-route");
  assert.equal(missing.status, 404);
  assert.equal(typeof (await missing.json()).error, "string");
});

test("an absent current AQI is unavailable rather than reported as clean air", async (context) => {
  context.mock.method(globalThis, "fetch", async () => Response.json({}));

  const response = await request(baseUrl + "/api/air-quality?lat=28.6&lon=77.2");
  assert.equal(response.status, 502);
  assert.equal(typeof (await response.json()).error, "string");
});

test("live weather and air quality are combined without interpreting AQI zero as missing", async (context) => {
  const measuredAt = "2026-11-29T12:00";
  const lastHour = "2026-11-29T11:00";
  const nextHour = "2026-11-29T13:00";
  const provider = context.mock.method(globalThis, "fetch", async (input: URL | string) => {
    const url = new URL(input);
    assert.equal(url.searchParams.get("latitude"), "28.6");
    assert.equal(url.searchParams.get("longitude"), "77.2");

    if (url.hostname === "air-quality-api.open-meteo.com") {
      return Response.json({
        timezone: "Asia/Kolkata",
        current: { time: measuredAt, us_aqi: 0, pm2_5: 1.24 },
        hourly: { time: [lastHour, measuredAt, nextHour], us_aqi: [4, 0, 8] },
      });
    }

    assert.equal(url.hostname, "api.open-meteo.com");
    return Response.json({
      current: { time: measuredAt, temperature_2m: 19.5, wind_speed_10m: 8 },
      hourly: { time: [measuredAt, nextHour], temperature_2m: [19.5, 20], wind_speed_10m: [8, 10] },
    });
  });

  const response = await request(baseUrl + "/api/air-quality?lat=28.6&lon=77.2");
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.location.timezone, "Asia/Kolkata");
  assert.equal(body.measuredAt, measuredAt);
  assert.equal(body.current.aqi, 0);
  assert.equal(body.current.pm25, 1.2);
  assert.equal(body.weather.tempC, 19.5);
  assert.deepEqual(body.forecast.hourly.map((hour: { time: string }) => hour.time), [measuredAt, nextHour]);
  assert.equal(body.forecast.hourly[1].tempC, 20);
  assert.equal(body.history7d[0].avgAqi, 2);
  assert.equal(provider.mock.callCount(), 2);
});

test("AI payload limits and content types are enforced with JSON errors", async () => {
  const tooLarge = await post("/api/ai/coach", JSON.stringify({ question: "a".repeat(129 * 1024) }));
  assert.equal(tooLarge.status, 413);
  assert.equal(typeof (await tooLarge.json()).error, "string");

  const wrongType = await request(baseUrl + "/api/ai/coach", {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: "Should I open my windows?",
  });
  assert.equal(wrongType.status, 415);
  assert.equal(typeof (await wrongType.json()).error, "string");
});
