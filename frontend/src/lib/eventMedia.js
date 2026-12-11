/**
 * Every event needs a picture. Events come from the API without one, so the
 * image is derived from the category, with a deterministic fallback keyed on
 * the event code so an admin-created category still gets a stable picture.
 */
const BY_CATEGORY = {
  concert: "/images/concert.jpg",
  conference: "/images/conference.jpg",
  sports: "/images/sports.jpg",
  theatre: "/images/theatre.jpg",
};

const FALLBACKS = ["/images/indie.jpg", "/images/hero.jpg", "/images/concert.jpg"];

export function eventImage(event) {
  const byCategory = BY_CATEGORY[String(event?.category ?? "").toLowerCase()];
  if (byCategory) return byCategory;

  let hash = 0;
  for (const character of String(event?.code ?? "")) {
    hash = (hash * 31 + character.charCodeAt(0)) % 9973;
  }
  return FALLBACKS[hash % FALLBACKS.length];
}
