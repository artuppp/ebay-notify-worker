/**
 * eBay Marketplace Account Deletion — endpoint de verificación
 * Cloudflare Worker gratuito. URL: https://ebay-notify.TU-SUBDOMINIO.workers.dev
 *
 * Variables/Secrets requeridos (Settings → Variables and Secrets del Worker):
 *   VERIFY_TOKEN     (secret)   — tu verification token de 64 caracteres
 *   PUBLIC_ENDPOINT  (plain)    — la URL EXACTA guardada en eBay, SIN barra final
 *                                  (p. ej. https://ebay-notify.tu-subdominio.workers.dev)
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const code = url.searchParams.get("challenge_code");

    // El endpoint EXACTO tal y como se guarda en eBay (SIN barra final)
    // Se lee de env.PUBLIC_ENDPOINT (variable en wrangler.toml o dashboard)
    const ENDPOINT = env.PUBLIC_ENDPOINT || new URL(request.url).origin;

    // Si no hay challenge_code, respuesta de vida (para probar manualmente)
    if (!code) {
      return new Response(JSON.stringify({ status: "ebay-notify-worker alive" }), {
        headers: { "content-type": "application/json" },
      });
    }

    // Token SIEMPRE desde env (secret de Cloudflare o variable de entorno en wrangler.toml)
    const token = env.VERIFY_TOKEN;
    if (!token) {
      return new Response(JSON.stringify({ error: "VERIFY_TOKEN no configurado" }), {
        status: 500,
        headers: { "content-type": "application/json" },
      });
    }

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
