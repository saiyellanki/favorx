require('dotenv').config();

const password = process.env.TEST_ADMIN_PASSWORD;
if (!password || !password.trim()) {
  console.error('Refusing to create a test admin: TEST_ADMIN_PASSWORD is not set.');
  process.exit(1);
}

const { pool } = require('../db');
const bcrypt = require('bcrypt');

async function createTestUser() {
  const testUser = {
    username: 'testadmin',
    email: 'admin@favorx.test',
    password
  };

  try {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(testUser.password, salt);

    const { rows } = await pool.query(`
      INSERT INTO users (
        username, 
        email, 
        password_hash, 
        is_admin,
        is_verified
      ) VALUES ($1, $2, $3, true, true)
      RETURNING id
    `, [testUser.username, testUser.email, passwordHash]);

    await pool.query(`
      INSERT INTO profiles (user_id, full_name)
      VALUES ($1, $2)
    `, [rows[0].id, 'Test Admin']);

    await pool.query(`
      INSERT INTO security_settings (user_id)
      VALUES ($1)
    `, [rows[0].id]);

    console.log('Test admin account created.');
    console.log('Username:', testUser.username);
    console.log('Email:', testUser.email);
  } catch (error) {
    console.error('Error creating test user:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

createTestUser();
