# Region 1A review renderer

For AI review, not for playing. It draws the game's yard meshes with the game's lighting, without dogs, menus or controls.

```
node scripts/serve-viewer.mjs
```

Open `http://localhost:8124/viewer/?view=garden-summit` or `?item=bush`.

When `window.ready` is true:

| | |
|---|---|
| `REVIEW.views` | standing view names from `test/views.mjs` |
| `REVIEW.items` | `sanctuary` and the baked nature models |
| `await REVIEW.view('cave-front')` | set that view and return a PNG data URL |
| `await REVIEW.item('sanctuary')` | draw one item and return a PNG data URL |
| `await REVIEW.shoot(['hub','garden-summit'])` | several yard views |
| `await REVIEW.grab()` | the current picture |

`?nature=0` hides the nature dressing, as in the game. The dogs are still loaded because the world's lighting setup expects them, then hidden.
