# Summary — Corgi Astronaut Slurping Ramen in Zero Gravity

Brief (make.fun bounty, verified free by parent 2026-12-23): build a
program that writes ONE PNG image — a corgi astronaut slurping ramen in
zero gravity. $2.05, closes 23 Dec 2026 23:45 WIB, free entry. Program
harness: `node main.ts` writes `entry.png` to `MAKEFUN_OUTPUT_DIR`
(default `/output`), deterministic, no network. Image gate: ≤1024×1024,
≤1 MiB.

## Candidates (scored /100)

Criteria: brief coverage (corgi + astronaut + ramen + zero-G) 30,
thumbnail readability 25, cuteness/character 25, single-frame clarity
10, visual craft potential 10.

| # | Concept | Score |
|---|---------|-------|
| 1 | Big corgi face in a bubble helmet slurping a chopstick-lifted noodle bundle from a red bowl, toppings and broth droplets drifting, Earth in a round window, boots kicked up | 93 |
| 2 | Corgi chasing a floating ramen bowl across the cabin, noodles trailing like a comet | 86 |
| 3 | Corgi floating upside down, bowl stuck to helmet glass, noodles everywhere | 82 |
| 4 | Corgi at a tiny space-station ramen counter, robot chef serving | 78 |
| 5 | Wide shot: tiny corgi on a spacewalk tether, ramen bowl bigger than him | 74 |
| 6 | Corgi portrait only, noodle strand spelling a heart | 70 |

## Champion (#1, 93/100)

Everything the brief names is big and central: pointy corgi ears inside
a glass bubble helmet, a noodle bundle running bowl → chopsticks →
mouth in one readable strand, and zero gravity told by the drifting
egg, shrimp, peas, broth droplets, stray noodle loops and kicked-up
boots. Earth in a riveted round window plus a cratered moon set the
orbit scene with no text. Flat cartoon shapes with chunky outlines keep
it legible as a thumbnail. Drawn procedurally in `main.ts` (seeded
starfield, stdlib zlib PNG encoder, no embedded image or base64);
1024×1024, ~42 KB. Local grade 93/100; verified by rendering and
viewing the PNG, then fixing the neck ring / chest panel overlap, a
paw hidden under the bowl rim, and stray elements crossing the Earth
window.
