const express = require('express');
const cors = require('cors');

const geneoscriptRoutes = require('./routes/geneoscript');
const importRoutes    = require('./routes/import');
const convertRoutes   = require('./routes/convert');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/geneoscript', geneoscriptRoutes);
app.use('/api/import',    importRoutes);
app.use('/api/convert',   convertRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

app.listen(PORT, () => {
  console.log(`GENEOScript API running → http://localhost:${PORT}`);
});
