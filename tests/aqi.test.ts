import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateRecommendedCadr,
  formatHourLabel,
  formatTimeRange,
  getAqiDescriptor,
  getLowerExposureHour,
  getWindowRecommendation,
} from "../src/lib/aqi";

test("US AQI descriptors change at each category boundary", () => {
  const cases = [
    [0, "good"],
    [50, "good"],
    [51, "moderate"],
    [100, "moderate"],
    [101, "sensitive"],
    [150, "sensitive"],
    [151, "unhealthy"],
    [200, "unhealthy"],
    [201, "very_unhealthy"],
    [300, "very_unhealthy"],
    [301, "hazardous"],
  ] as const;

  for (const [aqi, level] of cases) {
    const descriptor = getAqiDescriptor(aqi);
    assert.equal(descriptor.level, level, `AQI ${aqi}`);
    for (const language of ["en", "hi", "pa"] as const) {
      assert.ok(descriptor.label[language]);
      assert.ok(descriptor.meaning[language]);
      assert.ok(descriptor.nextStep[language]);
    }
  }
});

test("forecast time labels handle midnight and noon", () => {
  assert.equal(formatHourLabel("2026-11-29T00:00"), "12:00 AM");
  assert.equal(formatHourLabel("2026-11-29T12:00"), "12:00 PM");
  assert.equal(formatTimeRange("2026-11-29T23:00"), "11 PM – 1 AM");
  assert.equal(formatTimeRange("2026-11-29T11:00"), "11 AM – 1 PM");
});

test("purifier sizing uses room volume and increases during severe smog", () => {
  assert.deepEqual(calculateRecommendedCadr(200, false), {
    cadrM3h: 179,
    cadrCfm: 105,
    ach: 3.5,
  });
  assert.deepEqual(calculateRecommendedCadr(200), {
    cadrM3h: 245,
    cadrCfm: 144,
    ach: 4.8,
  });
});

test("lower-exposure guidance requires an available forecast below the threshold", () => {
  const time = "2026-11-29T14:00";
  const hour = { time, aqi: 100, pm25: 24, pm10: 40, tempC: 19, windKmh: 10 };
  const forecast = {
    hourly: [hour],
    bestWindowHour: time,
    bestWindowAqi: 100,
    peakHour: time,
    peakAqi: 100,
    improvingSoon: false,
  };

  assert.equal(getLowerExposureHour({ forecast }), hour);
  assert.equal(getLowerExposureHour({ forecast: { ...forecast, hourly: [] } }), undefined);
  assert.equal(getLowerExposureHour({ forecast: { ...forecast, hourly: [{ ...hour, aqi: 151 }] } }), undefined);
  assert.equal(getWindowRecommendation(null).status, "unknown");
});
