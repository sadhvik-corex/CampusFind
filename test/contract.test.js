const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('CampusFind branding is present in page, package, and Render service', () => {
  const html = read('public/index.html');
  const packageJson = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  const render = read('render.yaml');
  assert.match(html, /<title>CampusFind — Campus Lost &amp; Found Portal<\/title>/);
  assert.match(html, /CampusFind/);
  assert.match(html, /Campus Lost &amp; Found Portal/);
  assert.equal(packageJson.name, 'campusfind-lost-and-found');
  assert.equal(lock.name, packageJson.name);
  assert.match(render, /name: campusfind-lost-and-found/);
  assert.match(render, /buildCommand: npm ci/);
  assert.match(render, /startCommand: npm start/);
  assert.match(render, /healthCheckPath: \/api\/health/);
  assert.match(render, /key: MONGODB_URI[\s\S]*?sync: false/);
  assert.match(render, /key: JWT_SECRET[\s\S]*?sync: false/);
});

test('frontend calls existing authenticated backend routes', () => {
  const app = read('public/app.js');
  const html = read('public/index.html');
  const routes = read('src/routes/itemRoutes.js') + read('src/routes/claimRoutes.js') + read('src/routes/adminRoutes.js') + read('src/routes/authRoutes.js');
  for (const id of ['modal', 'close', 'loginBtn', 'accountBtn', 'menu', 'searchBtn', 'search', 'browse', 'searchType', 'categoryFilter', 'refresh', 'items', 'toast']) {
    assert.match(html, new RegExp(`id="${id}"`), `page includes #${id}`);
  }
  for (const endpoint of ['/auth/me', '/items/mine', '/claims/mine', '/claims/received', '/admin/dashboard', '/admin/users']) {
    assert.ok(app.includes(endpoint), `frontend should call ${endpoint}`);
  }
  for (const methodPath of ["r.post('/register'", "r.post('/login'", "r.get('/mine'", "r.patch('/:id'", "r.delete('/:id'", "r.post('/:itemId'", "r.patch('/:id/review'"]) {
    assert.ok(routes.includes(methodPath), `backend should expose ${methodPath}`);
  }
  assert.match(app, /headers\.Authorization\s*=\s*`Bearer \$\{token\}`/);
  assert.match(app, /localStorage\.setItem\(TOKEN_KEY, token\)/);
  assert.match(app, /JSON\.stringify\(\{ status: button\.dataset\.status \}\)/);
});

test('Postman collection captures identities and covers real workflow plus errors', () => {
  const collection = JSON.parse(read('postman/CampusFind.postman_collection.json'));
  assert.equal(collection.info.name, 'CampusFind - Campus Lost & Found Portal API');
  assert.ok(collection.item.length >= 10);
  for (const event of collection.event || []) assert.doesNotThrow(() => new Function(event.script.exec.join('\n')), 'collection pre-request script parses');
  for (const request of collection.item) {
    assert.ok(request.request, `${request.name} has a request`);
    assert.ok(request.event?.some(event => event.listen === 'test' && event.script.exec.length), `${request.name} has assertions`);
    for (const event of request.event.filter(event => event.listen === 'test')) {
      assert.doesNotThrow(() => new Function(event.script.exec.join('\n')), `${request.name} test script parses`);
    }
  }
  const variables = new Set(collection.variable.map(variable => variable.key));
  for (const name of ['baseUrl', 'ownerToken', 'claimantToken', 'itemId', 'claimId', 'ownerEmail', 'claimantEmail']) assert.ok(variables.has(name));
  const names = collection.item.map(request => request.name);
  for (const name of ['Register item owner', 'Login item owner', 'Create item', 'Get my items', 'Update item', 'Get single item', 'Invalid item ID', 'Submit claim', 'Claims history', 'Claims received', 'Owner rejects claim', 'Invalid login', 'Missing registration fields', 'Missing token is unauthorized', 'Student cannot access admin dashboard']) assert.ok(names.includes(name), `collection includes ${name}`);
  assert.ok(names.indexOf('Create item') < names.indexOf('Submit claim'));
  assert.ok(names.indexOf('Submit claim') < names.indexOf('Owner rejects claim'));
});

test('secrets are ignored and production images are HTTPS-only', () => {
  assert.match(read('.gitignore'), /^\.env$/m);
  assert.match(read('src/controllers/itemController.js'), /!\/\^https:/);
  assert.ok(read('public/app.js').includes("pattern = 'https://.*'"));
});
