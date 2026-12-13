/**
 * Reseñas de Google para un sitio estático.
 *
 * Se consultan UNA vez, al compilar (`pnpm build`), con la API de Google Places (New).
 * La clave nunca llega al navegador: el HTML final ya trae las reseñas.
 *
 * Variables de entorno (archivo .env o en tu hosting):
 *   GOOGLE_PLACES_API_KEY  Clave de Google Cloud con "Places API (New)" activada
 *   GOOGLE_PLACE_ID        ID de tu Perfil de Empresa en Google (empieza por "ChIJ...")
 *
 * Sin esas variables se usan las reseñas de src/data/reviews.json (vacío por defecto).
 * Las condiciones de Google Maps Platform limitan cuánto tiempo puede guardarse este
 * contenido: vuelve a compilar el sitio al menos una vez al mes para mantenerlo al día.
 */
import fallback from "../data/reviews.json";

export interface Review {
  author: string;
  authorUrl?: string;
  photo?: string;
  rating: number;
  text: string;
  relativeTime?: string;
  publishTime?: string;
  googleUrl?: string;
}

export interface ReviewsData {
  source: "google" | "local";
  rating?: number;
  total?: number;
  mapsUrl?: string;
  writeReviewUrl?: string;
  reviews: Review[];
}

const env = (key: string): string | undefined =>
  (import.meta.env as Record<string, string | undefined>)[key] ?? process.env[key];

export async function getGoogleReviews(): Promise<ReviewsData> {
  const apiKey = env("GOOGLE_PLACES_API_KEY");
  const placeId = env("GOOGLE_PLACE_ID");
  const writeReviewUrl = placeId
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`
    : undefined;

  if (apiKey && placeId) {
    try {
      const res = await fetch(
        `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=es&regionCode=CO`,
        {
          headers: {
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
          },
          signal: AbortSignal.timeout(10_000),
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const place = await res.json();
      console.info(`[reseñas] ${place.reviews?.length ?? 0} reseñas cargadas desde Google`);

      return {
        source: "google",
        rating: place.rating,
        total: place.userRatingCount,
        mapsUrl: place.googleMapsUri,
        writeReviewUrl,
        reviews: (place.reviews ?? []).map((r: any) => ({
          author: r.authorAttribution?.displayName ?? "Usuario de Google",
          authorUrl: r.authorAttribution?.uri,
          photo: r.authorAttribution?.photoUri,
          rating: r.rating ?? 5,
          text: r.text?.text ?? r.originalText?.text ?? "",
          relativeTime: r.relativePublishTimeDescription,
          publishTime: r.publishTime,
          googleUrl: r.googleMapsUri,
        })),
      };
    } catch (err) {
      // El sitio debe compilar aunque Google falle: se usa el respaldo local
      console.warn(`[reseñas] No se pudieron obtener las reseñas de Google: ${(err as Error).message}`);
    }
  }

  const local = fallback as unknown as Omit<ReviewsData, "source">;
  return { ...local, source: "local", writeReviewUrl: local.writeReviewUrl ?? writeReviewUrl };
}
