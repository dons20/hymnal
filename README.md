# Hymns for all Times

![Social Banner](./public/social_banner.jpg)

Hymns for All Times is an offline-capable hymnal built with React, TypeScript, Mantine, React Router, localForage and Vite. After the first online visit, the app caches the hymns and fonts for offline use.

## Finding and reading a hymn

On the homepage, type a hymn number and press Enter to open it. Search by title or lyrics to preview up to four matches. Press Enter to see all matches in the index. Select **Browse All Songs** on the homepage or **Songs** in the header to browse the full book. Select **Hymns for All Times** to return home.

In the index, press Enter to open the first result. Use the heart to save a favourite on this device. Settings lets you choose fonts, text size and separate themes for reading and projection. The **App and offline storage** section includes the song cache and any available install or update actions.

The sun or moon in the header switches the theme for the current view. The library and presentation remember their choices separately. On very narrow screens, both controls remain available in Settings.

The book has 454 hymns. **Just when I need Him most** is hymn 444. Removing its duplicate moved hymns 450–455 to 449–454. Saved favourites follow the songs. Numbered links use the new numbering.

On wide screens, use **Settings → Library background** to choose Music (the default), Endpapers, Stained glass or Plain. The artwork stays still beside the songs and fades away on smaller screens. Your choice is saved on this device and has no effect on the homepage or projection.

## Presenting

Select the projection screen icon in the library or **Present** in the reader. The app requests full screen when the browser allows it. To reveal the controls, pause the pointer at the bottom, tap the chevron or press Tab. On a mirrored display, the congregation can also see the controls and search.

The hymn number and title stay in the upper left. Each segment at the top represents one verse or chorus. The vertical indicator on the right shows how far you’ve scrolled within a longer section. On touch screens, tap the search field in **Next hymn** to bring up the keyboard.

| Action | Controls |
| --- | --- |
| Reveal more lines, then advance at the end | Right half of screen, Space or Page Down |
| Go back through the lyrics | Left half, Shift + Space or Page Up |
| Scroll within a section | Wheel, trackpad, vertical touch or Up / Down arrows |
| Jump directly between sections | Left / Right arrows, horizontal swipe or section buttons |
| Choose another hymn | N or advance past the last section |
| Start the current hymn again from Next hymn or search | Restart hymn or Page Up |
| Leave presentation | × in the upper right |
| Change text size, theme or full screen | + / −, T or F |

## Screenshots

![Hymns for All Times homepage](./promo/desktop-home-light.png)

[Music](./promo/desktop-reader-light.png) · [Endpapers](./promo/desktop-endpapers.png) · [Stained glass](./promo/desktop-stained-glass.png)

<details>
<summary>Browse desktop and mobile screenshots</summary>

| View | Desktop | Mobile |
| --- | --- | --- |
| Home · Light | [View desktop](./promo/desktop-home-light.png) | [View mobile](./promo/mobile-home-light.png) |
| Home · Dark | [View desktop](./promo/desktop-home-dark.png) | [View mobile](./promo/mobile-home-dark.png) |
| Home search | [View desktop](./promo/desktop-home-search.png) | [View mobile](./promo/mobile-home-search.png) |
| Library · Light | [View desktop](./promo/desktop-library-light.png) | [View mobile](./promo/mobile-library-light.png) |
| Library · Dark | [View desktop](./promo/desktop-library-dark.png) | [View mobile](./promo/mobile-library-dark.png) |
| Hymn number | [View desktop](./promo/desktop-number.png) | [View mobile](./promo/mobile-number.png) |
| Lyric search | [View desktop](./promo/desktop-search.png) | [View mobile](./promo/mobile-search.png) |
| Filters | [View desktop](./promo/desktop-filters.png) | [View mobile](./promo/mobile-filters.png) |
| Favourites | [View desktop](./promo/desktop-favourites.png) | [View mobile](./promo/mobile-favourites.png) |
| Reader · Light | [View desktop](./promo/desktop-reader-light.png) | [View mobile](./promo/mobile-reader-light.png) |
| Reader · Dark | [View desktop](./promo/desktop-reader-dark.png) | [View mobile](./promo/mobile-reader-dark.png) |
| Settings · Light | [View desktop](./promo/desktop-settings-light.png) | [View mobile](./promo/mobile-settings-light.png) |
| Settings · Dark | [View desktop](./promo/desktop-settings.png) | [View mobile](./promo/mobile-settings.png) |
| Presentation settings | [View desktop](./promo/desktop-projection-settings.png) | [View mobile](./promo/mobile-projection-settings.png) |
| Hymn 3 · Verse | [View desktop](./promo/desktop-hymn-3-verse.png) | [View mobile](./promo/mobile-hymn-3-verse.png) |
| Hymn 3 · Chorus | [View desktop](./promo/desktop-hymn-3-chorus.png) | [View mobile](./promo/mobile-hymn-3-chorus.png) |
| Verse | [View desktop](./promo/desktop-verse.png) | [View mobile](./promo/mobile-verse.png) |
| Projection · Light | [View desktop](./promo/desktop-projection-light.png) | [View mobile](./promo/mobile-projection-light.png) |
| Hymn 133 · Chorus | [View desktop](./promo/desktop-chorus.png) | [View mobile](./promo/mobile-chorus.png) |
| Presentation controls | [View desktop](./promo/desktop-controls.png) | [View mobile](./promo/mobile-controls.png) |
| Next hymn | [View desktop](./promo/desktop-next-hymn.png) | [View mobile](./promo/mobile-next-hymn.png) |
| Next hymn search | [View desktop](./promo/desktop-lookup.png) | [View mobile](./promo/mobile-lookup.png) |

</details>

## License and copyright

The hymnal's code is available under the [MIT License](./LICENSE).

The license does not cover the hymns. Some are in the public domain. The others remain subject to the rights of their individual copyright holders.

For takedown requests, email [support@claytoninnovations.com](mailto:support@claytoninnovations.com) or [open a GitHub issue](https://github.com/dons20/hymnal/issues).

## Contributing

If you have any suggestions feel free to open an issue!

## Development

Get started by ensuring you have an up-to-date version of Node.js (LTS recommended) with npm or yarn installed.

- `npm install` to install dependencies
- `npm run dev` - Launches Vite with live updates and no service worker
- `npm test` - Typechecks, lints, runs unit tests (Vitest), and builds
- `npm run build` - Builds the production app (see `build.sh`)
- `npm run preview` - Previews a production build locally
- `APP_URL=http://localhost:4173 node scripts/capture-screenshots.js` - Refresh the screenshots against the running preview. Install Chromium first with `npx playwright install chromium`.

To test offline use and updates, run `npm run build` and then `npm run preview`. Leave the tab open and rebuild in another terminal. A visible localhost preview checks every 10 seconds. Hosted builds check hourly. Both check when you return to the app or reconnect. A ready update waits for you to leave presentation mode, close dialogs and finish editing a search.
