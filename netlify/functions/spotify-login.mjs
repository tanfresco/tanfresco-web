// Paso único: abre /.netlify/functions/spotify-login para dar permiso a la web a leer tu Spotify.
export default async (req) => {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const redirect = new URL("/.netlify/functions/spotify-callback", req.url).toString();
  const u = new URL("https://accounts.spotify.com/authorize");
  u.search = new URLSearchParams({
    client_id: id, response_type: "code", redirect_uri: redirect,
    scope: "user-top-read playlist-read-private"
  });
  return Response.redirect(u.toString(), 302);
};
