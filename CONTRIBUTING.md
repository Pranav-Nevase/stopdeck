# Your first contribution

Fork the repository and create a branch. For a palette, insert one row inside the palettes array in gradients.js after the first existing row.

```js
  ["Night Ferry", 115, ["#071b33","#186782","#ffc58e"]],
```

Choose your own distinct name, integer angle from 0 to 359, and two to five six-digit hex colors. Use letters, digits and spaces in the name. Keep Solar Bloom first for the README demo by placing your final row after it.

Open index.html and select your preset. Try Reverse, Reset and all three export formats. Check the layout on a narrow screen. If you have Node installed, run `node --test gradients.test.js`.

Open a pull request describing what the gradient is for, how you tested it and how it differs from existing choices. A screenshot helps reviewers. Use original work and keep unrelated changes separate.

For code changes, include a regression test where practical. Keep offline use working and avoid external assets. Please give specific, respectful feedback on other submissions.

## Manual checks

See [docs/photo-checks.md](docs/photo-checks.md) for repeatable manual checks of the photo contrast checker.
