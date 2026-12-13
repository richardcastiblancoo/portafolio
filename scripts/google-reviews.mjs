// Ayudante para conectar las reseñas de Google.
//
//   pnpm resenas:buscar "Nombre de tu negocio Santa Marta"   → muestra el Place ID
//   pnpm resenas:probar                                      → comprueba clave + Place ID
//
// Lee GOOGLE_PLACES_API_KEY y GOOGLE_PLACE_ID del archivo .env
const key = process.env.GOOGLE_PLACES_API_KEY;
const placeId = process.env.GOOGLE_PLACE_ID;
const [mode, ...rest] = process.argv.slice(2);

if (!key) {
  console.error("✗ Falta GOOGLE_PLACES_API_KEY en el archivo .env (copia .env.example como .env).");
  process.exit(1);
}

async function call(url, init, fields) {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": fields, ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`✗ Google respondió ${res.status}: ${body?.error?.message ?? res.statusText}`);
    if (res.status === 403) console.error("  Revisa que 'Places API (New)' esté activada y que la clave permita usarla.");
    process.exit(1);
  }
  return body;
}

if (mode === "buscar") {
  const textQuery = rest.join(" ").trim();
  if (!textQuery) {
    console.error('Uso: pnpm resenas:buscar "Nombre de tu negocio ciudad"');
    process.exit(1);
  }
  const { places = [] } = await call(
    "https://places.googleapis.com/v1/places:searchText",
    { method: "POST", body: JSON.stringify({ textQuery, languageCode: "es", includePureServiceAreaBusinesses: true }) },
    "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount",
  );
  if (!places.length) console.log("No se encontraron negocios con ese nombre. Prueba con el nombre exacto de tu perfil de Google.");
  for (const p of places) {
    console.log(`\n${p.displayName?.text}  —  ${p.formattedAddress ?? "área de servicio (sin dirección pública)"}`);
    console.log(`  Reseñas: ${p.userRatingCount ?? 0}  Calificación: ${p.rating ?? "-"}`);
    console.log(`  GOOGLE_PLACE_ID=${p.id}`);
  }
  console.log("\nCopia la línea GOOGLE_PLACE_ID=... de tu negocio en el archivo .env");
} else if (mode === "probar") {
  if (!placeId) {
    console.error('✗ Falta GOOGLE_PLACE_ID en .env. Búscalo con: pnpm resenas:buscar "tu negocio"');
    process.exit(1);
  }
  const place = await call(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=es`,
    {},
    "displayName,rating,userRatingCount,reviews",
  );
  console.log(`✓ Conectado a "${place.displayName?.text}"`);
  console.log(`  Calificación: ${place.rating ?? "-"} (${place.userRatingCount ?? 0} reseñas en total)`);
  console.log(`  Reseñas que se mostrarán en el sitio: ${place.reviews?.length ?? 0} (Google entrega máximo 5)`);
  console.log("\nAhora ejecuta: pnpm build");
} else {
  console.log('Uso:\n  pnpm resenas:buscar "Nombre de tu negocio ciudad"\n  pnpm resenas:probar');
}
