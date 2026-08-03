import http from 'http';

const loginData = JSON.stringify({ email: 'admin@hospital.com', password: 'admin123' });

const loginReq = http.request('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
}, (loginRes) => {
  let body = '';
  loginRes.on('data', chunk => body += chunk);
  loginRes.on('end', () => {
    const { token } = JSON.parse(body);
    
    // Fetch Dashboard Stats
    const statsReq = http.request('http://localhost:5000/api/dashboard/stats', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    }, (statsRes) => {
      let statsBody = '';
      statsRes.on('data', chunk => statsBody += chunk);
      statsRes.on('end', () => {
        console.log('Dashboard API Status:', statsRes.statusCode);
        console.log('Dashboard Data Summary:', JSON.stringify(JSON.parse(statsBody).metrics, null, 2));
      });
    });
    statsReq.end();
  });
});

loginReq.write(loginData);
loginReq.end();
