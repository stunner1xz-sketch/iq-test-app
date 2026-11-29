(function () {
  const $ = (s) => document.querySelector(s);
  const setText = (s, t) => { const e = $(s); if (e) e.textContent = t; };

  function fixWording() {
    document.title = "The 20-Question IQ Challenge";
    setText("#start-screen .badge", "Fun IQ Challenge");
    setText("#start-screen h2", "The 20-Question IQ Challenge");
    setText("#paywall-screen > p", "Unlock your exact score, your score category, and a downloadable certificate, or add our 14-Day Cognitive Training Program:");
    setText("#pay5-btn", "Unlock Score + Certificate — $5");
    setText("#pay15-btn", "Unlock Score + Certificate + Brain Training — $15");
    const b = $("#paywall-screen .blur");
    if (b) {
      b.textContent = "Hidden until unlocked";
      b.classList.remove("blur");
      b.style.cssText = "font-size:20px;font-weight:700;color:#38bdf8";
    }
    const card = $(".card");
    if (card) {
      const p = document.createElement("p");
      p.style.cssText = "font-size:11px;color:#64748b;text-align:center;margin:14px 0 0";
      p.textContent = "Fun IQ-style quiz for entertainment. Not a clinical or professional assessment.";
      card.appendChild(p);
    }
  }

  const origShow = window.showUnlockedScreen;
  window.showUnlockedScreen = function (n, i, t) {
    origShow(n, i, t);
    setText("#result-screen .badge", "Your Result");
    setText("#result-screen .blur-box > div:first-child", "YOUR IQ SCORE");
    setText("#cert-btn", "Download Certificate");
  };

  function makeCert() {
    const canvas = $("#cert-canvas"), ctx = canvas.getContext("2d");
    const name = localStorage.getItem("iq_name") || "Candidate";
    const iq = localStorage.getItem("iq_score") || "124";
    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const id = "IQ-" + Math.floor(100000 + Math.random() * 900000);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1200, 850);
    ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 18; ctx.strokeRect(30, 30, 1140, 790);
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 6; ctx.strokeRect(52, 52, 1096, 746);
    ctx.textAlign = "center";
    const t = (txt, y, font, color) => { ctx.fillStyle = color; ctx.font = font; ctx.fillText(txt, 600, y); };
    t("IQ CHALLENGE CERTIFICATE", 150, "bold 24px sans-serif", "#d97706");
    t("CERTIFICATE OF ACHIEVEMENT", 230, "bold 56px sans-serif", "#0f172a");
    t("This certificate is proudly awarded to", 320, "28px sans-serif", "#475569");
    t(name.toUpperCase(), 410, "bold 54px sans-serif", "#1e3a8a");
    t("for completing the 20-question IQ Challenge with an estimated score of", 490, "26px sans-serif", "#475569");
    t("IQ " + iq, 595, "bold 76px sans-serif", "#d97706");
    ctx.fillStyle = "#64748b"; ctx.font = "22px sans-serif";
    ctx.textAlign = "left"; ctx.fillText("Date Issued: " + date, 110, 730);
    ctx.textAlign = "right"; ctx.fillText("Certificate ID: " + id, 1090, 730);
    ctx.textAlign = "center"; ctx.font = "18px sans-serif";
    ctx.fillText("For entertainment purposes only. Not a clinical or professional assessment.", 600, 775);
    const link = document.createElement("a");
    link.download = name.replace(/\s+/g, "_") + "_IQ_Certificate.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function bind(id, plan) {
    const old = document.getElementById(id);
    if (!old) return;
    const b = old.cloneNode(true);
    old.parentNode.replaceChild(b, old);
    b.addEventListener("click", async () => {
      const label = b.innerText;
      b.disabled = true;
      b.innerText = "Opening secure checkout...";
      try {
        const r = await fetch("/api/checkout?plan=" + plan, { method: "POST" });
        const d = await r.json();
        if (!d.url) throw new Error("no url");
        window.location.href = d.url;
      } catch (e) {
        alert("Could not start checkout. Please try again.");
        b.disabled = false;
        b.innerText = label;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    fixWording();
    bind("pay5-btn", "cert5");
    bind("pay15-btn", "train15");
    const cb = $("#cert-btn");
    if (cb) {
      const c = cb.cloneNode(true);
      cb.parentNode.replaceChild(c, cb);
      c.addEventListener("click", makeCert);
    }
    const id = new URLSearchParams(window.location.search).get("checkout_id");
    if (!id) return;
    try {
      const r = await fetch("/api/verify?checkout_id=" + encodeURIComponent(id));
      const d = await r.json();
      if (d.paid) {
        showUnlockedScreen(
          localStorage.getItem("iq_name") || "Candidate",
          parseInt(localStorage.getItem("iq_score") || "124"),
          d.plan === "train15"
        );
      } else {
        alert("Payment not confirmed yet. If you paid, wait a minute and refresh.");
      }
    } catch (e) {}
  });
})();
