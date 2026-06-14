const { Pool } = require('pg');

const pgPool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'myplace',
  port: Number(process.env.DB_PORT || 5432),
  max: 10,
});

const caseSensitiveColumns = [
  'userId',
  'postId',
  'passwordHash',
  'isBlocked',
  'isDeleted',
  'createdAt',
  'updatedAt',
];

function normalizeSql(sql) {
  let normalized = sql;
  let placeholderIndex = 0;

  normalized = normalized.replace(/\?/g, () => `$${++placeholderIndex}`);

  for (const columnName of caseSensitiveColumns) {
    const regex = new RegExp(`\\b${columnName}\\b`, 'g');
    normalized = normalized.replace(regex, `"${columnName}"`);
  }

  return normalized;
}

async function query(sql, params = []) {
  let text = normalizeSql(sql);
  const isSelect = /^\s*SELECT/i.test(text);
  const isInsert = /^\s*INSERT/i.test(text);

  if (isInsert && !/\bRETURNING\b/i.test(text)) {
    text = `${text} RETURNING id`;
  }

  const result = await pgPool.query(text, params);

  if (isSelect) {
    return [result.rows];
  }

  if (isInsert) {
    return [{ insertId: result.rows[0]?.id ?? null }];
  }

  return [{ affectedRows: result.rowCount }];
}

module.exports = { query };
