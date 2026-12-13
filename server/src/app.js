import express from 'express';
import { existsSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDatabase } from './db.js';
import { exhibitsRepository } from './repository.js';
import { culture, exhibitNarration } from './culture.js';

const media = fileURLToPath(new URL('../public/media/', import.meta.url));
const exhibitImages = {
  swallows: '以花枝为中轴的双燕剪纸',
  window: '带花瓣和镂空的窗花剪纸',
  branch: '枝叶连续排列的剪纸'
};
const teachingImages = {
  carving: '左侧浅色线纹、右侧朱红四瓣花的并列示意',
  regions: '左侧彩色花卉、中间浅色细线纹、右侧红铜色花卉纹三栏图'
};

function availableImage(key, alt) {
  const file = ['webp', 'png', 'jpg'].map(extension => key + '.' + extension)
    .find(name => existsSync(new URL('../public/media/' + name, import.meta.url)));
  return file ? { path: '/media/' + file, alt, label: 'AI 生成示意' } : null;
}

function availableMedia(name) {
  return existsSync(new URL('../public/media/' + name, import.meta.url)) ? '/media/' + name : null;
}

function withImage(item) {
  const key = item.image_key;
  const image = Object.hasOwn(exhibitImages, key) && availableImage(key, exhibitImages[key]);
  return image ? { ...item, image } : item;
}

function problem(status, message) {
  return Object.assign(new Error(message), { status, exposed: true });
}

function integer(value, max, field) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw problem(400, field + '无效');
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < 1 || result > max) throw problem(400, field + '超出范围');
  return result;
}

function formValues(body) {
  const fields = [['title', 80], ['summary', 240], ['body', 3500], ['observation', 300]];
  return fields.map(([key, limit]) => {
    const value = body?.[key];
    if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) throw problem(400, key + '需要填写且长度不能超过 ' + limit);
    return value.trim();
  });
}

export function createApp(db, { username, password, limit = 120 } = {}) {
  if (!username || !password) throw new Error('需设置课堂管理员账号和密码');
  const app = express();
  const repo = exhibitsRepository(db);
  const sessions = new Map();
  const counts = new Map();
  let bucket = 0;
  const salt = randomBytes(16);
  const expected = scryptSync(password, salt, 64);
  const ok = (res, data, status = 200) => res.status(status).json({ code: 0, message: '成功', data });

  app.disable('x-powered-by');
  app.use('/media', express.static(media));
  app.use('/api', (req, _res, next) => {
    const now = Math.floor(Date.now() / 60_000);
    if (bucket !== now) { bucket = now; counts.clear(); }
    const key = req.ip + (req.path === '/auth/login' ? ':login' : ':api');
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    if (count > (req.path === '/auth/login' ? 10 : limit)) throw problem(429, '操作频繁，请稍后再试');
    next();
  });
  app.use(express.json({ limit: '48kb' }));

  function tokenFrom(req) {
    return req.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  }
  app.get('/api/health', (_req, res) => ok(res, { database: db.engine }));
  app.post('/api/auth/login', (req, res) => {
    const { username: account, password: supplied } = req.body ?? {};
    if (typeof account !== 'string' || typeof supplied !== 'string' || !account.trim() || !supplied || supplied.length > 128) throw problem(400, '请填写正确格式的账号和密码');
    if (account !== username || !timingSafeEqual(scryptSync(supplied, salt, 64), expected)) throw problem(401, '账号或密码错误');
    const now = Date.now();
    for (const [key, session] of sessions) if (session.expires <= now) sessions.delete(key);
    const token = randomBytes(32).toString('hex');
    sessions.set(token, { role: 'admin', expires: now + 2 * 60 * 60 * 1000 });
    ok(res, { token });
  });
  app.post('/api/auth/logout', (req, res) => {
    sessions.delete(tokenFrom(req));
    ok(res, null);
  });
  app.use('/api/admin', (req, _res, next) => {
    const token = tokenFrom(req);
    const session = sessions.get(token);
    if (!session || session.expires <= Date.now()) {
      sessions.delete(token);
      throw problem(401, '请登录管理员账号');
    }
    if (session.role !== 'admin') throw problem(403, '需要管理员权限');
    next();
  });
  function list(publicOnly) {
    return async (req, res) => {
      const data = await repo.list({
        publicOnly,
        page: integer(req.query.page ?? '1', 100_000, '页码'),
        size: integer(req.query.pageSize ?? '10', 20, '每页条数')
      });
      ok(res, { ...data, items: data.items.map(withImage) });
    };
  }
  async function find(req, publicOnly) {
    const id = integer(req.params.id, 4_294_967_295, '展品编号');
    const item = await repo.detail(id, publicOnly);
    if (!item) throw problem(404, '展品不存在或未发布');
    const exhibit = withImage(item);
    const key = item.image_key;
    if (!publicOnly || !Object.hasOwn(exhibitNarration, key)) return exhibit;
    return {
      ...exhibit,
      guide: {
        transcript: exhibitNarration[key],
        audio: availableMedia(key + '-guide.mp3'),
        video: availableMedia(key + '-guide.mp4')
      }
    };
  }
  app.get('/api/culture', (_req, res) => {
    const illustrations = Object.fromEntries(Object.entries(teachingImages)
      .map(([key, alt]) => [key, availableImage(key, alt)]));
    ok(res, { ...culture, illustrations });
  });
  app.get('/api/exhibits', list(true));
  app.get('/api/exhibits/:id', async (req, res) => ok(res, await find(req, true)));
  app.get('/api/admin/exhibits', list(false));
  app.post('/api/admin/exhibits', async (req, res) => {
    const id = await repo.insert(formValues(req.body));
    ok(res, await repo.detail(id, false), 201);
  });
  app.put('/api/admin/exhibits/:id', async (req, res) => {
    const { id } = await find(req, false);
    const { status } = req.body ?? {};
    if (!['draft', 'published'].includes(status)) throw problem(400, '展品状态无效');
    await repo.update(id, formValues(req.body), status);
    ok(res, await repo.detail(id, false));
  });
  app.use('/api', () => { throw problem(404, '接口不存在'); });
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.exposed ? error.status : [400, 413].includes(error.status) ? error.status : 500;
    const message = error.exposed ? error.message : status === 500 ? '服务暂时不可用' : '请求内容不符合要求';
    res.status(status).json({ code: status, message, data: null });
  });
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = await openDatabase({ mysqlUrl: process.env.MYSQL_URL });
  await exhibitsRepository(db).seed();
  const app = createApp(db, {
    username: process.env.ADMIN_USERNAME ?? 'admin',
    password: process.env.ADMIN_PASSWORD ?? 'PaperCut-Local-2026'
  });
  const port = Number(process.env.PORT ?? 3030);
  app.listen(port, '127.0.0.1', () => console.log(`剪艺小展 API http://127.0.0.1:${port} (${db.engine})`));
}
