const { Pool } = require('pg');
require('dotenv').config();

function parseSsl() {
  if (process.env.DB_SSL !== 'true') return undefined;

  const ssl = {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };

  if (process.env.DB_SSL_CA_BASE64) {
    ssl.ca = Buffer.from(process.env.DB_SSL_CA_BASE64, 'base64').toString('utf8');
  }

  return ssl;
}

function toPgParams(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function normalizeExecuteResult(sql, result) {
  const op = sql.trim().split(/\s+/)[0].toUpperCase();

  if (op === 'SELECT' || op === 'WITH') {
    return [result.rows];
  }

  if (op === 'INSERT') {
    return [
      {
        insertId: result.rows?.[0]?.id ?? null,
        rowCount: result.rowCount,
        rows: result.rows,
      },
    ];
  }

  return [
    {
      rowCount: result.rowCount,
      rows: result.rows,
    },
  ];
}

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bluefarm',
  max: Number(process.env.DB_POOL_MAX || 10),
  ssl: parseSsl(),
});

async function getConnection() {
  const client = await pool.connect();
  return {
    async execute(sql, params = []) {
      const pgSql = toPgParams(sql);
      const result = await client.query(pgSql, params);
      return normalizeExecuteResult(pgSql, result);
    },
    async query(sql, params = []) {
      const pgSql = toPgParams(sql);
      return client.query(pgSql, params);
    },
    release() {
      client.release();
    },
  };
}

if (process.env.DB_BOOT_CHECK !== 'false') {
  pool
    .query('SELECT 1')
    .then(() => {
      console.log('Connected to PostgreSQL database');
    })
    .catch((err) => {
      console.error('Database connection failed:', err);
    });
}

module.exports = {
  getConnection,
  query: (sql, params = []) => pool.query(toPgParams(sql), params),
};
