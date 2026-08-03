import http from 'http';

const data = JSON.stringify({ email: 'admin@hospital.com', password: 'admin123' });

const req = http.request('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('API Status:', res.statusCode);
    console.log('API Response:', body);
  });
});

req.on('error', console.error);
req.write(data);
req.end();
