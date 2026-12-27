import { row, steps } from "../../lib/patterns.ts";
import { type Sketch, short } from "../../lib/sketch.ts";
import { theme } from "../../lib/theme.ts";

function services(s: Sketch, state: string, note: string, level: 0 | 2 | 4): void {
  const from = s.box(0, 0, 160, 76, "Service A");
  const breaker = s.box(250, 0, 180, 76, state, { note, level });
  const to = s.box(520, 0, 160, 76, "Service B", { faded: level === 0 });
  s.wire(from.port("right"), breaker.port("left"), { hot: true });
  if (level === 0) {
    s.path([breaker.port("right"), to.port("left")], theme.soft, { broken: true });
  } else {
    s.wire(breaker.port("right"), to.port("left"), { hot: true, run: level === 2 });
  }
}

export const circuitInline = short({
  closed(s) {
    services(s, "Closed", "every call", 4);
  },
  open(s) {
    services(s, "Open", "fails at once", 0);
  },
  "half-open"(s) {
    services(s, "Half-open", "a few test calls", 2);
  },
  "slow-without"(s) {
    steps(s, [
      "Surge pricing is slow",
      "The ride service waits and times out",
      "The gateway waits and times out",
      "After 30 seconds, the user sees an error",
    ]);
  },
  "slow-with"(s) {
    steps(s, [
      "Surge pricing is slow",
      "The circuit opens after a few failures",
      "The ride service gets an instant no",
      "It uses the base fare, without surge",
      "The ride is booked in 200 ms",
    ]);
  },
  "query-per-call"(s) {
    row(s, [
      { label: "Request" },
      { label: "Query", note: "circuit DB", level: 5 },
      { label: "Call", note: "the service" },
    ]);
    s.note(340, 116, "Every request pays for the query in the middle");
  },
});
