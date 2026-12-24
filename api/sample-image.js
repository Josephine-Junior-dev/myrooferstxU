const SOURCES = [
  "https://lirp.cdn-website.com/a27c2270/dms3rep/multi/opt/Dallas%2BRoofing%2BContractor-1920w.png",
  "https://irp.cdn-website.com/a27c2270/dms3rep/multi/opt/Best-Residential-Roofing-Company-Dallas-Texas-397w.png",
  "https://irp.cdn-website.com/a27c2270/dms3rep/multi/opt/Best%2BCommercial%2BRoofing%2BCompany%2BDallas%2BTexas-398w.png"
];

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end("Method not allowed");
  }
  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id < 0 || id >= SOURCES.length) {
    return res.status(404).end("Sample image not found");
  }
  try {
    const upstream = await fetch(SOURCES[id], {
      headers: { "User-Agent": "RoofingAI-Demo/1.0" }
    });
    if (!upstream.ok) return res.status(502).end("Sample image temporarily unavailable");
    const type = upstream.headers.get("content-type") || "image/png";
    if (!type.startsWith("image/")) return res.status(502).end("Invalid sample image");
    const bytes = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", type);
    res.setHeader("Content-Length", bytes.length);
    res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).send(bytes);
  } catch (_error) {
    return res.status(502).end("Could not load sample image");
  }
};
