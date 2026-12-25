# ebay-notify-worker

Cloudflare Worker gratuito que sirve como **endpoint de verificación** para las notificaciones de *Marketplace User Account Deletion* de eBay (requisito obligatorio para aplicaciones de eBay Developers Program).

## Qué hace

eBay envía un `GET /?challenge_code=<code>` al endpoint y espera una respuesta JSON:

```json
{"challengeResponse": "<sha256(challengeCode + verificationToken + endpoint)>"}
```

con `Content-Type: application/json`. El hash se calcula en el orden exacto: `challengeCode + verificationToken + endpoint`. El endpoint debe ser la URL **exacta** guardada en eBay (sin barra final).

## Despliegue (2 minutos)

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Create Worker** (p. ej. nombre `ebay-notify`).
2. Borra el código de ejemplo y pega el contenido de [`worker.js`](./worker.js).
3. Edita `wrangler.toml` → cambia `PUBLIC_ENDPOINT` por la URL pública del Worker (p. ej. `https://ebay-notify.tu-subdominio.workers.dev`), **sin barra final**.
4. **Settings → Variables and Secrets** del Worker → añade:
   - `VERIFY_TOKEN` (**Encrypt/Secret**) → tu verification token de 64 caracteres (genera uno con `python3 -c "import secrets; print(secrets.token_hex(32))"`)
   - `PUBLIC_ENDPOINT` (**Text/Plain**) → la misma URL del paso 3 (el worker la usa para el hash)
5. **Deploy**.

## Verificación manual

```bash
curl "https://ebay-notify.tu-subdominio.workers.dev/"                      # → {"status":"ebay-notify-worker alive"}
curl "https://ebay-notify.tu-subdominio.workers.dev/?challenge_code=test"  # → {"challengeResponse":"<hash>"}
```

## Registro en eBay

1. Developer Portal → **Application Keys** → **Notifications** de tu App ID.
2. Selecciona **Marketplace Account Deletion** como Event Notification Delivery Method.
3. Email de alertas → Save.
4. **Notification Endpoint** = URL del Worker (sin barra final) → Save (esto dispara la validación del challenge).
5. **Verification token** = el mismo token del Worker → Save.
6. Si la validación pasa, usa **Send Test Notification** para comprobar el POST.

## Notas

- Gratis para siempre (límite 100.000 peticiones/día — de sobra).
- La URL `.workers.dev` es permanente: no caduca ni cambia.
- Alternativa descartada: servidor local + túnel cloudflared (URL temporal, frágil). Ver historial en el workspace.

## Licencia

MIT
