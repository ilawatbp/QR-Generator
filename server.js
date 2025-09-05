const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Serve static files (HTML, CSS)
app.use(express.static('public'));

// Create folders if not exists
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
if (!fs.existsSync('qrcodes')) fs.mkdirSync('qrcodes');

// Handle CSV upload
app.post('/upload', upload.single('csvfile'), (req, res) => {
  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      for (const product of results) {
        const filename = path.join(__dirname, 'qrcodes', `${product.itemcode}.png`);
        await QRCode.toFile(filename, product.url, {
          width: 300,
            color: {
    dark: '#000000',       // QR code dots color
    light: '#00000000'     // transparent background (use 8-digit hex: 00 = fully transparent)
  },
          errorCorrectionLevel: 'H'
        });
      }
      res.send('QR codes generated successfully! Check the "qrcodes" folder.');
    });
});

// Start server
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
