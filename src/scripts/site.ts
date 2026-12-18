/** Every page: header, reveal, pointer effects, counters and the sky. */
import { startCounters } from "./features/counter";
import { startHeader } from "./features/header";
import { startPointerEffects } from "./features/pointer";
import { startReveal } from "./features/reveal";
import { startSky } from "./features/sky";

const starters: ReadonlyArray<[string, () => void]> = [
  ["header", startHeader],
  ["reveal", startReveal],
  ["pointer", startPointerEffects],
  ["counters", startCounters],
  ["sky", startSky],
];

for (const [name, start] of starters) {
  try {
    start();
  } catch (error) {
    console.error(`[celeste] ${name} failed to start`, error);
  }
}
