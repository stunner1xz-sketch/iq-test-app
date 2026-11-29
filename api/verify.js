const BASE = () =>
  process.env.POLAR_SERVER === "sandbox"
    ? "https://sandbox-api.polar.sh"
    : "https://api.polar.sh";

module.exports = async (req, res) => {
  const id = String(req.query.checkout_id || "");
  if (!/^[0-9a-fA-F-]{36}$/.test(id)) return res.status(400).json({ paid: false });
  try {
    const r = await fetch(BASE() + "/v1/checkouts/" + id, {
      headers: { Authorization: "Bearer " + process.env.POLAR_TOKEN },
    });
    if (!r.ok) return res.status(200).json({ paid: false });
    const d = await r.json();
    if (d.status !== "succeeded") return res.status(200).json({ paid: false });
    const plan = d.product_id === process.env.POLAR_PRODUCT_TRAIN ? "train15"
               : d.product_id === process.env.POLAR_PRODUCT_CERT ? "cert5" : null;
    return res.status(200).json({ paid: !!plan, plan });
  } catch (e) {
    return res.status(200).json({ paid: false });
  }
};
