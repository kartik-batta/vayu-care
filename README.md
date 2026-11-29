# VayuCare

VayuCare helps urban households plan around winter smog. It combines location-based outdoor air quality estimates with routines that account for a household's schedule, sensitivities, home, and budget.

| Household need | Where to find it |
| --- | --- |
| Check outdoor conditions before a commute or outing | **Overview** shows current U.S. AQI, hourly forecasts, recent trends, and weather for a selected city. Search by city or allow browser location access. |
| Adjust school, work, and exercise plans around smog | **Routines** generates daily and weekly routines, commute plans, budget upgrades, and winter preparedness plans using the family profile and available forecast. |
| Improve indoor habits within a budget | **Indoor** provides practical steps and a checklist. **Room Scan** reviews a photo or short video for visible conditions such as purifier placement and potential ventilation obstacles. |
| Ask for guidance in a preferred language | **AI Coach** responds to typed questions. **Voice Assistant** accepts typed or spoken input and can read replies aloud. The app offers English, Hindi, and Punjabi. |

## Run locally

Use Node.js 24 and Bun. Install dependencies and start the full app, including its API server.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). City search, outdoor air quality, and the local checklist work without a Gemini key. To enable AI features, copy `.env.example` to `.env`, set `GEMINI_API_KEY` to a valid server-side key, and restart. The integration requires network access to Google Gemini. Microphone and location features require user permission and a secure browser context such as localhost or HTTPS. If your environment routes outbound HTTPS through a proxy, start the app with `NODE_USE_ENV_PROXY=1` and the appropriate proxy environment variables.

## Verify

```sh
bun run lint
bun run test
bun run build
NODE_ENV=production bun run start
```

To exercise the household flows, select a city, review its forecast, change the family profile, and add a checklist item. Reload to confirm the profile and checklist persist. With a Gemini key configured, generate a routine, review a room photo, and try a question in the coach or voice assistant.

## Data and privacy

Outdoor conditions come from Open-Meteo. Air quality values are modeled estimates on the U.S. AQI scale. Outdoor forecasts are decision aids and do not measure indoor pollution or guarantee a safe period outdoors. Follow local public health advisories, especially during severe pollution. A room image can help identify visible conditions, but it cannot measure AQI, particles, or gases.

The selected city, language, family profile, and checklist are stored in the browser. Location coordinates are sent to Open-Meteo to fetch local conditions. AI requests send relevant context, text, and uploaded media or recordings to the server and Google Gemini. Share media and household details only when needed for the answer.
