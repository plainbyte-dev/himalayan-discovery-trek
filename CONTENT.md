# Managing site content

Trips, regions, destinations, company details and homepage text are edited in the **content
admin** at `https://<your-site>/keystatic` (built with [Keystatic](https://keystatic.com)).

Every save is stored as a file in this GitHub repository (`content/` for text, `public/images/`
for photos) and committed to `main`. Vercel then rebuilds the site, so **changes go live about
1–2 minutes after saving**.

---

## For staff: how to…

**Add a trip**
1. Open `/keystatic` and sign in.
2. Go to **Trips → Add**.
3. Fill in the form. Fields marked * are required. Leave optional fields empty to hide them on the
   site (e.g. *Daily walking*, an itinerary day's altitude, a group-size price).
4. Upload a **Main photo** (landscape, at least 1920 px wide) and describe it in **Photo description**.
5. Keep **Status: Draft** while you work. Switch to **Published** and **Save** when it's ready.

**Edit a trip** – open it under **Trips**, change what you need, **Save**.

**Hide a trip** – set **Status** to **Draft** and save. It disappears from the site but is kept.

**Delete a trip** – open it and use the bin icon at the top. Its web page stops working, so
prefer *Draft* if people may have the link.

**Regions and destinations** – add a region under **Regions** (pick its country under
*Country / destination*). A region or destination only appears on the site once it has at least
one **published** trip, so you can prepare them in advance.

**Homepage** – edit the hero text, the trip slider (pick trips, or leave empty for all), the
featured regions, the featured trip banner and the "Plan your journey" text.

**Company info & policies** – phone, WhatsApp (enquiries are sent here), email (leave empty to
hide it), booking policy points, social links and the fallback Tripadvisor rating.

Good to know:
- The trip's **Web address** becomes its URL (`/trips/<web-address>`). Changing it later breaks
  links people have shared.
- The **Save $X** badge is calculated from the regular and offer prices.
- Feet are calculated from metres unless you fill in *Max altitude (ft)*.
- *Internal notes* are never shown on the website.

---

## One-time setup (developer)

### 1. Keystatic Cloud (staff log in with email, no GitHub account needed)
1. Create a team and project at <https://keystatic.cloud>, connect it to the GitHub repo
   `plainbyte-dev/himalayan-discovery-trek`, and invite staff by email. Check the current plan
   limits there (the free plan covers a small team).
2. Copy the project id (`team-name/project-name`).
3. In Vercel → Project Settings → Environment Variables, add
   `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT=team-name/project-name`, then redeploy.
4. Make sure Vercel deploys automatically from `main` (the default for a connected repo).

Until step 3 is done, `/keystatic` returns 404 on the live site (the admin only runs locally).

### 2. Local editing
`npm run dev` and open `http://localhost:3000/keystatic`. Without
`NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT` in `.env.local`, saves write straight to the files in your
checkout. Commit and push them like any other change. (A brand-new trip's page may need a dev
server restart to appear locally; production builds always include it.)

---

## How it fits together
- `keystatic.config.ts` – the admin's fields and where content is stored.
- `content/` – the content files (one JSON file per trip, region and destination, plus
  `company.json` and `homepage.json`).
- `lib/content.ts` – reads the content at build time, leaves out drafts and empty
  regions/destinations, and fails the build with a clear message if something is broken
  (e.g. a trip pointing at a deleted region).
- Pages under `app/` are statically generated from that content.
