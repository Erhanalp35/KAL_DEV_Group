const PROJECT_DATE_FORMATTER = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatProjectDate(date: Date) {
  return PROJECT_DATE_FORMATTER.format(date);
}
