# Roofing AI — Independent Feature Demonstration

An independent concept project with three optional homeowner-facing website upgrades. It does not replace or connect to MyRoofersTX's private database or systems.

## Three features

1. **Virtual Roof Remodeler** — homeowner uploads a photo, marks the roof perimeter, selects a material/colour, and sends the original image plus a marked-area guide to GPT Image for a photorealistic edit.
2. **AI Roofing Assistant** — live AI answers common roofing questions through a private server-side API.
3. **AI Roof Photo Assessment** — live vision model examines the uploaded photo and produces a cautious preliminary report with visible observations, uncertainty and safe next steps.

## Deployment architecture

- Frontend: static HTML/CSS/JavaScript.
- Backend: Vercel Node.js serverless functions in `/api`.
- AI provider: Groq API for text chat and supported vision analysis; a separate image-editing provider is required for photorealistic roof remodelling.
- Text model default: `openai/gpt-oss-120b`.
- Vision model default: `qwen/qwen3.8-27b`.
- Photorealistic image editing is a separate capability and is not provided by the Groq text/vision endpoints.
- The Groq API key is read only from the private `GROQ_API_KEY` server environment variable. It is never placed in browser code or committed to GitHub.
- Uploaded photos are sent from the browser to the serverless function and then to the AI provider for processing. This project has no database, CRM, login, user accounts, cookies, browser storage, or company-system connection. It does not intentionally retain uploaded photos or send leads to MyRoofersTX. Photos are transmitted to the configured AI provider for processing. Vercel and the AI provider may process limited operational/security logs under their own policies; this is not a zero-retention guarantee.

## Required setup — reuse the existing Garage Supabase project

The text assistant and roof-photo assessment are routed through the existing Garage Supabase project (project ref: `ptluwoeogfkqavhspdjj`). The Groq secret stays in Supabase Edge Function Secrets; it is not copied into Vercel, the browser or GitHub.

1. In the Garage Supabase project, deploy the Edge Function source at `supabase/functions/roofing-ai/index.ts` from the `Josephine-Junior-dev/garage-operations` repository. Function name: `roofing-ai`.
2. Confirm the existing Edge Function secret `GROQ_API_KEY` is present in that Garage project. Do not paste the secret into GitHub or Vercel.
3. In the Vercel project for this Roofing AI repository, add these environment variables:
   - `SUPABASE_URL` = `https://ptluwoeogfkqavhspdjj.supabase.co`
   - `SUPABASE_ANON_KEY` = the Garage project's public publishable/anon key.
4. Redeploy the Vercel project after setting the variables.
5. Test `/api/chat` and `/api/assess` from the Roofing AI website.

The public Supabase key is intended for client/API identification and is not a secret. The Groq key remains server-side in Supabase. This setup reuses the existing Garage project and creates no new Supabase project or database tables.

GitHub Pages can host the static page, but it cannot run the `/api` functions. Deploy this repository to Vercel to activate the backend.

Photorealistic roof image editing still needs a separate image-editing provider and private key. Groq chat/vision does not generate edited roof images. Do not present AI roof replacement previews as live until that provider is connected and tested.

## API endpoints

- `POST /api/chat` — JSON: `{ "message": "..." }`
- `POST /api/assess` — JSON: `{ "image": "data:image/jpeg;base64,...", "concern": "...", "whenSeen": "...", "details": "..." }`
- `POST /api/remodel` — JSON: `{ "image": "data:image/jpeg;base64,...", "markup": "data:image/png;base64,...", "material": "...", "colour": "..." }`

The browser downsizes photos before upload. Server-side endpoints validate input types and sizes. The API key is not exposed to the client.

## Safety and product limitations

- AI roof visualization is a visual concept. Image models can alter details beyond the marked roof area or misrepresent actual manufacturer colours/materials. Do not present the output as an exact construction specification or guarantee.
- Photo assessment can only describe visible image clues. It cannot confirm hidden damage, structural safety, cause, insurance coverage or repair costs. It must not replace an in-person inspection.
- The assistant provides general information, not legal, insurance, engineering or emergency advice.
- This is an early demonstration backend. Before a public production launch, add persistent rate limiting/abuse protection, monitoring, privacy notice and consent, image retention/deletion policy, model/provider cost controls, company-approved content, human handoff and security review.
- No database, CRM, customer records, browser storage, cookies, email, SMS, booking or lead-delivery integration is included.
- API responses are marked no-store. Serverless functions do not write photos, chat transcripts or reports to a database or filesystem.
- No persistent rate limiter is included because that would require shared state; add an edge/WAF provider-level abuse control before public launch.
- Hosting and AI providers can still process operational logs. Do not promise zero retention; review their current data controls and terms before handling real homeowner data.
- Obtain MyRoofersTX's written permission and brand/content approval before integrating or presenting it as an official company service.

This is an independent concept demonstration and does not imply affiliation with or endorsement by MyRoofersTX.


# Roofing AI — Website Integration Kit

This project is an independent, embeddable set of optional roofing website tools:
- AI Roofing Assistant
- Virtual Roof Remodeler
- Preliminary Roof Photo Assessment

## Brand styling

The demonstration uses a restrained dark charcoal/navy base with a warm orange accent, chosen to sit naturally alongside the public MyRoofersTX website. The integration widget supports custom colours so the website owner can approve the final exact brand values.

## Add the widget to a website

After deploying this repository to Vercel, add the following snippet just before the closing `</body>` tag on the customer's website. Replace the app URL with the real Vercel production domain:

```html
<script
  src="https://YOUR-ROOFING-AI-DOMAIN.vercel.app/embed.js"
  data-app-url="https://YOUR-ROOFING-AI-DOMAIN.vercel.app"
  data-label="Roofing AI"
  data-accent="#0754b8"
  data-navy="#101114"
  defer
></script>
```

The script adds a floating button. When a visitor opens it, the full Roofing AI experience loads in a responsive modal. It runs in an isolated iframe and Shadow DOM so its styles do not overwrite the customer's website. The customer can change the button label and colours using the data attributes.

### Integration options

- **Floating widget:** use the snippet above to provide all three tools in one modal.
- **Dedicated page:** link a normal website button to the deployed Roofing AI URL.
- **Page placement:** the customer can place the tools on a dedicated page using an iframe:
  `<iframe src="https://YOUR-ROOFING-AI-DOMAIN.vercel.app/" title="Roofing AI" loading="lazy" style="width:100%;min-height:900px;border:0"></iframe>`

## Important deployment requirements

- Deploy on Vercel; GitHub Pages does not execute the `/api` functions.
- Configure the required private AI provider key as a Vercel environment variable before expecting live AI responses.
- Do not put API keys in this script, in HTML, or in GitHub.
- The host website must permit the widget script and iframe under its Content Security Policy. The host's web developer may need to allow the Vercel domain in `script-src` and `frame-src`.
- The widget does not read the host website's forms, customer records, cookies or database. It does not automatically send leads to the roofing company.
- Obtain written permission before adding it to any third-party website or using company logos, approved copy or customer data.
- AI outputs are preliminary guidance and visual concepts, not professional inspections, repair quotes, or guarantees.

## Privacy and cost controls

The current demo does not save chat transcripts, photos or assessment reports in a database. Uploaded images are sent to the configured AI provider for processing. Hosting and AI providers may process operational/security logs under their own policies. Before public launch, configure provider spending limits and abuse protection, publish a privacy notice, and agree an image retention and consent policy with the website owner.

This is an independent concept demonstration. It is not an official MyRoofersTX service and does not imply affiliation or endorsement.
