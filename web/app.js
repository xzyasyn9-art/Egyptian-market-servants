const $ = (id) => document.getElementById(id);
$("ask").addEventListener("click", async () => {
  const prompt = $("prompt").value.trim();
  if (!prompt) { $("answer").textContent = "اكتب سؤالك أولاً."; return; }
  $("ask").disabled = true; $("ask").textContent = "جارٍ الاتصال...";
  $("answer").textContent = "يتم إرسال السؤال إلى الخادم...";
  try {
    const base = window.AL_KHTAM_CONFIG?.API_BASE_URL || "";
    const res = await fetch(base + "/api/chat", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({message: prompt})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "تعذر الاتصال بالخادم");
    $("answer").textContent = data.reply || "لم تصل إجابة.";
  } catch (e) { $("answer").textContent = "تعذر الاتصال: " + e.message + "\nتأكد من نشر السيرفر وضبط رابط API_BASE_URL."; }
  finally { $("ask").disabled = false; $("ask").textContent = "إرسال للمساعد"; }
});
$("hash").addEventListener("click", async () => {
  const f = $("file").files[0];
  if (!f) { $("digest").textContent = "اختر ملفًا أولاً."; return; }
  $("digest").textContent = "جارٍ حساب البصمة...";
  const bytes = await f.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  $("digest").textContent = [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");
});
