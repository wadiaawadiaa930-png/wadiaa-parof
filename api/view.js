export default function handler(req, res) {
  // دعم طلبات الإغلاق المؤقت (sendBeacon)
  const action = String(req.query?.action || "").toLowerCase();
  if (action === "close") {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    return res.status(200).json({ ok: true, closed: true });
  }

  // رؤوس منع التخزين المؤقت للجلسة المؤقتة
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  // قراءة المعرّف من أي اسم متوقع في الاستعلام
  const q = req.query || {};
  let fileId = String(q.fileId || q.id || "").trim();

  // استخراج المعرّف من src إذا لم يُمرّر مباشرة
  if (!fileId && q.src) {
    const srcStr = String(q.src).trim();
    const patterns = [
      /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
      /drive\.google\.com\/open\?.*?id=([a-zA-Z0-9_-]+)/,
      /drive\.google\.com\/uc\?.*?id=([a-zA-Z0-9_-]+)/,
      /docs\.google\.com\/(?:document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/,
      /[?&]id=([a-zA-Z0-9_-]+)/
    ];
    for (const re of patterns) {
      const match = srcStr.match(re);
      if (match && match[1]) {
        fileId = match[1];
        break;
      }
    }
  }

  // تنظيف المعرّف والتحقق من صحته
  fileId = fileId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!fileId) {
    return res.status(400).json({ error: "Missing fileId" });
  }

  const previewUrl = `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
  return res.redirect(302, previewUrl);
}
