# Print What I Made (beta)

Print-ready tools for Bambu Lab printers, in one site. Pick a tool from the selector at the top:

- **Drawer organiser:** plan a drawer of Gridfinity bins and baseplates, add two-colour labels, and trace a tool from a photo to cut a pocket that fits it.
- **Project box:** an electronics enclosure for Arduino, ESP32, Raspberry Pi or a custom board. It has standoffs and connector openings, plus click-to-place LEDs, buttons, glands and displays. You choose a snap or screw lid, vents and mounting.

Both tools export a 3MF that opens in Bambu Studio with plates, printer presets and filament slots already set. Text prints in filament slot 2. The printer you pick is shared between the tools, and the home page offers a link back to the tool you used last.

Live site: https://printwhatimade.com

## Run it locally

```powershell
npm install
npm run dev
```

Then open http://localhost:5193. `npm run build` writes a static site to `dist/`. Pushing to `main` builds the site, publishes it to GitHub Pages, and pushes the built files to the `site` branch, which Hostinger auto-deploys to printwhatimade.com.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Opens the tool used last (drawer organiser by default) |
| `drawer.html`, `src/drawer/` | Drawer organiser: Gridfinity geometry, drawer planning, photo tracing |
| `box.html`, `src/box/` | Project box: board presets, enclosure geometry |
| `src/shared/` | 3D preview, text, Bambu 3MF writer, printer presets, styles, shared settings |

The two tools started as separate prototypes, [drawer-studio](https://github.com/bukhsyed1/drawer-studio) and [project-box-studio](https://github.com/bukhsyed1/project-box-studio). Their READMEs explain what Bambu Studio needs inside a 3MF, and what is still untested.

## Licences

All dependencies are permissive. There is no GPL code, which the MakerLab agreement requires.

| Library | Licence |
|---|---|
| manifold-3d | Apache-2.0 |
| three.js | MIT |
| fflate | MIT |
| opentype.js | MIT |
| Roboto (via @fontsource) | OFL-1.1 |
