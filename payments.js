(function () {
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
    bind("pay5-btn", "cert5");
    bind("pay15-btn", "train15");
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
