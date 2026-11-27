// Spotify vuelve aquí tras dar permiso y te enseña el "refresh token" que hay que guardar en Netlify.
export default async (req) => {
  const code = new URL(req.url).searchParams.get("code");
  if (!code) return new Response("Falta el código de Spotify.", { status: 400 });
  const redirect = new URL("/.netlify/functions/spotify-callback", req.url).toString();
  const auth = Buffer.from(process.env.SPOTIFY_CLIENT_ID + ":" + process.env.SPOTIFY_CLIENT_SECRET).toString("base64");
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: "Basic " + auth, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirect })
  });
  const j = await r.json();
  if (!j.refresh_token) return new Response("Spotify no devolvió el token: " + JSON.stringify(j), { status: 500 });
  const html = `<meta charset="utf-8"><body style="font-family:system-ui;padding:24px;max-width:640px">
  <h2>¡Conectado!</h2><p>Copia este texto y pégalo en Netlify como variable <b>SPOTIFY_REFRESH_TOKEN</b>:</p>
  <textarea style="width:100%;height:120px" onclick="this.select()">${j.refresh_token}</textarea>
  <p>Después vuelve a publicar la web (Deploys › Trigger deploy) y cierra esta página.</p></body>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
};
