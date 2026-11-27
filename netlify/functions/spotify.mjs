// Devuelve la playlist "freskito" más reciente y tus artistas más escuchados. La web lo pide al cargar.
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
export default async () => {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: sec, SPOTIFY_REFRESH_TOKEN: rt } = process.env;
  if (!id || !sec || !rt) return json({ error: "sin configurar" }, 503);
  const t = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(id + ":" + sec).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: rt })
  }).then(r => r.json());
  if (!t.access_token) return json({ error: "token" }, 502);
  const H = { Authorization: "Bearer " + t.access_token };
  const [pl, top] = await Promise.all([
    fetch("https://api.spotify.com/v1/me/playlists?limit=50", { headers: H }).then(r => r.json()),
    fetch("https://api.spotify.com/v1/me/top/artists?limit=12&time_range=medium_term", { headers: H }).then(r => r.json())
  ]);
  // Las playlists vienen de más nueva a más antigua; cogemos la primera que tenga "freskito" en el nombre.
  const fresk = (pl.items || []).find(p => /freskito/i.test(p.name || ""));
  return json({
    playlist: fresk ? { id: fresk.id, name: fresk.name } : null,
    artists: (top.items || []).map(a => ({ name: a.name, url: a.external_urls?.spotify }))
  });
};
