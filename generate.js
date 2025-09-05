const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const QRCode = require('qrcode');

// Create output folder if not exists
const outputDir = path.join(__dirname, 'qrcodes');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

// Read CSV and generate QR codes
fs.createReadStream('products.csv')
  .pipe(csv())
  .on('data', async (row) => {
    const filename = path.join(outputDir, `${row.itemcode}.png`);
    try {
      await QRCode.toFile(filename, row.url, {
        width: 300,
        errorCorrectionLevel: 'H'
      });
      console.log(`QR code saved: ${filename}`);
    } catch (err) {
      console.error(err);
    }
  })
  .on('end', () => {
    console.log('All QR codes generated!');
  });
