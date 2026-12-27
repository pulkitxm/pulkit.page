import { pairs } from "../../lib/patterns.ts";
import { short } from "../../lib/sketch.ts";
import type { Level } from "../../lib/theme.ts";

export const balancersInline = short({
  "between-services"(s) {
    const order = s.box(0, 65, 150, 72, "Order");
    const balancer = s.box(240, 65, 170, 72, "Balancer", { note: "payments", level: 3 });
    const servers = [1, 2, 3].map((server, index) =>
      s.box(500, index * 70, 180, 62, `Payment ${server}`),
    );
    s.wire(order.port("right"), balancer.port("left"), { hot: true });
    s.fan(balancer, "right", servers, []);
  },
  "hash-examples"(s) {
    const users: { id: number; rest: number; level: Level }[] = [
      { id: 123, rest: 1, level: 5 },
      { id: 456, rest: 0, level: 3 },
      { id: 789, rest: 2, level: 2 },
    ];
    for (const [index, { id, rest, level }] of users.entries()) {
      const y = index * 78;
      const user = s.pill(0, y, 170, `User ${id}`);
      const hash = s.box(245, y, 190, 56, `hash % 3 = ${rest}`);
      const server = s.box(510, y, 170, 56, `Server ${rest + 1}`, { level });
      s.wire(user.port("right"), hash.port("left"));
      s.wire(hash.port("right"), server.port("left"), { hot: true });
    }
    s.note(340, 244, "Ask again later and the answer is the same");
  },
  "path-routing"(s) {
    pairs(
      s,
      (["users", "orders", "products"] as const).map(
        (name) =>
          [
            { label: `/api/${name}/*` },
            { label: `${name[0]?.toUpperCase()}${name.slice(1)}` },
          ] as const,
      ),
    );
  },
});
