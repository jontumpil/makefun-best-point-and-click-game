[![Bengkel Radio Pak Darma](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jontumpil/makefun-best-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jontumpil/makefun-best-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Bengkel Radio Pak Darma

A hand-painted point-and-click story game in a single Indonesian radio
repair workshop at dusk. Sari has come to help her grandfather Pak Darma
fix his beloved radio before the 19:00 wayang broadcast — and the whole
puzzle chain grows out of the story, not out of a puzzle list:

1. Talk to Pak Darma — he is drowsy and cannot remember anything yet.
2. Serve him coffee from the pot on the side table; the coffee wakes
   his memory: the cabinet key is hidden in the **biscuit tin**.
3. Open the tin on the shelf and take the **Cabinet Key**.
4. Unlock the glass cabinet and take the spare **Vacuum Tube**.
5. Install the tube in the old radio — it hums back to life.
6. Reconnect the storm-loose antenna cable by the window.
7. The broadcast comes home. The ending remembers you: the final lines
   differ if you served the coffee, and Pak Darma keeps count of how
   many times you came back to talk to him.

## How to play

- **Click** anything in the workshop: Sari walks over and looks, talks,
  takes or uses it. Brass markers pulse over everything that answers.
- **Click a line of dialogue** to continue the conversation.
- **Click an inventory item** to carry it, then click where it belongs
  (the key on the cabinet, the tube on the radio).
- Everything is drawn procedurally on one canvas — the room, both
  characters, every prop — with no external assets, so the game runs
  fully offline from `game/index.html`.

## Layout

- `game/` — the game itself (open `game/index.html` in any browser).
- `main.ts` — the make.fun entry point: copies the game and the
  screenshots into the output directory and writes the dossier.
- `screenshots/` — real captures of the running game, frozen at four
  true states of the story (mid-game cover, the coffee that wakes Pak
  Darma's memory, the tin hint, the ending). They are listed in
  `shots.json` in display order; the first one is the cover the judges
  see largest.
