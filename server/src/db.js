import { readFile } from 'node:fs/promises';

export async function openDatabase({ mysqlUrl, sqlitePath } = {}) {
  if (mysqlUrl) {
    const { default: mysql } = await import('mysql2/promise');
    const pool = mysql.createPool(mysqlUrl);
    const schema = await readFile(new URL('../schema.mysql.sql', import.meta.url), 'utf8');
    await pool.query(schema);
    return {
      async all(sql, params = []) { return (await pool.execute(sql, params))[0]; },
      async run(sql, params = []) {
        const [result] = await pool.execute(sql, params);
        return { id: result.insertId };
      },
      close: () => pool.end(),
      engine: 'MySQL'
    };
  }
  const { DatabaseSync } = await import('node:sqlite');
  const database = new DatabaseSync(sqlitePath ?? new URL('../exhibits.sqlite', import.meta.url));
  database.exec(`CREATE TABLE IF NOT EXISTS exhibits (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, summary TEXT NOT NULL,
    body TEXT NOT NULL, observation TEXT NOT NULL, image_key TEXT, status TEXT NOT NULL DEFAULT 'draft'
  ); CREATE INDEX IF NOT EXISTS idx_exhibits_status_id ON exhibits(status, id);`);
  return {
    async all(sql, params = []) { return database.prepare(sql).all(...params); },
    async run(sql, params = []) { return { id: Number(database.prepare(sql).run(...params).lastInsertRowid) }; },
    close: () => database.close(),
    engine: 'SQLite'
  };
}
