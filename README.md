# PaperPictures

A free collection of wallpapers designed to match the style of **[Paper Launcher](https://play.google.com/store/apps/details?id=com.paperlauncher)** on Android: black ink on cream paper, fine line hatching, and a single red sun.

**Browse and download the gallery:** https://sovietmarmotte.github.io/PaperPictures/

**Discussion on Reddit:** [r/PaperLauncher post](https://www.reddit.com/r/PaperLauncher/comments/1yr4btc/converted_some_pok%C3%A9mon_art_to_match_paper/)

![Pikachu · Red Bridge](thumbs/Pokemon/pikachu-red-bridge.webp)

## About the images

Every image in this repository is a wallpaper adapted to the Paper Launcher look. They were all generated with AI, using **Gemini Nano Banana 3**, then picked to fit the launcher's minimal, paper-like aesthetic.

- Resolution: 2688 × 1512 (JPEG), a few at 2560 × 1600
- Style: ink illustration on paper, monochrome with red accents

## Accent colors

Every wallpaper also comes in five other accent colors, matching the Paper Launcher color picker:

| Color | Hex |
|---|---|
| Red (original) | `#D23029` |
| Teal | `#1E797B` |
| Yellow | `#D5991E` |
| Blue | `#2E5DA8` |
| Green | `#4E7D3B` |
| Purple | `#8A3F7A` |

Only the decorative red changes: the sun, sky, water reflections, flowers and so on. Colors that belong to a character stay red, such as the Flash's suit, Superman's cape, Pikachu's cheeks or Umbreon's eyes. Fire, lava, autumn leaves and the red bridge stay red too. Wallpapers whose only red belongs to the character, such as *Superman · Shattered Glass*, have no variants.

On the website, pick a color with the squares above the gallery. The variants are stored in `<collection>/colors/`.

## Collections

| Collection | Count | Folder |
|---|---|---|
| Pokémon | 18 | [`Pokemon/`](Pokemon/) |
| DC | 5 | [`DC/`](DC/) |

## Download

- From the website: open the [gallery](https://sovietmarmotte.github.io/PaperPictures/) and pick an accent color, and click **Download** on any wallpaper.
- From GitHub: open a collection folder ([`Pokemon/`](Pokemon/), [`DC/`](DC/)), pick an image, and use the download button.
- Everything at once: clone the repository or use **Code → Download ZIP**.

## Repository layout

```
Pokemon/, DC/     full-resolution wallpapers, one folder per collection
*/colors/         accent color variants of each wallpaper
thumbs/           lightweight WebP previews used by the website
tools/            recolor.py and keep-regions.json, used to make the variants
index.html        gallery website (served by GitHub Pages)
style.css
gallery.js        list of wallpapers shown on the website
```

To add a wallpaper:

1. Put the JPEG in a collection folder and create a WebP thumbnail in `thumbs/<collection>/`.
2. Add an entry to `tools/keep-regions.json`. List the red areas that must stay red under `keep`, or limit the change to the sun with `only` (see the comments in `tools/recolor.py`).
3. Run `python3 tools/recolor.py --only <collection>/<file> --preview /tmp/preview`, check the contact sheet, then run it again without `--preview` to write the variants. It needs `numpy` and `pillow`.
4. Add an entry to `gallery.js` and update the count table above.

## Disclaimer

These are AI-generated fan-art wallpapers, shared for personal use only. Pokémon and all related characters are trademarks of Nintendo, Game Freak and The Pokémon Company. Batman, Superman, the Joker and all related characters are trademarks of DC Comics. This project is not affiliated with them, nor with the developers of Paper Launcher.
