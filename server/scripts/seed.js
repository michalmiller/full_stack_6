const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'myplace',
});

const users = [
  {
    name: 'Michal Miller',
    username: 'michal',
    email: 'michal@example.com',
    phone: '050-1111111',
    address: 'Tel Aviv',
    role: 'admin',
    isBlocked: false,
    password: '123456',
  },
  {
    name: 'Noa Levi',
    username: 'noa',
    email: 'noa@example.com',
    phone: '050-2222222',
    address: 'Haifa',
    role: 'user',
    isBlocked: false,
    password: '123456',
  },
  {
    name: 'Dana Cohen',
    username: 'dana',
    email: 'dana@example.com',
    phone: '050-3333333',
    address: 'Jerusalem',
    role: 'user',
    isBlocked: false,
    password: '123456',
  },
];

async function upsertUser(client, user) {
  const existing = await client.query('SELECT id FROM users WHERE username = $1', [user.username]);
  if (existing.rows.length) {
    const userId = existing.rows[0].id;
    await client.query(
      'UPDATE users SET name = $1, email = $2, phone = $3, address = $4 WHERE id = $5',
      [user.name, user.email, user.phone, user.address, userId]
    );

    const passwordHash = await bcrypt.hash(user.password, 10);
    await client.query(
      `UPDATE auth
       SET "passwordHash" = $1, role = $2, "isBlocked" = $3
       WHERE "userId" = $4`,
      [passwordHash, user.role, user.isBlocked, userId]
    );
    return userId;
  }

  const created = await client.query(
    `INSERT INTO users (name, username, email, phone, address)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [user.name, user.username, user.email, user.phone, user.address]
  );

  const userId = created.rows[0].id;
  const passwordHash = await bcrypt.hash(user.password, 10);

  await client.query(
    `INSERT INTO auth ("userId", "passwordHash", "isBlocked", role)
     VALUES ($1, $2, $3, $4)`,
    [userId, passwordHash, user.isBlocked, user.role]
  );

  return userId;
}

async function seedTodos(client, userIds) {
  await client.query('DELETE FROM todos');

  const rows = [
    [userIds.michal, 'לסיים מסמך איפיון', false],
    [userIds.michal, 'לעבור על משימות פתוחות', true],
    [userIds.noa, 'להעלות פוסט ראשון', false],
    [userIds.dana, 'לעדכן פרטי משתמש', true],
  ];

  for (const [userId, title, completed] of rows) {
    await client.query(
      'INSERT INTO todos ("userId", title, completed, "isDeleted") VALUES ($1, $2, $3, false)',
      [userId, title, completed]
    );
  }
}

async function seedPostsAndComments(client, userIds) {
  await client.query('DELETE FROM comments');
  await client.query('DELETE FROM posts');

  const post1 = await client.query(
    `INSERT INTO posts ("userId", title, body, "isDeleted")
     VALUES ($1, $2, $3, false)
     RETURNING id`,
    [userIds.michal, 'ברוכים הבאים ל-MyPlace', 'זה פוסט פתיחה למערכת.']
  );

  const post2 = await client.query(
    `INSERT INTO posts ("userId", title, body, "isDeleted")
     VALUES ($1, $2, $3, false)
     RETURNING id`,
    [userIds.noa, 'טיפים לניהול משימות', 'לעבוד עם פילטרים ומיון כדי לחסוך זמן.']
  );

  const comments = [
    [post1.rows[0].id, userIds.michal, 'Michal Miller', 'michal@example.com', 'מגניב לראות שזה עובד!'],
    [post1.rows[0].id, userIds.noa, 'Noa Levi', 'noa@example.com', 'תודה על המדריך'],
    [post2.rows[0].id, userIds.dana, 'Dana Cohen', 'dana@example.com', 'טיפ מעולה'],
  ];

  for (const [postId, userId, name, email, body] of comments) {
    await client.query(
      `INSERT INTO comments ("postId", "userId", name, email, body, "isDeleted")
       VALUES ($1, $2, $3, $4, $5, false)`,
      [postId, userId, name, email, body]
    );
  }
}

async function main() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userIds = {};
    for (const user of users) {
      const id = await upsertUser(client, user);
      userIds[user.username] = id;
    }

    await seedTodos(client, userIds);
    await seedPostsAndComments(client, userIds);

    await client.query('COMMIT');
    console.log('Seed completed successfully.');
    console.log('Login users: michal / noa / dana');
    console.log('Password for all users: 123456');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
