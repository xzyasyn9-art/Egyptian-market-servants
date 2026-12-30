import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: true, methods: ["GET","POST"], allowedHeaders: ["Content-Type"] }));
app.use(express.json({ limit: "32kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false }));

app.get("/health", (_req,res) => res.json({ ok: true, service: "AL-KHTAM API" }));

app.post("/api/chat", async (req,res) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 4000) return res.status(400).json({ error: "الرسالة مطلوبة وبحد أقصى 4000 حرف." });
    const key = process.env.GROQ_API_KEY;
    if (!key) return res.status(503).json({ error: "مفتاح الذكاء الاصطناعي غير مضبوط على الخادم." });
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "أنت مساعد تطبيق الختام. أجب بالعربية بوضوح. لا تدّعِ أن صورة الختم تثبت أصالة المستند، ولا تساعد في تقليد أختام جهات أو أشخاص دون تصريح. اشرح أن التحقق الموثوق يحتاج توقيعًا رقميًا ومفتاحًا محفوظًا بأمان." },
          { role: "user", content: message }
        ],
        temperature: 0.4,
        max_tokens: 700
      })
    });
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({ error: payload?.error?.message || "تعذر على مزود الذكاء الاصطناعي معالجة الطلب." });
    res.json({ reply: payload.choices?.[0]?.message?.content || "لم تصل إجابة." });
  } catch {
    res.status(500).json({ error: "حدث خطأ داخلي في الخادم." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => console.log(`AL-KHTAM API listening on ${port}`));
