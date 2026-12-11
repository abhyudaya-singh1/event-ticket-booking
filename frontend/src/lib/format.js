/** Small formatting helpers shared by the pages. */

export function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const plural = new Intl.PluralRules("en-IN");

/** "1 event" / "3 events", without hardcoding the plural. */
export function pluralize(count, singular, pluralForm = `${singular}s`) {
  return `${count.toLocaleString("en-IN")} ${plural.select(count) === "one" ? singular : pluralForm}`;
}
