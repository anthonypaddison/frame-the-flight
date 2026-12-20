# Frame the Flight • Solstice Circuit

Open index.html locally in a desktop browser. The game is self-contained. There are no packages, external fonts, server, camera or microphone requirements. Keep the file at the same location in one regular browser profile for daily scores.

## First flight

Click or press Space to start. Move with mouse or arrow keys. Follow the group until all aircraft fit. The counter shows how many whole aircraft are inside. The two white pointers above the scene meet at peak timing. Click or press Space once per formation. Each print advances automatically after 2.25 seconds. Click after the reveal to move on sooner.

Six flights progress from a three-plane approach through two opposing pairs, a rotating cluster, an early decoy, sideways drift and a nine-plane finale. All players receive the same crossing locations for the local day. A normal run lasts around 45 seconds. Each print awards up to 600 for the fraction fully inside, 250 for centring and 150 for timing. Both bonuses scale with coverage. Centring falls linearly with centroid distance in half-frame units. Timing falls to zero at 1.5 seconds either side. The maximum is 6,000.

## Booth operation

- F toggles fullscreen. M toggles audio. R reduces decorative motion and removes the flash. C increases frame contrast. Essential flight motion remains. Enter also operates the shutter.
- Press S at the title or daily board before play. During a run the spectator shortcut is disabled to protect the current player. Move the new spectator window to the second display, press F there, then return keyboard focus to the player window. Keep both windows visible. If popups are blocked, the game shows the board on the main screen. No second display is required.
- B toggles the top ten from the title. Only local calendar day and numeric scores persist. Ties have equal placement. Results from different machines do not synchronise. Browser policy for local HTML storage varies. Check that a score survives reload on the booth computer. A failed write shows MEMORY ONLY. Use a single player window per booth.
- Press Escape to abandon a session. Hiding the player tab also resets it. Two consecutive missed shutters abandon the run. A single timeout scores zero. Final prints clear after 16 seconds or immediately on replay. Audio and visual preferences are station settings.
- The gallery is temporary. Only game imagery appears, with no visitor names, analytics or recordings. Closing the player window ends the spectator view.

## Materials

Original geometric aircraft, paint, vector landscape, lighting, formations, motion, print effects and synthesised tones are drawn or generated in index.html. This extends the independent Stage A prototype under Anthony’s direction with Codex. System fonts are referenced locally. No third-party art, sponsor material, Category 2 assets or real people are included.

## Reproduction

The optional verify.cjs uses an existing Node runtime with Playwright resolvable and CHROME pointing to the headless browser executable. Run node verify.cjs from this directory. It uses its own offline browser context and synthetic inputs. No testing tools are needed to play.

## Development and booth checks

PyCharm 2026.3.2 ran headless inspections of the game and its test harness. Reviewing the unresolved Playwright pages() call revealed that the test assumed the second page was the spectator screen. It now waits for the actual popup, checks the window title, verifies that the spectator canvas updates during play and compares the two final galleries pixel for pixel using their PNG data URLs. The offline Chromium run exercises 100 accelerated sessions. These checks cover browser behaviour. A live two-monitor booth trial would still be valuable.
