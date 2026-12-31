const express = require('express');
const http = require('http');
const path = require('path');

const app = express();
const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 3000);
const FASTAPI_HOST = process.env.FASTAPI_HOST || '127.0.0.1';
const FASTAPI_PORT = Number(process.env.FASTAPI_PORT || 8010);

// Proxy /api/* requests to FastAPI backend
app.use('/api', (req, res) => {
  const options = {
    hostname: FASTAPI_HOST,
    port: FASTAPI_PORT,
    path: `/api${req.url}`,
    method: req.method,
    headers: {
      ...req.headers,
      host: `${FASTAPI_HOST}:${FASTAPI_PORT}`,
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', (err) => {
    console.error('FastAPI proxy error:', err.message);
    if (!res.headersSent) {
      res.status(502).json({
        error: 'Backend FastAPI service unavailable',
        detail: err.message,
      });
    }
  });

  req.pipe(proxyReq, { end: true });
});

app.set('trust proxy', true);

function getBaseUrl(req) {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const host = req.get('host') || 'bm-textiles-web-production.up.railway.app';
  return `${proto}://${host}`;
}

app.get('/robots.txt', (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = getBaseUrl(req);
  const today = new Date().toISOString().split('T')[0];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`B.M Textiles Node.js frontend running at http://${HOST}:${PORT}`);
  console.log(`Proxying /api/* to FastAPI at http://${FASTAPI_HOST}:${FASTAPI_PORT}`);
});
