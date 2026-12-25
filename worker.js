/**
 * eBay Marketplace Account Deletion — endpoint de verificación
 * Cloudflare Worker gratuito. URL: https://ebay-notify.TU-SUBDOMINIO.workers.dev
 *
 * Configura el token como SECRETO en el Worker (Settings → Variables and Secrets):
 *   Nombre: VERIFY_TOKEN
 *   Valor:  <tu verification token de 64 caracteres>
 * (El worker lo lee con env.VERIFY_TOKEN; si no existe, usa el de abajo como fallback.)
 */

const FALLBACK_TOKEN = "***"; // <- cámbialo por tu token de 64 chars si no usas secreto

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const code = url.searchParams.get("challenge_code");

    // El endpoint EXACTO tal y como se guarda en eBay (SIN barra final)
    const ENDPOINT = "https://ebay-notify.TU-SUBDOMINIO.workers.dev";

    // Si no hay challenge_code, respuesta de vida (para probar manualmente)
    if (!code) {
      return new Response(JSON.stringify({ status: "ebay-notify-worker alive" }), {
        headers: { "content-type": "application/json" },
      });
    }

    // Token: usa el secreto VERIFY_TOKEN si existe, si no el fallback
    const token = (typeof env !== "undefined" && env.VERIFY_TOKEN) || FALLBACK_TOKEN;

    // sha256(challengeCode + verificationToken + endpoint) — orden exacto que exige eBay
    const data = new TextEncoder().encode(code + token + ENDPOINT);
    const digest = await crypto.subtle.digest("SHA-256", data);
    const hash = [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return new Response(JSON.stringify({ challengeResponse: hash }), {
      headers: { "content-type": "application/json" },
    });
  },
};
