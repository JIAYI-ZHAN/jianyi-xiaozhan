import { createServer, request } from 'node:http';
import { networkInterfaces } from 'node:os';

const host = process.env.PAPERCUT_LAN_IP;
const port = Number(process.env.PAPERCUT_LAN_PORT ?? 4180);
const isPrivate = /^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/.test(host ?? '');
const interfaces = Object.values(networkInterfaces()).flat();
if (!isPrivate || !interfaces.some(item => item.family === 'IPv4' && item.address === host)) {
  throw new Error('Set PAPERCUT_LAN_IP to this computer’s private Wi-Fi IPv4 address.');
}

const publicApi = /^\/api\/(?:health|culture|exhibits(?:\/\d+)?)$/;
const publicMedia = /^\/media\/[a-z0-9-]+\.(?:webp|png|jpg|mp3|mp4)$/;

createServer((req, res) => {
  const target = new URL(req.url, 'http://127.0.0.1');
  if (!['GET', 'HEAD'].includes(req.method) || !(publicApi.test(target.pathname) || publicMedia.test(target.pathname))) {
    res.writeHead(404).end();
    return;
  }
  const upstream = request({
    hostname: '127.0.0.1', port: 3030, method: req.method,
    path: target.pathname + target.search,
    headers: req.headers.range ? { Range: req.headers.range } : {}
  }, response => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.on('error', () => {
    if (res.headersSent) return res.destroy();
    res.writeHead(502).end();
  });
  res.on('close', () => upstream.destroy());
  upstream.end();
}).listen(port, host, () => {
  console.log('WeChat public preview: http://' + host + ':' + port);
});
