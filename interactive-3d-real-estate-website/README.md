# Aurelia Residences — Interactive 3D Sales Experience

A luxury pre-launch residential sales concept for Hyderabad. Built with Next.js 14, React, TypeScript, Three.js, React Three Fiber and a Bun + Elysia API using Nodemailer over SMTP.

> **Demo-data notice:** Aurelia Residences, the building, apartment inventory, areas, availability, prices and floor plans are fictional/conceptual demonstration content. Do not use this prototype as a real property listing or sales inventory without replacing the demo content with developer-approved information.

## Assessment features

- Full-screen, orbitable twin-tower 3D development (Tower A & Tower B, 15 storeys each) with reflective glass curtain walls, balconies, glass balustrades, structural columns, landscaped podium, reflecting pool, and rooftop crown
- Smoothly animated **Explode Floors / Assemble Building** 3D system with floor-level badges, Tower A / Tower B focus presets, floor jump selector, and Reset View
- Day / sunset / night lighting modes with physically based materials and procedural studio reflections
- Fifteen levels across both towers with demo apartment inventory (`Available`, `Reserved`, `Sold`)
- Three distinct **3D furnished dollhouse apartment models** (`2 Bed Residence`, `3 Bed Corner`, `3 Bed Garden` with landscaped garden terrace) featuring interactive room selection, room area/finish inspector, camera presets, and cutaway/full-walls toggle
- Interactive 360° equirectangular panorama tours (`Living + kitchen` and `Bedroom`) with drag-to-look, zoom controls, reset, and fullscreen viewing
- Private viewing booking form with Tower, Floor, Apartment, Preferred Date & Preferred Time selection, client + server validation, and Gmail SMTP email notifications
- Bun + Elysia API with Nodemailer SMTP delivery, visitor confirmation email, CORS allow-list, and rate limiting
- Responsive layouts and WebGL fallback messaging

## Project structure

```text
apps/
  web/                  Next.js 14 frontend
    app/                App Router pages and luxury stylesheet
    components/
      Building.tsx          Twin-tower 3D canvas, WebGL boundary & control bar
      ExplodedBuilding.tsx  Twin-tower assembly, podium, landscape & rooftop
      BuildingFloor.tsx     Animated 15-floor vertical explode/assemble unit
      BuildingFacade.tsx    Curved/curtain-wall glass, mullions & balconies
      Apartment3D.tsx       3D apartment dollhouse canvas & room selection
      ApartmentRooms.tsx    Room specs & walls for all 3 apartment layouts
      RoomFurniture.tsx     3D furniture for living, dining, kitchen, beds, bath & terrace
      Lighting.tsx          Day/sunset/night lighting & procedural environment
      CameraControls.tsx    OrbitControls with smooth camera preset transitions
      Plan.tsx              3D apartment explorer, layout switcher & room inspector
      Panorama.tsx          360° equirectangular room viewer with zoom & fullscreen
      Experience.tsx        End-to-end 6-stage property showroom & booking flow
    data/
      apartments.ts         Conceptual 15-floor twin-tower demo inventory
    public/panoramas/       Locally generated 2:1 panorama concept assets
  api/                  Bun + Elysia SMTP backend
    src/index.ts
```

## Requirements

- Node.js 20+
- npm 10+
- Bun 1.1+
- SMTP account. Gmail requires 2-Step Verification and a Google App Password.

## Local setup

### 1. Frontend

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

### 2. Backend

In a second terminal:

```bash
cd apps/api
cp .env.example .env
bun install
bun run dev
```

The API listens on `http://localhost:4000` by default. Set `NEXT_PUBLIC_API_URL=http://localhost:4000` in `apps/web/.env.local`.

## Environment variables

### `apps/api/.env`

| Variable | Description |
|---|---|
| `PORT` | API port (default `4000`) |
| `FRONTEND_ORIGIN` | Comma-separated allowed frontend origins; set to your deployed frontend origin(s) |
| `TRUST_PROXY` | Set `true` only behind a trusted reverse proxy |
| `SMTP_HOST` | SMTP hostname, e.g. `smtp.gmail.com` |
| `SMTP_PORT` | `465` for implicit TLS or `587` for STARTTLS |
| `SMTP_SECURE` | `true` for port 465; `false` for STARTTLS on 587 |
| `SMTP_USER` | SMTP account username/email |
| `SMTP_PASS` | Gmail App Password or SMTP credential; secret, server-side only |
| `MAIL_FROM` | Sender identity accepted by your SMTP provider |
| `MAIL_TO` | Sales inbox receiving viewing leads |
| `SEND_VISITOR_CONFIRMATION` | `true` sends a confirmation email to the visitor |

### `apps/web/.env.local`

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Public base URL of the deployed Elysia API; this is not a secret |

**Gmail setup:** enable 2-Step Verification, create an App Password in your Google Account, and use it as `SMTP_PASS`. Never use your normal Gmail password. Do not paste credentials into source code, commit them, or send them in chat. If a credential was previously exposed, revoke it and create a new one.

The checked-in `.env.example` files contain placeholders only. `.env` and `.env.local` are ignored by Git.

## Verify locally

1. Open `http://localhost:4000/health`. It returns API status and whether SMTP is configured/verified.
2. Explore both towers, all levels, apartment cards, plan view and both panorama tabs.
3. Submit the viewing form using a real test email and a future date.
4. Confirm that the sales inbox receives the lead. If `SEND_VISITOR_CONFIRMATION=true`, confirm the visitor acknowledgement too.
5. Test invalid email/date values and repeat submissions to observe validation and rate limiting.

The API returns `503` when SMTP is not configured, and `502` if the primary SMTP delivery fails. A successful HTTP response means Nodemailer accepted the send operation; verify inbox delivery and spam placement with your provider.

## Production deployment

### Frontend — Vercel

1. Push this repository to GitHub.
2. Import it into Vercel and set the project root to `apps/web`.
3. Set `NEXT_PUBLIC_API_URL` to the public backend URL.
4. Deploy and verify the generated site URL.

### Backend — Railway / Render / Fly.io

1. Create a Bun service with root directory `apps/api` and start command `bun run start`.
2. Configure all API environment variables in the hosting dashboard. Never upload `.env` files.
3. Set `FRONTEND_ORIGIN` to the exact production frontend origin (include the `https://` scheme; comma-separate additional trusted origins).
4. Set `PORT` according to the platform's injected port, if required.
5. Enable `TRUST_PROXY=true` only if the host's proxy headers are trusted and configured.
6. Check `/health` and send a real test viewing request after deployment.

Configure SPF, DKIM and DMARC for a custom sending domain when possible. For production lead capture, replace the in-memory rate limiter with a shared store, add a CAPTCHA/bot challenge, and persist leads in a database/CRM. The current prototype intentionally does not claim persistent lead storage.

## Assets and licensing

- **Building model:** original procedural Three.js geometry in `apps/web/components/Building.tsx`; no downloaded 3D building model or remote HDRI dependency.
- **Apartment plans:** original conceptual SVG diagrams in `apps/web/components/Plan.tsx`; not to scale and not for construction.
- **360° room images:** original programmatically generated panoramic concept illustrations in `apps/web/public/panoramas/`. They are locally generated for this project; they are not real photography or photorealistic developer renders. Replace with licensed project imagery for a commercial launch.
- **Fonts:** DM Sans and Playfair Display are loaded from Google Fonts at runtime. Google Fonts are available under their respective open font licenses; self-host them if your deployment policy requires local assets.
- **3D libraries:** Three.js, React Three Fiber and Drei are installed from npm under their respective open-source licenses.

## Known limitations before a real commercial launch

- All inventory is fictional demo data generated to make every floor interactive. Confirm every unit, status, price, measurement and plan with the developer.
- Floor plans are conceptual illustrations, not architectural drawings.
- Panorama scenes are generated concept illustrations, not actual 360° photography.
- SMTP delivery requires valid provider credentials and must be tested in the deployed environment.
- Leads are emailed but not persisted in a database.
- In-memory rate limiting is per process and is not shared across multiple backend instances.
- No public GitHub repository or production URL is included in this source archive; those require the owner's accounts and deployment configuration.

## Scripts

Frontend (`apps/web`): `npm run dev`, `npm run build`, `npm run start`.

Backend (`apps/api`): `bun run dev`, `bun run start`.

## 3D visual upgrade (December 2026)

The `Building.tsx` component now has more detailed glazed facade elements, balcony slabs/railings, facade mullions, rooftop detailing, and an **Explode floors / Assemble floors** control. The `Plan.tsx` component now renders a conceptual interactive 3D dollhouse-style apartment using React Three Fiber, with orbit/zoom controls and selectable room chips. These are visual concept models, not architect-approved or dimensionally accurate plans. Update room geometry using approved architectural drawings before presenting measurements as factual.

After replacing/updating the source, run from `apps/web`:

```powershell
npm install
npm run typecheck
npm run build
npm run dev
```
