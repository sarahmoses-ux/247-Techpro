# 247TECHPRO website

React + Vite website for the parent technology brand. Solar is one of eight services, with its detailed content retained at `/services/solar-inverter`.

## Run locally

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

The development preview uses http://127.0.0.1:5174. Port 5173 belongs to a separate project in this workspace environment.

```sh
npm run build
npm run test:e2e
```

The build creates 17 HTML entry points with page-specific metadata. Configure `VITE_SITE_URL` with the official production origin before building to populate canonical URLs and the sitemap. The official domain has not been supplied. `public/_redirects` supports SPA fallback on compatible hosts; configure an equivalent fallback on other hosts.

## Structure

- `src/data/services.js`: eight services, four categories, detailed page content and dynamic question schemas.
- `src/sections/RequestSolution.jsx`: three-step service selection, requirements, contact and review experience.
- `src/pages/ServicePage.jsx`: dedicated service pages; preserves the detailed solar offerings and financing disclaimer.
- `src/sections/TechnologyContent.jsx`: parent-brand homepage sections.
- `src/components/TechNavbar.jsx`: grouped services menu and mobile navigation.
- `src/sections/HeroVideo.jsx`: muted local video with pause/play, reduced-motion, save-data and error fallbacks.
- `src/utils/leads.js`: form validation, API adapter, email handoff and downloadable request.
- `src/technology.css`: responsive technology-brand styling.

Computer requests use the EasyFix-style click-through flow: select an illustrated brand card, select a model tile, select an issue (or purchase use), then fill the scheduling form. Selections advance immediately without a progress wizard. The summary includes the computer, issue and cost status; the form collects date, time and address. Actual cost and appointment availability require team confirmation. Computer category photos are illustrative stock images from Unsplash, stored under `public/computers/`.

## Enquiry delivery

Repair requests submit directly to the Vercel function at `/api/repairs`. Visitors stay on the website and see a reference only after the SMTP server accepts the message for info@247techpro.com.ng. Failed submissions keep the form details and allow retrying. Appointment time and repair cost still require team confirmation.

### Enable repair delivery in Vercel

In cPanel, open **Email Accounts ? Connect Devices** for info@247techpro.com.ng and use the outgoing server settings under Secure SSL/TLS. In **Vercel ? Project ? Settings ? Environment Variables**, add these server-only variables for Production (and Preview if needed):

- `SMTP_HOST`: the exact outgoing server hostname from cPanel, not the website's Vercel hostname.
- `SMTP_PORT`: `465` for SSL/TLS, or `587` for STARTTLS.
- `SMTP_USER`: `info@247techpro.com.ng`.
- `SMTP_PASS`: the mailbox password, entered privately in Vercel.

Redeploy after setting the variables. Never prefix these settings with VITE_ or commit real credentials. The endpoint returns an unavailable response until configured; it never pretends a request was delivered. Vite alone does not run Vercel functions; use Vercel development for real local SMTP testing. Automated tests mock delivery and send no messages. Run `npm run test:api` to validate server behavior.

Other service/contact forms retain their existing `VITE_LEAD_ENDPOINT` integration and explicit email handoff when that endpoint is unset.

## Solar load planner

The homepage and `/services/solar-inverter#solar-calculator` include a guided appliance/total-load calculator. It plans usage across a 24-hour day and estimates continuous inverter kW, nominal battery kWh and a 550 W panel count. The visible assumptions are 25% inverter headroom, 90% inverter efficiency, 80% usable battery capacity, 75% solar yield and an adjustable peak sun hour assumption (default 4). This is a preliminary estimate for team review, not a guarantee of continuous power. Motor starting surges, site conditions and equipment compatibility require assessment. Battery sizing covers a day without solar input; array sizing replaces a normal day's energy, not simultaneous full battery recovery.

Quote requests use `/api/solar`, or the existing `VITE_LEAD_ENDPOINT` when configured. The Vercel endpoint recalculates the submitted inputs and emails the load schedule, solution and customer details to info@247techpro.com.ng using the same server-only SMTP settings as repairs. No automatic pricing is provided. Delivery errors preserve the form and offer a downloadable email copy. Vite alone does not run this endpoint; production delivery requires the Vercel functions and SMTP configuration. Calculation/API tests mock email; Playwright tests mock the endpoint and send no real enquiries.

No WhatsApp account, prices, company metrics, customer testimonials or additional services have been invented.

## Assets and motion

Existing brand logo assets are retained; the header has a white background and the footer uses the existing transparent variant. New technology scenes are illustrative generated assets, not claims of company premises, employees or completed projects. The locally hosted silent montage can be regenerated with:

```sh
node scripts/render-technology-video.mjs
```

The background video uses gentle movement and crossfades. It pauses when offscreen and is replaced by a poster for reduced motion, data saving or a media error. Entrance effects also respect reduced motion.

## Verification

Playwright covers all routes and metadata, responsive widths, the seven service forms and image-based computer repair/purchase flow, scheduling validation, contact validation, service-prefilled CTAs, keyboard/mobile navigation, image loading, video controls and mocked API success/error/unconfirmed states. API tests do not send real messages. On this Windows environment Vite subprocess cleanup can sometimes delay the Playwright process exit after test results are printed.

Computer image sources: [laptop](https://images.unsplash.com/photo-1496181133206-80ce9b88a853), [desktop](https://images.unsplash.com/photo-1547082299-de196ea013d6), [MacBook](https://images.unsplash.com/photo-1517336714731-489689fd1ca8). Images illustrate categories and are not a stock catalogue.
