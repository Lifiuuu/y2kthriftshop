const sharp = require('sharp');

async function processImage() {
  try {
    const input = 'public/logo.jpeg';
    const metadata = await sharp(input).metadata();
    
    const cropSize = Math.floor(Math.min(metadata.width, metadata.height) / 1.35);
    const left = Math.floor((metadata.width - cropSize) / 2);
    const top = Math.floor((metadata.height - cropSize) / 2);
    
    const croppedBuffer = await sharp(input)
      .extract({ left, top, width: cropSize, height: cropSize })
      .resize(256, 256)
      .toBuffer();

    const circleSvg = `
      <svg width="256" height="256">
        <circle cx="128" cy="128" r="128" fill="white" />
      </svg>
    `;

    await sharp(croppedBuffer)
      .composite([{
        input: Buffer.from(circleSvg),
        blend: 'dest-in'
      }])
      .png()
      .toFile('app/icon.png');
      
    console.log("Image processing successful");
  } catch (error) {
    console.error("Error processing image:", error);
  }
}

processImage();
