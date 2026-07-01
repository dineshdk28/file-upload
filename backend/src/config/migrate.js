// Runs schema.sql against the configured DATABASE_URL.
// Usage: npm run migrate
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function migrate() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(sql);
    console.log('✅ Migration complete. Tables created (or already existed).');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
  } finally {
    await pool.end();
  }
}

migrate();
