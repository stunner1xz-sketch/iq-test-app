const BASE = () =>
  process.env.POLAR_SERVER === "sandbox"
    ? "https://sandbox-api.polar.sh"
    : "https://api.polar.sh";

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const products = {
    cert5: process.env.POLAR_PRODUCT_CERT,
    train15: process.env.POLAR_PRODUCT_TRAIN,
  };
  const plan = req.query.plan;
  if (!products[plan]) return res.status(400).json({ error: "Unknown plan" });
  try {
    const r = await fetch(BASE() + "/v1/checkouts/", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.POLAR_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        products: [products[plan]],
        success_url: "https://" + req.headers.host + "/?checkout_id={CHECKOUT_ID}",
      }),
    });
    const d = await r.json();
    if (!r.ok || !d.url) return res.status(502).json({ error: "Checkout failed" });
    return res.status(200).json({ url: d.url });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
};
