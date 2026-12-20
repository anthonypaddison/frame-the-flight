# I froze the crowd’s screen. My test said PASS.

[Play Frame the Flight](https://anthonypaddison.github.io/frame-the-flight/) · [Watch the spectator view at 0:32](https://youtu.be/nlUVNUXYhRs?t=32) · [Read the test](./verify.cjs#L14-L45)

In a booth queue, the second screen teaches the next player how to play. In *Frame the Flight*, visitors have six chances to photograph an air display. The crowd sees the action, then the same six prints the player took. If that screen stays on the title, a player can still score a perfect 6,000 while everyone behind them misses the show.

I deliberately made that happen in a disposable copy. **The original automated test still passed.**

## The line that changed the build

I used OpenAI Codex to build the browser game and script repeatable flights in Playwright. That gave me a quick way to replay six precisely timed shots without having to fly the same course by hand every time. I used JetBrains PyCharm 2026.3.2 separately, running its headless inspections over the game, test and documentation.

PyCharm flagged an unresolved `pages()` call. The inspection copy lacked the test environment’s Playwright installation. The warning alone said nothing about the quality of the spectator view. But it drew attention to what the test actually checked.

```js
await press('KeyS');
const w = p.context().pages()[1];
assert.ok(w);
```

That assertion could pass as long as a second page existed. Even saving a screenshot during the fourth formation left the question of what it showed to whoever looked at it later.

## Turning a screenshot into a check

With Codex, I changed the test to listen for the popup **before** pressing S. It checks the window title, listens for errors and saves the audience canvas at the title screen. By the fourth formation, the picture must have changed. At the finish, both displays must produce identical gallery PNGs. During play the layouts intentionally differ, so comparing them then would reject a working game.

I reran PyCharm. The old call was gone. The isolated inspection still had unresolved Node and Playwright references, so I checked the behaviour in Chromium.

## Could the checks catch a broken display?

I ran both versions of the test against two deliberately broken copies. Each changed only the [call that refreshes the audience screen](./index.html#L478). Neither change shipped.

| Local experiment | Original test | Revised test |
| --- | --- | --- |
| Refresh only at the title screen | Passed | Failed on shot four — `spectator view did not update` |
| Skip updates only during the final gallery | Passed | Failed at the finish — `gallery differs between displays` |
| Unchanged game | Passed | Passed |

To repeat the experiment, follow the [test setup](./README.md#reproduction). In a disposable copy, replace the call to `broadcast()` inside `draw` with `if (state === 'ready') broadcast()`. Run the test. Restore the original, then try `if (state !== 'album') broadcast()` instead. Restore the original again for the passing run.

The [100 accelerated sessions](./verify.cjs#L60-L71) check resets and score retention separately, after the audience window closes. The two-window check covers a full run in one browser. It can catch a stuck title and a missing gallery. A real booth still needs someone at the back of the queue to tell us whether they can read the score.
