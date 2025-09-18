# ASCII Image Generator

A complete tutorial on how to create colored ASCII images from photos using Node.js and Canvas.

---

## 1. Project Setup

**Requirements:**  
- Node.js installed  
- npm installed

**Create a new folder and navigate into it:**
```bash
mkdir asciiGen && cd asciiGen
```

**Install dependencies:**
```bash
npm install jimp canvas
```

---

## 2. How it works & Code Explanation

The core of the project is the script `ascii_image_canvas.js`. Here’s how it works:

1. **Load and prepare the image:**
   ```js
   import Jimp from 'jimp';
   const img = await Jimp.read(inputImage);
   // Crop image to square and resize
   img.crop(...);
   img.resize(asciiWidth, asciiHeight);
   ```
   The image is cropped to a square and resized to the desired ASCII size.

2. **Prepare the canvas:**
   ```js
   import { createCanvas } from 'canvas';
   const canvas = createCanvas(canvasSize, canvasSize);
   const ctx = canvas.getContext('2d');
   ctx.fillStyle = '#222';
   ctx.fillRect(0, 0, canvas.width, canvas.height);
   ctx.font = `${fontSize}px Arial, sans-serif`;
   ctx.textBaseline = 'top';
   ```
   A canvas is created, the background is filled, and the font is set.

3. **Generate the ASCII image:**
   ```js
   for (let y = 0; y < asciiHeight; y++) {
     for (let x = 0; x < asciiWidth; x++) {
       const pixel = Jimp.intToRGBA(img.getPixelColor(x, y));
       const brightness = (pixel.r + pixel.g + pixel.b) / (3 * 255);
       const char = asciiChars[Math.floor(brightness * (asciiChars.length - 1))];
       ctx.fillStyle = `rgb(${pixel.r},${pixel.g},${pixel.b})`;
       ctx.fillText(char, x * charWidth, y * charHeight);
     }
   }
   ```
   For each block, the average brightness is calculated, a suitable ASCII character is chosen, and drawn in the block’s color.

4. **Save the image:**
   ```js
   import fs from 'fs';
   const out = fs.createWriteStream(outputImage);
   const stream = canvas.createPNGStream();
   stream.pipe(out);
   ```
   The result is saved as a PNG file.

**ASCII palette:**
```js
const asciiChars = ' .:-<>=+*#%@';
```
The order determines which character is used for which brightness (left = light, right = dark).

---

## 2a. Brightness Mapping – Theory & Math

When converting an image to ASCII art, each image area (pixel or block) is assigned an ASCII character. The choice of character is based on the brightness of that area.

### How is brightness calculated?

A pixel has three color values: Red (R), Green (G), and Blue (B), each from 0 to 255.
To determine the brightness of a pixel, there are several methods. The simplest is the average:

**Formula:**
```
Brightness = (R + G + B) / (3 * 255)
```
- The result is between 0 (black) and 1 (white).
- Alternatively, you can use a weighted formula that better reflects human perception:
  ```
  Brightness = (0.299 * R + 0.587 * G + 0.114 * B) / 255
  ```
  Green contributes the most to brightness, blue the least.

### How is the ASCII character chosen?

You have a character palette, e.g.:
```
const asciiChars = ' .:-<>=+*#%@';
```
- Characters on the left are used for light areas
- Characters on the right are used for dark areas

The script calculates the brightness for each block and selects the appropriate character:
```js
const char = asciiChars[Math.floor(brightness * (asciiChars.length - 1))];
```
- Bright areas (brightness close to 1) → characters on the left (e.g. " " or ".")
- Dark areas (brightness close to 0) → characters on the right (e.g. "@")

### Why does this work?

The human eye perceives areas with many black pixels as "dark".
ASCII characters like "@" or "#" are dense and therefore appear darker than "." or " " (space).
By assigning characters according to brightness, an image is created that remains recognizable even from a distance or at small sizes.

---

## 3. Usage

**Convert an image to ASCII art:**
```bash
node ascii_image_canvas.js <image-file> [output.png]
```
Example:
```bash
node ascii_image_canvas.js happy-dog.jpg ascii_output.png
```

The result can be found as a PNG in the project folder.

---

## 4. Customization

**Change ASCII palette:**  
Open `ascii_image_canvas.js` and adjust the line:
```js
const asciiChars = ' .:-<>=+*#%@';
```
Characters on the left in the palette are used for light areas, characters on the right for dark areas.

**Size and font:**  
Adjust `charWidth`, `charHeight`, and `fontSize` in the file to change the resolution and appearance.

---
