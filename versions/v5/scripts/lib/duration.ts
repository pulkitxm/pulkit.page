const zone = "Asia/Kolkata";

function parts(date: Date): [number, number, number] {
  const values = new Intl.DateTimeFormat("en-CA", {
    day: "numeric",
    month: "numeric",
    timeZone: zone,
    year: "numeric",
  }).formatToParts(date);
  const pick = (type: string) => Number(values.find((part) => part.type === type)?.value ?? 0);
  return [pick("year"), pick("month") - 1, pick("day")];
}

function daysIn(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function unit(count: number, label: string): string {
  return `${count} ${label}${count > 1 ? "s" : ""}`;
}

function months(start: Date, end: Date): number {
  const [startYear, startMonth, startDay] = parts(start);
  const [endYear, endMonth, endDay] = parts(end);
  let total = (endYear - startYear) * 12 + endMonth - startMonth;
  const last = daysIn(endYear, endMonth);
  if (endDay < startDay) {
    if (!(startDay > last && endDay >= last)) {
      total -= 1;
    }
  } else if ((endDay - startDay) / last >= 0.75) {
    total += 1;
  }
  return Math.max(total, 0);
}

function formatDuration(start: Date, end: Date): string {
  const total = months(start, end);
  if (total > 0) {
    if (total >= 12) {
      const years = Math.floor(total / 12);
      const rest = total % 12;
      return rest > 0 ? `${unit(years, "year")} ${unit(rest, "month")}` : unit(years, "year");
    }
    return unit(total, "month");
  }
  return unit(Math.max(Math.floor((end.getTime() - start.getTime()) / 864e5), 0), "day");
}

export function initDurations(): void {
  for (const element of document.querySelectorAll<HTMLElement>("[data-duration-start]")) {
    const start = new Date(`${element.dataset.durationStart}T00:00:00+05:30`);
    const label = element.dataset.durationLabel ?? "";
    element.textContent = `${label} (${formatDuration(start, new Date())})`;
  }
}
