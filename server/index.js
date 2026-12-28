import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pdf from 'pdf-parse/lib/pdf-parse.js';
import { analyze } from './analyze.js';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
// Files stay in memory and are never written to disk.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5e6, fieldSize: 1e5 } });

app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    const { jd = '', title = '', company = '' } = req.body;
    if (!req.file || req.file.buffer.subarray(0, 5).toString() !== '%PDF-')
      return res.status(400).json({ error: 'Upload a PDF file.' });
    if (jd.trim().length < 50 || jd.length > 20000)
      return res.status(400).json({ error: 'Job description must be 50 to 20,000 characters.' });
    const text = (await pdf(req.file.buffer)).text.trim();
    if (text.length < 100)
      return res.status(422).json({ error: 'No readable text found. Scanned PDFs are not supported.' });
    res.json(await analyze(text.slice(0, 30000), jd, title, company));
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: 'Analysis failed. Check the server log and try again.' });
  }
});

app.use(express.static('client/dist'));
app.use((err, _req, res, _next) =>
  res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'File must be under 5 MB.' : 'Upload failed.' }));
app.listen(process.env.PORT || 3001, () => console.log('Server ready'));
