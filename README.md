# Stopdeck

An offline gradient editor for designers and game developers. Pick a palette, adjust each color and the angle, then copy the code or download a file. No build step, account or network connection required.

## Try it

Download the ZIP from the green **Code** menu, extract it and open **index.html**. Keep gradients.js beside it.

Try **Solar Bloom** at 90 degrees. Reverse the colors and save as SVG for a square game icon background. Reset restores the original preset. Switching presets discards unsaved edits.

| Export | How to use it |
| --- | --- |
| CSS | Paste the rule into a stylesheet and apply the gradient class |
| SVG | Open the square vector in a browser or design tool |
| JSON | Read the angle in CSS degrees and the array of evenly spaced hex colors |

The SVG uses a square canvas. CSS adapts to its container, so diagonal gradients can look different on a wide banner.

## Help build the library

[Add your first gradient](CONTRIBUTING.md) or choose a task below. Open an issue with your idea first if you want feedback.

- **Palette design** — create a moonlit desert, deep sea, or autumn orchard palette. Include the use case and a screenshot.
- **Keyboard support** — let arrow keys move between presets and test focus at the ends.
- **Export** — add a 1024 px PNG download and check its corners against the SVG.
- **Accessibility** — show a text contrast estimate at each color stop and explain the limits between stops.
- **Import** — load a JSON export with validation and helpful errors for invalid colors.
- **Editing** — add and remove stops while preserving the two-to-five limit.
- **Testing** — cover diagonal SVG endpoints beyond the square and verify intermediate offsets.
- **Documentation** — show how to apply exported CSS to a responsive hero with readable text.

## Development

Run `node --test gradients.test.js` with Node.js 22 or newer. The editor itself only needs a browser.

MIT licensed.
