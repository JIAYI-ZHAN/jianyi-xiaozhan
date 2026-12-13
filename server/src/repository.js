import { sampleExhibits } from './culture.js';
const columns = 'id, title, summary, body, observation, image_key, status';

export function exhibitsRepository(db) {
  return {
    async seed() {
      const [row] = await db.all('SELECT COUNT(*) AS total FROM exhibits');
      if (Number(row.total)) return;
      for (const values of sampleExhibits) {
        await db.run('INSERT INTO exhibits (title,summary,body,observation,image_key,status) VALUES (?,?,?,?,?,?)', values);
      }
    },
    async list({ publicOnly, page, size }) {
      const clause = publicOnly ? ' WHERE status = ?' : '';
      const filter = publicOnly ? ['published'] : [];
      const [row] = await db.all('SELECT COUNT(*) AS total FROM exhibits' + clause, filter);
      // mysql2 encodes JS numbers as DOUBLE. Decimal strings bind as integers in LIMIT and OFFSET.
      const pagination = [String(size), String((page - 1) * size)];
      const items = await db.all('SELECT ' + columns + ' FROM exhibits' + clause + ' ORDER BY id LIMIT ? OFFSET ?', [...filter, ...pagination]);
      return { items, total: Number(row.total), page, pageSize: size };
    },
    async detail(id, publicOnly) {
      const condition = publicOnly ? 'id = ? AND status = ?' : 'id = ?';
      const [item] = await db.all('SELECT ' + columns + ' FROM exhibits WHERE ' + condition, publicOnly ? [id, 'published'] : [id]);
      return item;
    },
    async insert(values) {
      const result = await db.run("INSERT INTO exhibits (title,summary,body,observation,status) VALUES (?,?,?,?,'draft')", values);
      return result.id;
    },
    async update(id, values, status) {
      await db.run('UPDATE exhibits SET title=?,summary=?,body=?,observation=?,status=? WHERE id=?', [...values, status, id]);
    }
  };
}
