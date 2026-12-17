import express from 'express';
import path from 'node:path';

export const app = express();

app.use(express.json());

app.get('/api/status', (req, res) => {
  res.json({
    online: true,
    uptime: process.uptime(),
  });
});

const frontendPath = path.resolve('frontend/dist');

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(frontendPath));

  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

export function startWebServer(port = 3000) {
  return app.listen(port, (_) => {});
}
