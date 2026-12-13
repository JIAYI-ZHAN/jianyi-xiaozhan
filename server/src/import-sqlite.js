import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

const mysqlUrl = process.env.MYSQL_URL;
if (!mysqlUrl) throw new Error('请在 server/.env 配置 MYSQL_URL');
const fields = 'id, title, summary, body, observation, image_key, status';
const select = 'SELECT ' + fields + ' FROM exhibits ORDER BY id';
const source = new DatabaseSync(new URL('../exhibits.sqlite', import.meta.url), { readOnly: true });
const rows = source.prepare(select).all().map(row => ({ ...row }));
source.close();
if (!rows.length) throw new Error('SQLite 没有可导入的展品');

const target = await mysql.createConnection(mysqlUrl);
try {
  const schema = await readFile(new URL('../schema.mysql.sql', import.meta.url), 'utf8');
  await target.query(schema);
  await target.beginTransaction();
  const [existing] = await target.query(select + ' FOR UPDATE');
  if (existing.length) throw new Error('目标表已有展品，请检查现有数据再决定如何合并');
  for (const { id, title, summary, body, observation, image_key, status } of rows) {
    await target.execute('INSERT INTO exhibits (' + fields + ') VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, title, summary, body, observation, image_key, status]);
  }
  const [copied] = await target.query(select);
  if (JSON.stringify(copied) !== JSON.stringify(rows)) throw new Error('导入结果与 SQLite 源记录不一致');
  await target.commit();
  console.log(JSON.stringify({ imported: copied.map(({ id, title, status }) => ({ id, title, status })) }));
} catch (error) {
  await target.rollback();
  throw error;
} finally {
  await target.end();
}
