# KriyoHR by KriyoTech Labs

Workforce management UI for attendance, leave, payroll, employees, recruitment,
performance and employee experiences.

## Stack

Next.js, React, Material UI, Tailwind CSS and React Query. The API is Django.

## Brand

The theme follows KriyoTech-CollectFlow's current finance design system.
Shared KriyoHR identity and colors live in `lib/brand.ts`; Material UI and
Tailwind consume those tokens. `public/kriyohr-mark.svg` is the product mark.

| Token | Color |
| --- | --- |
| Forest green | `#17634F` |
| Ink | `#172B27` |
| Canvas | `#F5F7F5` |
| Mint | `#E4F1EB` |
| Border | `#DCE5E0` |
| Muted text | `#52645E` |

Typography: Arial, Helvetica, sans-serif. Product attribution: KriyoTech Labs.

## Run

```sh
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` to connect to the Django API.
Run `npm run build` for a production build.
