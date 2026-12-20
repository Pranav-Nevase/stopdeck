# Manual test guide: photo contrast checker

Repeatable checks for the **Contrast checker** when a photo is added. They use only
locally made solid images, so no personal photos or external services are needed.

## Before you start

1. Make two solid images, for example with any image editor or with Python and Pillow:

   ```sh
   python3 -c "from PIL import Image; Image.new('RGB', (640, 360), 'white').save('white.png'); Image.new('RGB', (640, 360), 'black').save('black.png')"
   ```

2. Open `index.html` directly in the browser (it works offline) and choose **Contrast checker**.
3. Keep the default preset **Solar Bloom** (125°) and white preview text unless a step says otherwise.
4. Reload the page before each section so every run starts from the same state.

Numbers below were recorded with Google Chrome 157 on Linux. Small differences in the
last digits are possible in other browsers; the pass/fail wording and the controls
that appear or disappear should be the same.

## 1. Baseline without a photo

| Step | Expected result |
| --- | --- |
| Open the Contrast checker with no photo | Score reads `1.29:1 falls below target. 48% black overlay gives 4.58:1.` |
| Look under the preview | **Remove photo** and the **Gradient over photo** slider are hidden |

## 2. Add a solid white photo

| Step | Expected result |
| --- | --- |
| Click **Add photo** and choose `white.png` | Score reads `1.12:1 falls below target. 51% black overlay gives 4.52:1.` |
| Look under the preview | **Remove photo** appears and **Gradient over photo** shows `45%` |
| Look at **Suggested CSS** | Starts with `/* Replace photo.jpg with your image */` and ends the background with `url("photo.jpg") center / cover white;` |

## 3. Gradient strength 0%

| Step | Expected result |
| --- | --- |
| With `white.png` loaded, drag **Gradient over photo** to 0% | Slider label shows `0%`; score reads `1.00:1 falls below target. 54% black overlay gives 4.60:1.` (white text on the plain white photo) |
| Look at **Suggested CSS** | Gradient colors end in `00` (fully transparent), for example `#36196a00` |
| Move the slider back to 45% | Score returns to `1.12:1 falls below target. 51% black overlay gives 4.52:1.` |

## 4. Target changes

With `white.png` loaded and strength 45%:

| Target | Expected result |
| --- | --- |
| 3 · Large | `1.12:1 falls below target. 39% black overlay gives 3.05:1.` |
| 7 · Enhanced | `1.12:1 falls below target. 64% black overlay gives 7.21:1.` |
| 4.5 · Normal | `1.12:1 falls below target. 51% black overlay gives 4.52:1.` |

The measured ratio stays the same; only the suggested overlay changes with the target.

## 5. Overlay preview

| Step | Expected result |
| --- | --- |
| Tick **Preview suggested overlay** | A dark shade covers the preview and the score reads `4.52:1 meets target. 51% black overlay gives 4.52:1.` |
| Untick it | The shade disappears and the score returns to `1.12:1 falls below target. ...` |

## 6. Solid black photo and text color

| Step | Expected result |
| --- | --- |
| Replace the photo with `black.png` (white text) | Score reads `5.80:1 meets target. No overlay needed.` |
| Set **Text color** to Black | Score reads `1.12:1 falls below target. 42% white overlay gives 4.51:1.` |
| Set **Text color** back to White | Score returns to `5.80:1 meets target. No overlay needed.` |

## 7. Remove the photo

| Step | Expected result |
| --- | --- |
| Click **Remove photo** | Score returns to the baseline `1.29:1 falls below target. 48% black overlay gives 4.58:1.` |
| Look under the preview | **Remove photo** and the **Gradient over photo** slider are hidden again |
| Look at **Suggested CSS** | The `photo.jpg` comment and layer are gone |
| Click **Add photo** again and choose the same file | The photo loads again (the file input was cleared) |

## Recording a run

Note the browser and version, the date, and any step whose result differed from the table.
