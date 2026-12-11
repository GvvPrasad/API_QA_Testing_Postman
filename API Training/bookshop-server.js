// Bookshop practice API: a small web service for learning API testing with Postman.
// No installation of packages is needed. Start it with:  node bookshop-server.js
// It listens on http://localhost:4300 and keeps all data in memory (restart it, or call POST /reset, to start fresh).
const http = require('node:http');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 4300);
const SECRET = 'practice-secret-not-for-production';
const API_KEY = 'bookshop-demo-key';
const ALLOWED_ORIGIN = 'https://app.example.test';
const GENRES = ['fiction', 'science', 'history', 'tech'];
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let state, rate, flaky;
function reset() {
  const book = (id, title, author, price, genre, isbn, stock) => ({ id, title, author, price, genre, isbn, stock, internalCost: Math.round(price * 40) / 100 });
  state = {
    books: [
      book(1, 'Clean Code', 'Robert Martin', 33.5, 'tech', '9780132350884', 10),
      book(2, 'The Pragmatic Programmer', 'Andrew Hunt', 39.99, 'tech', '9780135957059', 8),
      book(3, 'Pocket Guide', 'Sam Lee', 1.1, 'tech', '9781000000003', 50),
      book(4, 'Refactoring', 'Martin Fowler', 45, 'tech', '9780134757599', 6),
      book(5, 'A Brief History of Time', 'Stephen Hawking', 14.99, 'science', '9780553380163', 12),
      book(6, 'Cosmos', 'Carl Sagan', 16.5, 'science', '9780345539434', 9),
      book(7, 'The Selfish Gene', 'Richard Dawkins', 12.75, 'science', '9780198788607', 7),
      book(8, 'Dune', 'Frank Herbert', 9.99, 'fiction', '9780441172719', 20),
      book(9, 'Neuromancer', 'William Gibson', 8.5, 'fiction', '9780441569595', 15),
      book(10, 'Brave New World', 'Aldous Huxley', 7.25, 'fiction', '9780060850524', 11),
      book(11, 'Sapiens', 'Yuval Harari', 18, 'history', '9780062316097', 14),
      book(12, 'Guns, Germs, and Steel', 'Jared Diamond', 17.25, 'history', '9780393354324', 5),
    ],
    nextBookId: 13,
    users: [
      { id: 1, email: 'alice@example.com', name: 'Alice', role: 'customer', pw: sha('alice-pass') },
      { id: 2, email: 'bob@example.com', name: 'Bob', role: 'customer', pw: sha('bob-pass') },
      { id: 3, email: 'admin@example.com', name: 'Admin', role: 'admin', pw: sha('admin-pass') },
    ],
    nextUserId: 4,
    orders: [], nextOrderId: 1, idem: new Map(), reports: new Map(), nextReportId: 1,
    hooks: [], sink: [], refresh: new Map(),
  };
  rate = { start: 0, count: 0 };
  flaky = new Map();
}
reset();

// ---------- helpers ----------
const JSON_TYPE = 'application/json; charset=utf-8';
function send(res, status, body, extra = {}) {
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, { 'content-type': JSON_TYPE, ...extra });
  res.end(status === 204 || status === 304 ? undefined : text);
}
function problem(res, status, slug, title, detail, extra = {}, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/problem+json; charset=utf-8', ...headers });
  res.end(JSON.stringify({ type: `https://api.example.test/problems/${slug}`, title, status, detail, instance: res.req.url, ...extra }));
}
const invalid = (res, errors) => problem(res, 422, 'validation-error', 'Validation failed', 'One or more fields are invalid.', { errors });
function readBody(req) {
  return new Promise((resolve) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size <= 100_000) chunks.push(c); });
    req.on('end', () => resolve({ raw: Buffer.concat(chunks).toString('utf8'), tooLarge: size > 100_000 }));
  });
}
function sign(payload) {
  const h = b64({ alg: 'HS256', typ: 'JWT' }); const p = b64(payload);
  return `${h}.${p}.${crypto.createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url')}`;
}
function verify(token) {
  const parts = token.split('.');
  if (parts.length !== 3) return { error: 'invalid' };
  let header, payload;
  try { header = JSON.parse(Buffer.from(parts[0], 'base64url')); payload = JSON.parse(Buffer.from(parts[1], 'base64url')); } catch { return { error: 'invalid' }; }
  if (header.alg !== 'none') {
    const expected = crypto.createHmac('sha256', SECRET).update(`${parts[0]}.${parts[1]}`).digest('base64url');
    if (parts[2] !== expected) return { error: 'invalid' };
  }
  if (!payload.exp || payload.exp * 1000 < Date.now()) return { error: 'expired' };
  return { payload };
}
function currentUser(req) {
  const m = /^Bearer (.+)$/i.exec(req.headers.authorization || '');
  if (!m) return { error: 'missing' };
  const v = verify(m[1]);
  if (v.error) return v;
  const user = state.users.find((u) => u.id === v.payload.sub);
  return user ? { user } : { error: 'invalid' };
}
function requireUser(req, res, role) {
  const r = currentUser(req);
  if (r.error) {
    const detail = { missing: 'Authentication is required.', invalid: 'The access token is invalid.', expired: 'The access token has expired.' }[r.error];
    problem(res, 401, 'unauthorized', 'Unauthorized', detail, {}, { 'www-authenticate': 'Bearer' });
    return null;
  }
  if (role && r.user.role !== role) { problem(res, 403, 'forbidden', 'Forbidden', `This action requires the ${role} role.`); return null; }
  return r.user;
}
const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role });
const etag = (o) => `"${crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16)}"`;

function validateBook(b, { partial = false, patch = false } = {}) {
  const e = []; const has = (k) => b[k] !== undefined;
  if (!partial || has('title')) if (typeof b.title !== 'string' || b.title.trim().length < 1 || b.title.length > 100) e.push({ field: 'title', message: 'is required and must be 1 to 100 characters' });
  if (!partial || has('author')) if (typeof b.author !== 'string' || b.author.trim().length < 1) e.push({ field: 'author', message: 'is required and must be text' });
  if (!partial || has('price')) {
    if (typeof b.price !== 'number' || Number.isNaN(b.price)) e.push({ field: 'price', message: 'is required and must be a number' });
    else if (!patch && (b.price <= 0 || b.price > 1000)) e.push({ field: 'price', message: 'must be greater than 0 and at most 1000' });
  }
  if (!partial || has('genre')) if (!GENRES.includes(b.genre)) e.push({ field: 'genre', message: `must be one of: ${GENRES.join(', ')}` });
  if (has('isbn') && !/^\d{13}$/.test(String(b.isbn))) e.push({ field: 'isbn', message: 'must be exactly 13 digits' });
  if (has('stock') && (!Number.isInteger(b.stock) || b.stock < 0)) e.push({ field: 'stock', message: 'must be a whole number, 0 or more' });
  return e;
}
const bookV2 = (b) => ({ id: b.id, title: b.title, authors: [b.author], price: { amount: b.price, currency: 'USD' }, genre: b.genre, stock: b.stock });

// ---------- GraphQL (a tiny subset: enough to learn how to test it) ----------
const GQL_TYPES = { Book: ['id', 'title', 'author', 'price', 'genre', 'stock', 'isbn'], User: ['id', 'email', 'name', 'role'] };
function parseGraphQL(src) {
  const t = (src.match(/"(?:[^"\\]|\\.)*"|[_A-Za-z][_0-9A-Za-z]*|-?\d+(?:\.\d+)?|[{}()\[\]:,$!=]|#[^\n]*/g) || []).filter((x) => x[0] !== '#' && x !== ',');
  let i = 0; const peek = () => t[i]; const next = () => t[i++];
  const expect = (x) => { if (next() !== x) throw new Error(`Syntax Error: Expected "${x}"`); };
  const value = () => {
    const v = next();
    if (v === undefined) throw new Error('Syntax Error: Unexpected end of document');
    if (v === '$') return { variable: next() };
    if (v === 'true') return true; if (v === 'false') return false; if (v === 'null') return null;
    if (v[0] === '"') return JSON.parse(v);
    if (/^-?\d/.test(v)) return Number(v);
    return v;
  };
  const args = () => { const a = {}; if (peek() === '(') { next(); while (peek() !== ')') { const k = next(); expect(':'); a[k] = value(); } next(); } return a; };
  const selection = () => {
    expect('{'); const f = [];
    while (peek() !== '}') {
      if (peek() === undefined) throw new Error('Syntax Error: Expected "}"');
      let name = next(); let alias = name;
      if (peek() === ':') { next(); name = next(); }
      const a = args(); f.push({ alias, name, args: a, sel: peek() === '{' ? selection() : null });
    }
    next(); return f;
  };
  let op = 'query';
  if (peek() === 'query' || peek() === 'mutation') {
    op = next(); if (peek() !== '{' && peek() !== '(') next();
    if (peek() === '(') { next(); while (peek() !== ')') { expect('$'); next(); expect(':'); next(); if (peek() === '!') next(); if (peek() === '=') { next(); value(); } } next(); }
  }
  return { op, fields: selection() };
}
async function handleGraphQL(req, res, body) {
  let parsed;
  try { parsed = parseGraphQL(String(body.query || '')); } catch (e) { return send(res, 400, { errors: [{ message: e.message, extensions: { code: 'GRAPHQL_PARSE_FAILED' } }] }); }
  const vars = body.variables || {};
  const root = parsed.op === 'mutation' ? { createBook: ['Book', ['title', 'author', 'price', 'genre']] } : { books: ['[Book]', []], book: ['Book', ['id']], me: ['User', []] };
  const errors = [];
  for (const f of parsed.fields) {
    if (!root[f.name]) { errors.push({ message: `Cannot query field "${f.name}" on type "${parsed.op === 'mutation' ? 'Mutation' : 'Query'}".`, extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } }); continue; }
    for (const req of root[f.name][1]) if (f.args[req] === undefined) errors.push({ message: `Field "${f.name}" argument "${req}" is required, but it was not provided.`, extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } });
    const typeName = root[f.name][0].replace(/[\[\]]/g, '');
    if (!f.sel) errors.push({ message: `Field "${f.name}" of type "${root[f.name][0]}" must have a selection of subfields.`, extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } });
    else for (const s of f.sel) if (!GQL_TYPES[typeName].includes(s.name)) errors.push({ message: `Cannot query field "${s.name}" on type "${typeName}".`, extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } });
  }
  if (errors.length) return send(res, 400, { errors });
  const arg = (v) => (v && typeof v === 'object' && v.variable ? vars[v.variable] : v);
  const project = (obj, sel) => Object.fromEntries(sel.map((s) => [s.alias, obj[s.name]]));
  const data = {}; const execErrors = [];
  for (const f of parsed.fields) {
    const a = Object.fromEntries(Object.entries(f.args).map(([k, v]) => [k, arg(v)]));
    if (f.name === 'books') {
      let list = state.books; if (a.genre) list = list.filter((b) => b.genre === a.genre);
      if (a.limit) list = list.slice(0, a.limit);
      data[f.alias] = list.map((b) => project(b, f.sel));
    } else if (f.name === 'book') {
      const b = state.books.find((x) => x.id === a.id); data[f.alias] = b ? project(b, f.sel) : null;
    } else if (f.name === 'me') {
      const r = currentUser(req);
      if (r.error) { data[f.alias] = null; execErrors.push({ message: 'Unauthorized', path: [f.alias], extensions: { code: 'UNAUTHENTICATED' } }); } else data[f.alias] = project(r.user, f.sel);
    } else if (f.name === 'createBook') {
      const r = currentUser(req);
      if (r.error || r.user.role !== 'admin') { data[f.alias] = null; execErrors.push({ message: r.error ? 'Unauthorized' : 'Forbidden', path: [f.alias], extensions: { code: r.error ? 'UNAUTHENTICATED' : 'FORBIDDEN' } }); continue; }
      const problems = validateBook(a);
      if (problems.length) { data[f.alias] = null; execErrors.push({ message: problems.map((p) => `${p.field} ${p.message}`).join('; '), path: [f.alias], extensions: { code: 'BAD_USER_INPUT' } }); continue; }
      const b = { id: state.nextBookId++, title: a.title, author: a.author, price: a.price, genre: a.genre, isbn: undefined, stock: 0, internalCost: 0 };
      state.books.push(b); data[f.alias] = project(b, f.sel);
    }
  }
  send(res, 200, execErrors.length ? { data, errors: execErrors } : { data });
}

// ---------- OpenAPI description ----------
function openapi() {
  const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
  const json = (schema) => ({ 'application/json': { schema } });
  const problemResp = (d) => ({ description: d, content: { 'application/problem+json': { schema: ref('Problem') } } });
  return {
    openapi: '3.0.3',
    info: { title: 'Bookshop API', version: '1.0.0', description: 'Practice API for learning API testing.' },
    servers: [{ url: `http://localhost:${PORT}` }],
    paths: {
      '/books': {
        get: { summary: 'List books', parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
          { name: 'genre', in: 'query', schema: { type: 'string', enum: GENRES } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['id', 'title', '-title', 'price', '-price'] } }],
          responses: { 200: { description: 'A page of books', content: json(ref('BookList')) }, 422: problemResp('Invalid query') } },
        post: { summary: 'Create a book (admin)', requestBody: { required: true, content: json(ref('BookInput')) },
          responses: { 201: { description: 'Created', content: json(ref('Book')) }, 401: problemResp('Not signed in'), 403: problemResp('Not an admin'), 409: problemResp('Duplicate ISBN'), 422: problemResp('Invalid body') } },
      },
      '/books/{id}': {
        get: { summary: 'Get one book', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'The book', content: json(ref('Book')) }, 404: problemResp('Not found') } },
        put: { summary: 'Replace a book (admin)', responses: { 200: { description: 'Updated', content: json(ref('Book')) } } },
        patch: { summary: 'Update part of a book (admin)', responses: { 200: { description: 'Updated', content: json(ref('Book')) } } },
        delete: { summary: 'Delete a book (admin)', responses: { 204: { description: 'Deleted' } } },
      },
      '/auth/login': { post: { summary: 'Sign in', requestBody: { required: true, content: json(ref('LoginInput')) }, responses: { 200: { description: 'Tokens', content: json(ref('Token')) }, 401: problemResp('Bad credentials') } } },
      '/orders': { post: { summary: 'Create an order', responses: { 201: { description: 'Created', content: json(ref('Order')) }, 409: problemResp('Not enough stock') } } },
    },
    components: { schemas: {
      Book: { type: 'object', required: ['id', 'title', 'author', 'price', 'genre'], additionalProperties: false, properties: {
        id: { type: 'integer' }, title: { type: 'string', minLength: 1, maxLength: 100 }, author: { type: 'string' }, price: { type: 'number', exclusiveMinimum: 0, maximum: 1000 },
        genre: { type: 'string', enum: GENRES }, isbn: { type: 'string', pattern: '^\\d{13}$' }, stock: { type: 'integer', minimum: 0 } } },
      BookInput: { type: 'object', required: ['title', 'author', 'price', 'genre'], properties: { title: { type: 'string' }, author: { type: 'string' }, price: { type: 'number' }, genre: { type: 'string', enum: GENRES }, isbn: { type: 'string' }, stock: { type: 'integer' } } },
      BookList: { type: 'object', required: ['items', 'total', 'limit', 'offset'], properties: { items: { type: 'array', items: ref('Book') }, total: { type: 'integer' }, limit: { type: 'integer' }, offset: { type: 'integer' } } },
      LoginInput: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string' }, password: { type: 'string' } } },
      Token: { type: 'object', required: ['accessToken', 'refreshToken', 'tokenType', 'expiresIn'], properties: { accessToken: { type: 'string' }, refreshToken: { type: 'string' }, tokenType: { type: 'string', enum: ['Bearer'] }, expiresIn: { type: 'integer' } } },
      Order: { type: 'object', required: ['id', 'status', 'total', 'items'], properties: { id: { type: 'integer' }, status: { type: 'string', enum: ['created', 'shipped', 'cancelled'] }, total: { type: 'number' }, items: { type: 'array' } } },
      Problem: { type: 'object', required: ['type', 'title', 'status'], properties: { type: { type: 'string' }, title: { type: 'string' }, status: { type: 'integer' }, detail: { type: 'string' } } },
    } },
  };
}

// ---------- routing ----------
async function route(req, res, u, body) {
  const p = u.pathname; const m = req.method === 'HEAD' ? 'GET' : req.method; const q = u.searchParams; // HEAD is answered like GET, without the body
  let x;
  if (p === '/health') return send(res, 200, { status: 'ok', time: new Date().toISOString() });
  if (p === '/reset' && m === 'POST') { reset(); return send(res, 200, { message: 'Data reset to the starting state' }); }
  if (p === '/openapi.json') return send(res, 200, openapi());
  if (p === '/echo') return send(res, 200, { method: m, path: p, query: Object.fromEntries(q), headers: req.headers, body: body.raw });
  if (p === '/slow') return sleep(Math.min(Number(q.get('ms') || 500), 2000)).then(() => send(res, 200, { slow: true }));
  if ((x = /^\/status\/(\d{3})$/.exec(p))) return send(res, Number(x[1]), Number(x[1]) === 204 || Number(x[1]) === 304 ? undefined : { status: Number(x[1]) });
  if (p === '/flaky') {
    const key = q.get('key') || 'default'; const n = (flaky.get(key) || 0) + 1; flaky.set(key, n);
    return n <= 2 ? problem(res, 503, 'unavailable', 'Service Unavailable', `Attempt ${n} failed, try again.`, {}, { 'retry-after': '1' }) : send(res, 200, { ok: true, attempt: n });
  }
  if (p === '/limited') {
    const now = Date.now(); if (now - rate.start > 3000) rate = { start: now, count: 0 };
    rate.count++;
    const headers = { 'x-ratelimit-limit': '5', 'x-ratelimit-remaining': String(Math.max(0, 5 - rate.count)) };
    if (rate.count > 5) return problem(res, 429, 'rate-limited', 'Too Many Requests', 'Limit is 5 requests per 3 seconds.', {}, { ...headers, 'retry-after': String(Math.max(1, Math.ceil((rate.start + 3000 - now) / 1000))) });
    return send(res, 200, { ok: true, count: rate.count }, headers);
  }
  if (p === '/secure/api-key') return req.headers['x-api-key'] === API_KEY ? send(res, 200, { message: 'API key accepted' }) : problem(res, 401, 'unauthorized', 'Unauthorized', 'A valid X-API-Key header is required.');
  if (p === '/secure/basic') {
    const mm = /^Basic (.+)$/.exec(req.headers.authorization || '');
    return mm && Buffer.from(mm[1], 'base64').toString() === 'qa:secret' ? send(res, 200, { message: 'Basic auth accepted', user: 'qa' }) : problem(res, 401, 'unauthorized', 'Unauthorized', 'Valid Basic credentials are required.', {}, { 'www-authenticate': 'Basic realm="bookshop"' });
  }
  if (p === '/sink') {
    if (m === 'POST') { state.sink.push({ headers: req.headers, body: body.raw }); return send(res, 202, { received: true }); }
    return send(res, 200, state.sink.map((d) => ({ event: d.headers['x-event'], signature: d.headers['x-signature'], body: d.body })));
  }
  // --- auth ---
  if (p === '/auth/register' && m === 'POST') {
    const b = body.json; const errors = [];
    if (typeof b.email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email)) errors.push({ field: 'email', message: 'must be a valid email address' });
    if (typeof b.password !== 'string' || b.password.length < 6) errors.push({ field: 'password', message: 'must be at least 6 characters' });
    if (typeof b.name !== 'string' || !b.name.trim()) errors.push({ field: 'name', message: 'is required' });
    if (errors.length) return invalid(res, errors);
    if (state.users.some((usr) => usr.email === b.email)) return problem(res, 409, 'duplicate-email', 'Conflict', 'That email is already registered.');
    const user = { id: state.nextUserId++, email: b.email, name: b.name, role: b.role || 'customer', pw: sha(b.password) };
    state.users.push(user); return send(res, 201, publicUser(user));
  }
  if (p === '/auth/login' && m === 'POST') {
    const b = body.json; const user = state.users.find((usr) => usr.email === b.email && usr.pw === sha(String(b.password)));
    if (!user) return problem(res, 401, 'invalid-credentials', 'Unauthorized', 'Email or password is incorrect.');
    const ttl = Math.min(Math.max(Number(q.get('ttl')) || 900, 1), 900);
    const refreshToken = crypto.randomUUID(); state.refresh.set(refreshToken, user.id);
    return send(res, 200, { accessToken: sign({ sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + ttl }), refreshToken, tokenType: 'Bearer', expiresIn: ttl });
  }
  if (p === '/auth/refresh' && m === 'POST') {
    const id = state.refresh.get(body.json.refreshToken);
    if (!id) return problem(res, 401, 'invalid-refresh-token', 'Unauthorized', 'The refresh token is not valid.');
    const user = state.users.find((usr) => usr.id === id);
    return send(res, 200, { accessToken: sign({ sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + 900 }), tokenType: 'Bearer', expiresIn: 900 });
  }
  if (p === '/me' && m === 'GET') { const usr = requireUser(req, res); return usr && send(res, 200, publicUser(usr)); }
  // --- books ---
  if (p === '/books/export' && m === 'GET') {
    const accept = req.headers.accept || '*/*';
    if (accept.includes('text/csv')) { res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="books.csv"' }); return res.end(['id,title,price', ...state.books.map((b) => `${b.id},"${b.title}",${b.price}`)].join('\n') + '\n'); }
    if (accept.includes('application/json') || accept.includes('*/*')) return send(res, 200, state.books.map((b) => ({ id: b.id, title: b.title, price: b.price })));
    return problem(res, 406, 'not-acceptable', 'Not Acceptable', 'Supported types: application/json, text/csv.');
  }
  if (p === '/books' && m === 'GET') {
    const errors = []; let limit = 10; let offset = 0;
    if (q.has('limit')) { const n = Number(q.get('limit')); if (!Number.isInteger(n) || n < 0 || n > 50) errors.push({ field: 'limit', message: 'must be a whole number from 1 to 50' }); else limit = n; }
    if (q.has('offset')) { const n = Number(q.get('offset')); if (!Number.isInteger(n) || n < 0) errors.push({ field: 'offset', message: 'must be a whole number, 0 or more' }); else offset = n; }
    if (q.has('genre') && !GENRES.includes(q.get('genre'))) errors.push({ field: 'genre', message: `must be one of: ${GENRES.join(', ')}` });
    for (const k of ['minPrice', 'maxPrice']) if (q.has(k) && Number.isNaN(Number(q.get(k)))) errors.push({ field: k, message: 'must be a number' });
    if (errors.length) return invalid(res, errors);
    let list = [...state.books];
    if (q.get('q')) list = list.filter((b) => b.title.toLowerCase().includes(q.get('q').toLowerCase()));
    if (q.get('genre')) list = list.filter((b) => b.genre === q.get('genre'));
    if (q.has('minPrice')) list = list.filter((b) => b.price >= Number(q.get('minPrice')));
    if (q.has('maxPrice')) list = list.filter((b) => b.price <= Number(q.get('maxPrice')));
    if (q.get('sort')) {
      const desc = q.get('sort').startsWith('-'); const key = q.get('sort').replace(/^-/, '');
      const compare = key === 'price' ? (x1, y1) => x1.price - y1.price
        : key === 'id' ? (x1, y1) => x1.id - y1.id
        : key === 'title' ? (x1, y1) => (x1.title < y1.title ? -1 : x1.title > y1.title ? 1 : 0)
        : (x1, y1) => x1[key].localeCompare(y1[key]);
      list.sort((x1, y1) => compare(x1, y1) * (desc ? -1 : 1));
    }
    const items = list.slice(offset, limit === 0 ? undefined : offset + limit);
    return send(res, 200, { items, total: list.length, limit, offset }, { 'x-total-count': String(list.length) });
  }
  if (p === '/books' && m === 'POST') {
    const admin = requireUser(req, res, 'admin'); if (!admin) return;
    const b = body.json; const errors = validateBook(b); if (errors.length) return invalid(res, errors);
    if (b.isbn && state.books.some((x) => x.isbn === b.isbn)) return problem(res, 409, 'duplicate-isbn', 'Conflict', 'A book with that ISBN already exists.');
    const book = { id: state.nextBookId++, title: b.title, author: b.author, price: b.price, genre: b.genre, isbn: b.isbn, stock: b.stock ?? 0, internalCost: Math.round(b.price * 40) / 100 };
    state.books.push(book); return send(res, 201, book, { location: `/books/${book.id}` });
  }
  if ((x = /^\/(v2\/)?books\/([^/]+)$/.exec(p))) {
    const v2 = Boolean(x[1]); const idText = x[2];
    if (!/^\d+$/.test(idText)) return problem(res, 400, 'bad-request', 'Bad Request', 'The book id must be a whole number.');
    const book = state.books.find((b) => b.id === Number(idText));
    if (!book) return problem(res, 404, 'not-found', 'Not Found', `No book with id ${idText}.`);
    if (m === 'GET') {
      if (v2) return send(res, 200, bookV2(book));
      const tag = etag(book);
      const headers = { etag: tag, 'cache-control': 'max-age=60', deprecation: 'true', link: `</v2/books/${book.id}>; rel="successor-version"` };
      if (req.headers['if-none-match'] === tag) { res.writeHead(304, headers); return res.end(); }
      return send(res, 200, book, headers);
    }
    if (v2) return problem(res, 405, 'method-not-allowed', 'Method Not Allowed', 'Version 2 is read-only.', {}, { allow: 'GET' });
    if (m === 'PUT' || m === 'PATCH') {
      const admin = requireUser(req, res, 'admin'); if (!admin) return;
      const patch = m === 'PATCH'; const errors = validateBook(body.json, { partial: patch, patch }); if (errors.length) return invalid(res, errors);
      if (patch) Object.assign(book, ...['title', 'author', 'price', 'genre', 'isbn', 'stock'].filter((k) => body.json[k] !== undefined).map((k) => ({ [k]: body.json[k] })));
      else Object.assign(book, { title: body.json.title, author: body.json.author, price: body.json.price, genre: body.json.genre, isbn: body.json.isbn, stock: body.json.stock ?? book.stock });
      return send(res, 200, book);
    }
    if (m === 'DELETE') { const admin = requireUser(req, res, 'admin'); if (!admin) return; state.books = state.books.filter((b) => b !== book); return send(res, 204); }
    return problem(res, 405, 'method-not-allowed', 'Method Not Allowed', `${m} is not supported here.`, {}, { allow: 'GET, PUT, PATCH, DELETE' });
  }
  // --- orders ---
  if (p === '/orders' && m === 'POST') {
    const user = requireUser(req, res); if (!user) return;
    const key = req.headers['idempotency-key'];
    if (key && state.idem.has(`${user.id}:${key}`)) return send(res, 200, state.idem.get(`${user.id}:${key}`), { 'idempotent-replayed': 'true' });
    const items = body.json.items; const errors = [];
    if (!Array.isArray(items) || items.length < 1 || items.length > 10) errors.push({ field: 'items', message: 'must be a list of 1 to 10 items' });
    else items.forEach((it, i) => {
      if (!Number.isInteger(it.bookId) || !state.books.some((b) => b.id === it.bookId)) errors.push({ field: `items[${i}].bookId`, message: 'must be the id of an existing book' });
      if (!Number.isInteger(it.quantity) || it.quantity < 1 || it.quantity > 10) errors.push({ field: `items[${i}].quantity`, message: 'must be a whole number from 1 to 10' });
    });
    if (errors.length) return invalid(res, errors);
    for (const it of items) if (state.books.find((b) => b.id === it.bookId).stock < it.quantity) return problem(res, 409, 'insufficient-stock', 'Conflict', `Not enough stock for book ${it.bookId}.`);
    await sleep(20);
    let total = 0; const lines = items.map((it) => { const b = state.books.find((bk) => bk.id === it.bookId); b.stock -= it.quantity; total += b.price * it.quantity; return { bookId: b.id, quantity: it.quantity, unitPrice: b.price }; });
    const order = { id: state.nextOrderId++, userId: user.id, items: lines, total, status: 'created', createdAt: new Date().toISOString() };
    state.orders.push(order); if (key) state.idem.set(`${user.id}:${key}`, order);
    for (const h of state.hooks) {
      const payload = JSON.stringify({ event: 'order.created', data: { id: order.id, total: order.total } });
      fetch(h.url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-event': 'order.created', 'x-signature': `sha256=${crypto.createHmac('sha256', h.secret).update(payload).digest('hex')}` }, body: payload }).catch(() => {});
    }
    return send(res, 201, order, { location: `/orders/${order.id}` });
  }
  if (p === '/orders' && m === 'GET') {
    const user = requireUser(req, res); if (!user) return;
    let list = user.role === 'admin' ? state.orders : state.orders.filter((o) => o.userId === user.id);
    if (q.get('status')) list = list.filter((o) => o.status === q.get('status'));
    return send(res, 200, { items: list, total: list.length });
  }
  if ((x = /^\/orders\/(\d+)(?:\/(cancel|ship))?$/.exec(p))) {
    const user = requireUser(req, res); if (!user) return;
    const order = state.orders.find((o) => o.id === Number(x[1]));
    if (!order) return problem(res, 404, 'not-found', 'Not Found', `No order with id ${x[1]}.`);
    if (!x[2] && m === 'GET') return send(res, 200, order);
    if (x[2] === 'cancel' && m === 'POST') {
      if (order.userId !== user.id && user.role !== 'admin') return problem(res, 403, 'forbidden', 'Forbidden', 'You can only cancel your own orders.');
      if (order.status !== 'created') return problem(res, 409, 'invalid-state', 'Conflict', `A ${order.status} order cannot be cancelled.`);
      order.status = 'cancelled'; for (const it of order.items) state.books.find((b) => b.id === it.bookId).stock += it.quantity;
      return send(res, 200, order);
    }
    if (x[2] === 'ship' && m === 'POST') {
      if (user.role !== 'admin') return problem(res, 403, 'forbidden', 'Forbidden', 'This action requires the admin role.');
      if (order.status !== 'created') return problem(res, 409, 'invalid-state', 'Conflict', `A ${order.status} order cannot be shipped.`);
      order.status = 'shipped'; return send(res, 200, order);
    }
    return problem(res, 405, 'method-not-allowed', 'Method Not Allowed', `${m} is not supported here.`);
  }
  // --- reports (asynchronous) and webhooks ---
  if (p === '/reports' && m === 'POST') {
    const admin = requireUser(req, res, 'admin'); if (!admin) return;
    const id = state.nextReportId++; state.reports.set(id, Date.now());
    return send(res, 202, { id, status: 'queued' }, { location: `/reports/${id}` });
  }
  if ((x = /^\/reports\/(\d+)$/.exec(p)) && m === 'GET') {
    const admin = requireUser(req, res, 'admin'); if (!admin) return;
    const started = state.reports.get(Number(x[1])); if (!started) return problem(res, 404, 'not-found', 'Not Found', 'No such report.');
    const age = Date.now() - started;
    if (age < 600) return send(res, 200, { id: Number(x[1]), status: age < 250 ? 'queued' : 'running' });
    return send(res, 200, { id: Number(x[1]), status: 'done', result: { books: state.books.length, stockValue: Math.round(state.books.reduce((s, b) => s + b.price * b.stock, 0) * 100) / 100 } });
  }
  if (p === '/webhooks' && m === 'POST') {
    const admin = requireUser(req, res, 'admin'); if (!admin) return;
    const b = body.json; if (typeof b.url !== 'string' || !/^https?:\/\//.test(b.url) || typeof b.secret !== 'string') return invalid(res, [{ field: 'url', message: 'must be an http(s) URL, and a secret is required' }]);
    state.hooks.push({ url: b.url, secret: b.secret }); return send(res, 201, { id: state.hooks.length, url: b.url });
  }
  if (p === '/graphql' && m === 'POST') return handleGraphQL(req, res, body.json);
  return problem(res, 404, 'not-found', 'Not Found', `No route for ${m} ${p}.`);
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://${req.headers.host}`);
  const origin = req.headers.origin;
  res.setHeader('x-request-id', req.headers['x-request-id'] || crypto.randomUUID());
  res.setHeader('x-content-type-options', 'nosniff');
  if (origin === ALLOWED_ORIGIN) { res.setHeader('access-control-allow-origin', origin); res.setHeader('vary', 'Origin'); }
  if (req.method === 'OPTIONS') {
    const headers = origin === ALLOWED_ORIGIN ? { 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE', 'access-control-allow-headers': 'Authorization, Content-Type', 'access-control-max-age': '600' } : {};
    res.writeHead(204, headers); return res.end();
  }
  const raw = await readBody(req);
  if (raw.tooLarge) return problem(res, 413, 'payload-too-large', 'Payload Too Large', 'The request body must be 100 KB or smaller.');
  let json = {};
  const hasBody = raw.raw.length > 0;
  const freeForm = u.pathname === '/echo' || u.pathname === '/sink';
  if (hasBody && !freeForm) {
    if (!(req.headers['content-type'] || '').includes('application/json')) return problem(res, 415, 'unsupported-media-type', 'Unsupported Media Type', 'Send the body as application/json.');
    try { json = JSON.parse(raw.raw); } catch { return problem(res, 400, 'malformed-json', 'Bad Request', 'The request body is not valid JSON.'); }
    if (json === null || typeof json !== 'object' || Array.isArray(json)) json = {};
  }
  try { await route(req, res, u, { raw: raw.raw, json }); } catch (err) {
    if (!res.headersSent) return problem(res, 500, 'internal-error', 'Internal Server Error', err.stack);
    res.end();
  }
});
server.listen(PORT, () => console.log(`Bookshop API running at http://localhost:${PORT}  (stop it with Ctrl+C)`));
