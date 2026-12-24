# RideSync website

Find people making the same trip, share one cab and split the fare. Next.js 16, React 19, TypeScript and Tailwind CSS.

**Live site: https://ridesync-cabs.netlify.app**

The API sleeps after 15 quiet minutes, so the first visit can take up to a minute.

| Part | Hosted on | Code |
| --- | --- | --- |
| Website | Netlify | This repository |
| API | Render | [ridesync-backend](https://github.com/HitenAnand2207/ridesync-backend) |
| Database | Neon (PostgreSQL) | |

Pushing to `main` updates the live site.

## Run it

Start the API first (see [ridesync-backend](https://github.com/HitenAnand2207/ridesync-backend)), then:

```
npm install
npm run dev
```

Open http://localhost:3000. If the API isn't on http://localhost:5000, copy `.env.example` to `.env.local` and change `API_URL`.

`npm run lint` and `npm run build` check the code.

## Put it online

Follow the [hosting guide](https://github.com/HitenAnand2207/ridesync-backend/blob/main/HOSTING.md) in the API repository.

## Good to know

- The browser calls `/api` on this site, and `next.config.ts` forwards it to the API. That keeps the session cookie first-party. No token is readable by scripts.
- `src/lib/api.ts` waits for a sleeping API to start before sending anything, so forms aren't submitted twice.
- Place suggestions come from the API, which asks Geoapify. The free plan requires the credit in the footer.
- Colours and type are set in `src/app/globals.css`. The cab drawing is `src/components/CabSeats.tsx`.
