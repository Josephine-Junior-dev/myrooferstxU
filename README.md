# Roofing AI — Independent Feature Demonstration

An independent concept project with three optional homeowner-facing website upgrades. It does not replace or connect to MyRoofersTX's private database or systems.

## Three features

1. **Virtual Roof Remodeler** — homeowner uploads a photo, marks the roof perimeter, selects a material/colour, and sends the original image plus a marked-area guide to GPT Image for a photorealistic edit.
2. **AI Roofing Assistant** — live AI answers common roofing questions through a private server-side API.
3. **AI Roof Photo Assessment** — live vision model examines the uploaded photo and produces a cautious preliminary report with visible observations, uncertainty and safe next steps.

## Deployment architecture

- Frontend: static HTML/CSS/JavaScript.
- Backend: Vercel Node.js serverless functions in `/api`.
- AI provider: OpenAI API.
- Text and photo reasoning model default: `gpt-6-luna`.
- Roof photo editing model: `gpt-image-2.6-sunburst`.
- The OpenAI API key is read only from a server environment variable. It is never placed in browser code or committed to GitHub.
- Uploaded photos are sent from the browser to the serverless function and then to the AI provider for processing. This project has no database, CRM, login, user accounts, cookies, browser storage, or company-system connection. It does not intentionally retain uploaded photos or send leads to MyRoofersTX. Photos are transmitted to the configured AI provider for processing. Vercel and the AI provider may process limited operational/security logs under their own policies; this is not a zero-retention guarantee.

## Required setup to activate live AI

**GitHub Pages can host the static page, but it cannot run these `/api` functions. Deploy this repository to Vercel to activate AI.**

1. Sign in to Vercel and import `Josephine-Junior-dev/myrooferstxU`.
2. Keep the project root as the repository root. Vercel detects the `api/*.js` serverless functions.
3. In Vercel Project → Settings → Environment Variables, add:
   - Name: `OPENAI_API_KEY`
   - Value: your OpenAI API key from the OpenAI developer platform.
   - Apply to Preview and Production as appropriate.
4. Optionally add `OPENAI_TEXT_MODEL=gpt-6-luna` and `OPENAI_VISION_MODEL=gpt-6-luna` if you want to explicitly set the reasoning model.
5. Redeploy after adding environment variables.
6. Test all three functions on the Vercel domain:
   - `/api/chat`
   - `/api/assess`
   - `/api/remodel`

The image editing model may require API organization verification and billing access. The visualizer sends the original photo and a second marked guide image to the image-editing API; the model uses both as visual references, so the boundary is guidance rather than a guaranteed pixel mask. OpenAI API usage is billed separately from a ChatGPT subscription. Image edits can cost materially more than text chat; set provider usage limits and monitor usage before sharing a public link.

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
