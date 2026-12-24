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
- Text model default: `llama-3.3-70b-versatile`.
- Vision model default: `meta-llama/llama-4-scout-17b-16e-instruct`.
- Photorealistic image editing is a separate capability and is not provided by the Groq text/vision endpoints.
- The Groq API key is read only from the private `GROQ_API_KEY` server environment variable. It is never placed in browser code or committed to GitHub.
- Uploaded photos are sent from the browser to the serverless function and then to the AI provider for processing. This project has no database, CRM, login, user accounts, cookies, browser storage, or company-system connection. It does not intentionally retain uploaded photos or send leads to MyRoofersTX. Photos are transmitted to the configured AI provider for processing. Vercel and the AI provider may process limited operational/security logs under their own policies; this is not a zero-retention guarantee.

## Required setup to activate Groq text and vision AI

**GitHub Pages can host the static page, but it cannot run these `/api` functions. Deploy this repository to Vercel to activate AI.**

1. Sign in to Vercel and import `Josephine-Junior-dev/myrooferstxU`.
2. Keep the project root as the repository root. Vercel detects the `api/*.js` serverless functions.
3. In Vercel Project → Settings → Environment Variables, add:
   - Name: `OPENAI_API_KEY`
   - Value: your OpenAI API key from the OpenAI developer platform.
   - Apply to Preview and Production as appropriate.
4. Optionally set `GROQ_TEXT_MODEL` and `GROQ_VISION_MODEL` to supported models available in your Groq account.
5. Redeploy after adding environment variables.
6. Test all three functions on the Vercel domain:
   - `/api/chat`
   - `/api/assess`
   - `/api/remodel`

Important: Groq can power the roofing chat and supported photo understanding, but it does not create or edit photorealistic images. The roof visualizer's image-generation step therefore still needs a separate image-editing provider and private key. The existing `/api/remodel` endpoint is not activated by `GROQ_API_KEY`. Do not present AI roof replacement previews as live until that separate provider is connected and tested.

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
  data-accent="#e56f2e"
  data-navy="#172f3b"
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
