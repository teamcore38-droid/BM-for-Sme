const { PrismaClient } = require('@prisma/client');

// Test Connection 1: Port 6543 with pgbouncer=true
const url1 = "postgres://postgres.javctchmgwmiaruhyron:g85rrd9XVviMNky3@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require";

async function testUrl(url, label) {
  console.log(`\n--- Testing ${label} ---`);
  console.log("URL:", url.replace(/:[^:@]+@/, ':****@'));
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  try {
    await prisma.$connect();
    console.log("✅ Prisma $connect() SUCCEEDED!");
    const count = await prisma.user.count();
    console.log("✅ User count:", count);
  } catch (err) {
    console.error("❌ Failed:", err.message);
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  await testUrl(url1, "Port 6543 with pgbouncer=true");
  
  // Test Connection 2: Port 5432 with pgbouncer=true
  const url2 = "postgres://postgres.javctchmgwmiaruhyron:g85rrd9XVviMNky3@aws-0-us-east-1.pooler.supabase.com:5432/postgres?pgbouncer=true&sslmode=require";
  await testUrl(url2, "Port 5432 with pgbouncer=true");

  // Test Connection 3: Supabase Direct DB Host (db.javctchmgwmiaruhyron.supabase.co)
  const url3 = "postgres://postgres.javctchmgwmiaruhyron:g85rrd9XVviMNky3@db.javctchmgwmiaruhyron.supabase.co:5432/postgres?sslmode=require";
  await testUrl(url3, "Direct DB Host db.javctchmgwmiaruhyron.supabase.co:5432");
}

main();
