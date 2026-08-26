const net = require('net');
const tls = require('tls');

function testTls(host, port) {
  return new Promise((resolve) => {
    console.log(`\nTesting TLS connection to ${host}:${port}...`);
    const socket = tls.connect(port, host, { rejectUnauthorized: false }, () => {
      console.log(`✅ SSL Handshake SUCCESSFUL on ${host}:${port}!`);
      socket.destroy();
      resolve(true);
    });
    socket.setTimeout(5000);
    socket.on('timeout', () => {
      console.log(`❌ Timeout on ${host}:${port}`);
      socket.destroy();
      resolve(false);
    });
    socket.on('error', (err) => {
      console.log(`❌ TLS Error on ${host}:${port}: ${err.message}`);
      socket.destroy();
      resolve(false);
    });
  });
}

async function main() {
  await testTls("aws-0-us-east-1.pooler.supabase.com", 5432);
  await testTls("aws-0-us-east-1.pooler.supabase.com", 6543);
  await testTls("db.javctchmgwmiaruhyron.supabase.co", 5432);
}

main();
