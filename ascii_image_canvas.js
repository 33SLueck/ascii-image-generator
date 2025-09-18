import { createCanvas } from 'canvas';
import Jimp from 'jimp';
import fs from 'fs';

// Settings
const inputImage = process.argv[2] || 'rainbow.png';
const outputImage = process.argv[3] || 'ascii_image_canvas.png';
const charWidth = 10;
const charHeight = 20;
const fontSize = 20;
const asciiChars = ' &:-<>=###%@';

async function main() {
  const img = await Jimp.read(inputImage);
  // Crop to square and resize for ASCII grid
  const minDim = Math.min(img.bitmap.width, img.bitmap.height);
  const xOffset = Math.floor((img.bitmap.width - minDim) / 2);
  const yOffset = Math.floor((img.bitmap.height - minDim) / 2);
  img.crop(xOffset, yOffset, minDim, minDim);
  const asciiWidth = Math.floor(minDim / charWidth);
  const asciiHeight = Math.floor(minDim / charHeight);
  img.resize(asciiWidth, asciiHeight);

  // Prepare canvas
  const canvasSize = Math.max(asciiWidth * charWidth, asciiHeight * charHeight);
  const canvas = createCanvas(canvasSize, canvasSize);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${fontSize}px Arial, sans-serif`;
  ctx.textBaseline = 'top';

  // Render ASCII chars
  for (let y = 0; y < asciiHeight; y++) {
    for (let x = 0; x < asciiWidth; x++) {
      // Get pixel color
      const pixel = Jimp.intToRGBA(img.getPixelColor(x, y));
      // Map brightness to ASCII char
      const brightness = (pixel.r + pixel.g + pixel.b) / (3 * 255);
      const char = asciiChars[Math.floor(brightness * (asciiChars.length - 1))];
      // Use pixel color for character
      ctx.fillStyle = `rgb(${pixel.r},${pixel.g},${pixel.b})`;
      ctx.fillText(char, x * charWidth, y * charHeight);
    }
  }

  // Save image
  const out = fs.createWriteStream("./images/" + outputImage);
  const stream = canvas.createPNGStream();
  stream.pipe(out);
  out.on('finish', () => {
    console.log('ASCII image saved as', outputImage);
  });
}

main();
