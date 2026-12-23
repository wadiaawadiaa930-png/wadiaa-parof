export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const { action, id, fileId } = req.query || {};

  if (action === "close") {
    return res.status(200).json({ ok: true, closed: true });
  }

  const targetId = fileId || id;
  if (!targetId) {
    return res.status(400).json({ error: "Missing fileId" });
  }

  const cleanId = String(targetId).replace(/[^a-zA-Z0-9_-]/g, "");
  const previewUrl = `https://drive.google.com/file/d/${cleanId}/preview`;

  return res.redirect(302, previewUrl);
}
