const { Client } = require('pg');

async function testPg(connectionString, label) {
  console.log(`\n=== Testing PG Client: ${label} ===`);
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();
    console.log("✅ CONNECTED!");
    const res = await client.query('SELECT current_database(), current_user;');
    console.log("QueryResult:", res.rows);
    await client.end();
  } catch (err) {
    console.error("❌ PG Error:", err.code, err.message);
  }
}

async function main() {
  await testPg("postgres://postgres.javctchmgwmiaruhyron:g85rrd9XVviMNky3@aws-0-us-east-1.pooler.supabase.com:6543/postgres", "Pooler 6543");
  await testPg("postgres://postgres.javctchmgwmiaruhyron:g85rrd9XVviMNky3@aws-0-us-east-1.pooler.supabase.com:5432/postgres", "Pooler 5432");
  await testPg("postgres://postgres.javctchmgwmiaruhyron:g85rrd9XVviMNky3@db.javctchmgwmiaruhyron.supabase.co:5432/postgres", "Direct 5432");
}

main();
