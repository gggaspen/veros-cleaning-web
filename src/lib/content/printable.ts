/** Sample value as plain text: "days: Sa, opens: 09:00, closes: 15:00". */
function plain(value: unknown): string {
  if (Array.isArray(value)) return value.map(plain).join(", ");
  if (value !== null && typeof value === "object")
    return Object.entries(value)
      .filter(([, item]) => item !== "")
      .map(([key, item]) => `${key}: ${plain(item)}`)
      .join(", ");
  return String(value);
}

/** An email address in the HTML is a gift for scrapers, and the tests look for it in dist/. */
export function printable(sample: unknown): string {
  const text = plain(sample);
  return text.includes("@") ? "(not shown: it is an email address)" : text;
}
