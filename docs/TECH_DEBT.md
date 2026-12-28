# Technical debt

## Gallery reversal timing in browser CI

On 2026-12-28, the [first analytics PR run](https://github.com/jayadityadev/portfolio/actions/runs/52235165735/attempts/1) sampled an animation endpoint in the gallery reversal test on Chromium and WebKit. The rerun passed all 123 tests without changes. A local baseline run passed 24 repeated checks across the three engines. If this recurs, investigate the four-frame sampling assumption in `tests/motion.spec.ts`.
