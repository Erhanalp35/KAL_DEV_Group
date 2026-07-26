const teamDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatTeamDate(value: Date) {
  return teamDateFormatter.format(value);
}

