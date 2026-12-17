const fs = require('node:fs');
let id = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
if (!id && process.env.GOOGLE_SERVICES_JSON) {
  const config = JSON.parse(fs.readFileSync(process.env.GOOGLE_SERVICES_JSON, 'utf8'));
  const app = config.client?.find(c => c.client_info?.android_client_info?.package_name === 'app.restora.live');
  id = app?.oauth_client?.find(c => c.client_type === 3)?.client_id;
}
if (id) {
  if (!/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(id)) throw new Error('Invalid Google web client ID');
  fs.appendFileSync(process.env.GITHUB_ENV, 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=' + id + '\n');
} else {
  console.log('No native Google web client ID. Google sign-in will be hidden; email sign-in remains available.');
}
