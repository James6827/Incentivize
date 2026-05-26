const https = require('https');
const token = process.env.GOOGLE_OAUTH_TOKEN || 'YOUR_GOOGLE_OAUTH_TOKEN_HERE';
const options = {
  method: 'GET',
  hostname: 'firestore.googleapis.com',
  path: '/v1/projects/incentivize-3224d/databases',
  headers: { Authorization: 'Bearer ' + token },
};

const req = https.request(options, (res) => {
  console.log('status', res.statusCode);
  let body = '';
  res.on('data', (d) => (body += d));
  res.on('end', () => console.log(body));
});
req.on('error', console.error);
req.end();
