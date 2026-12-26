# I froze the crowd’s screen. My test said PASS.

[Play Frame the Flight](https://anthonypaddison.github.io/frame-the-flight/) · [See the spectator view at 0:32](https://youtu.be/nlUVNUXYhRs?t=32) · [Read the check](./verify.cjs#L22-L64)

At a booth, the next player learns the game by watching the person in front of them. What if that player scored 6,000, both screens showed the right final photographs, and the queue missed the most interesting formation?

I made that happen in a disposable copy. I stopped the audience display during Crosswind, the fifth flight, then let it recover. **The test passed.** I had seeded the freeze to see whether I could trust the test.

## Where PyCharm helped

I used OpenAI Codex to build the game and automate six precisely timed shots in Playwright. I ran JetBrains PyCharm 2026.3.2’s command-line inspections on the HTML and test harness. One unresolved call, `pages()`, led me to this assumption.

```js
await press('KeyS');
const w = p.context().pages()[1];
assert.ok(w);
```

The inspection copy lacked the browser test dependencies. PyCharm was reporting a reference it couldn’t resolve. Reading that line showed me that any second page would satisfy the assertion. With Codex I started listening for the popup before pressing S, checked its title, compared the fourth formation with the opening screen and required both final galleries to match. That caught a frozen title and a missing gallery.

## What could still get through?

In a fresh PyCharm inspection of the released test, I reviewed the unresolved `w.on('pageerror', …)` call beside the popup assertion. An open window with no errors can still be showing the previous player’s gallery. The earlier check sampled one flight and closed the popup before the next player started.

Codex helped me replay the same inputs against each deliberately broken copy. I compared the audience’s live picture with a scaled copy of the player canvas at each of the six crossings and the next start. The audience leaderboard has its own layout, so only the picture should match. At the gallery the whole canvas must agree.

| Deliberate fault | [Earlier check](https://github.com/anthonypaddison/frame-the-flight/blob/1e0cd4ae111bdaf7b62ad550555df505ca98db1f/verify.cjs) | Revised check |
|---|---|---|
| Hold the picture during flight five | Passed | Failed at flight five |
| Keep the previous gallery when the next player starts | Passed with the popup already closed | Failed at the next start |
| No fault | Passed | Passed |

## Repeat the experiment

Follow the [test setup](./README.md#reproduction). In separate throwaway copies of `index.html`, replace only the `broadcast()` call inside `draw()` with one of these alternatives per copy. Run each harness beside each copy, then repeat with the original file.

```js
if (!(state === 'play' && round === 4)) broadcast()
if (!(state === 'play' && round === 0 && board.length > 0)) broadcast()
```

The test flags a mismatch when at least 1% of inset pixels differ by more than eight levels in any RGB channel. Both faults changed over 90% on my run. It also caught the original frozen title and missing gallery. The [100 accelerated sessions](./verify.cjs#L78-L89) check score retention and reset after the popup closes. These are sampled browser checks. A brief freeze between samples could still escape. Only someone standing in the queue can tell me whether the score is readable.
