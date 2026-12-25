/** Midnight on the Monday of the week that holds `time`, `back` weeks earlier. */
function mondayOf(time, back) {
  const day = new Date(time);
  const sinceMonday = (day.getDay() + 6) % 7;
  // Built from calendar parts, because a week with a clock change is not 168 hours long.
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - sinceMonday - 7 * back);
}

/** Confessions and finished penances for each of the last `weeks` weeks, oldest first. */
export function perWeek(confessions, now, weeks) {
  return Array.from({ length: weeks }, (_, i) => {
    const back = weeks - 1 - i;
    const [start, end] = [mondayOf(now, back), mondayOf(now, back - 1)];
    const during = confessions.filter(({ at }) => at >= start && at < end);
    return {
      start,
      confessed: during.length,
      atoned: during.filter(({ atoned }) => atoned).length,
    };
  });
}
