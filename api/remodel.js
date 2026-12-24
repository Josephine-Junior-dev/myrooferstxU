// Paid generative image editing was deliberately removed to keep this demo free.
// The visualizer now creates a local browser-based roof-finish concept instead.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  return res.status(410).json({
    error: "Paid AI image generation is disabled. Use the free in-browser roof-finish preview."
  });
};
