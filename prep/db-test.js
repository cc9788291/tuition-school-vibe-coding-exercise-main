const http = require('http');

const target = 'http://localhost:3001/api/health';

http.get(target, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Health check:', res.statusCode, data);
  });
}).on('error', (err) => {
  console.error('DB / API readiness failed:', err.message);
  process.exit(1);
});
