# API Testing with Postman from Zero to Advanced: A 41-Day Guide for Functional Testers

This guide takes you from "what is an API?" to designing, automating and reporting a professional API test suite in Postman. It is written for **functional testers**: people who already know how to think about requirements, test cases, test data, bugs and regression, but have never tested an API. You do not need to be a programmer. You study one topic per day, about 45 to 60 minutes. Every day tells you what to build, run and check.

## Read this first

**Who this is for, and what you need**

- You know the basics of testing (test cases, expected results, bug reports). You have tested applications through a screen; now you will test them through their API, which is usually faster, earlier and more precise.
- No programming experience is required. Postman scripts use a little JavaScript, and Day 8 teaches exactly the part you need, from zero.
- Software: the **Postman desktop app** (free account), **Node.js** (LTS version, needed only to run the practice API and, later, Newman), and any text editor. Windows, macOS and Linux all work.
- Postman updates its screens often. This guide describes each step by **what it does** ("open the Scripts tab", "choose Bearer Token") so you can find it even if a label has moved. The requests and scripts do not depend on the layout.

**Setup (do this once, before Day 1)**

1. Install Postman from postman.com/downloads and create a free account.
2. Install Node.js from nodejs.org (choose the LTS download). Open a terminal (Terminal on macOS, PowerShell on Windows) and type `node --version`. You should see a version number.
3. Create a folder named api-course and save the file **bookshop-server.js** (provided with this guide, and printed in Appendix B) inside it.
4. In the terminal, go to that folder and run `node bookshop-server.js`. You should see "Bookshop API running at http://localhost:4300". Leave this window open while you work; press Ctrl+C to stop it.

**The practice API**

Real systems change and may not be yours to test, so this guide ships its own small web service: an online **bookshop** with books, users, orders, reports and webhooks. It runs only on your computer, keeps everything in memory, and can be reset at any time with one request. Like real software it has **a handful of hidden defects** for you to find; the guide points them out as you learn the matching skills, and Day 40 is a bug hunt. Test accounts: customers `alice@example.com` (password `alice-pass`) and `bob@example.com` (`bob-pass`), and administrator `admin@example.com` (`admin-pass`).

**Course files** (provided with this guide)

- `bookshop-server.js`: the practice API.
- `Bookshop_API_Course.postman_collection.json`: every request and script from the Answers sections, organised by day, ready to import into Postman.
- `Bookshop_API_Local.postman_environment.json`: the environment (variables) used by the guide.
- `data/*.csv`: the data files used on the data-driven days.

The files let you compare your own work with the answers. Build the requests yourself first; that is where the learning happens. (The small practice scripts of Day 8 do not need a request, so they appear only in the guide. Open the collection's 00 Setup folder first, as Day 10 explains.)

**How each day works**

1. **Concept description**: the idea in plain language, and why a functional tester needs it.
2. **How we will learn it**: the steps for the day.
3. **Practice questions**: ordered from easy to hard. Predict the result before you send a request.
4. **Answers**: the requests and scripts, plus explanations where a picture would be needed.

**How requests and scripts are written in the Answers**

Each request is written like this:

```text
# Name of the request
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Example" }
```

The first line is the request name. Then come the method and URL, the headers (one per line), a blank line, and the body. In Postman you type the method and URL in the top bar, add each header in the **Headers** tab, and put the body in **Body → raw → JSON**. Names in double curly braces, such as `{{baseUrl}}`, are **variables** (Day 6). Scripts follow the request they belong to and begin with a label:

- `// Pre-request` runs before the request is sent (Scripts tab, pre-request section).
- `// Tests` runs after the response arrives (Scripts tab, post-response section; older versions call it the **Tests** tab).
- `// Folder pre-request`, `// Folder tests`, `// Collection pre-request` and `// Collection tests` run for every request in a folder or in the whole collection.
- `// Run` marks a small practice script that does not need a request.

A request that must be run at the start of every practice session carries the line `# setup` and lives in the **00 Setup** folder (Day 10). A request that runs once for every row of a data file carries `# iterations: filename.csv`.

**Tests named "BUG" are supposed to fail.** When a check describes how the API *should* behave and the practice API currently behaves wrongly, the test name starts with `BUG:` and it shows **red** in Postman until the defect is fixed. A red BUG test means "you found a real defect", not "you made a mistake".

**Ground rules**

- Type or build every request yourself. Reading is not enough; you learn by sending requests and reading responses.
- Start each practice session with the server running and, from Day 10, with the **00 Setup** folder run (it resets the data and signs in the three users). Tokens last 15 minutes; if a request answers 401 "expired", run the setup folder again.
- Before you send a request, say what status code and body you expect. A wrong prediction is the fastest way to learn.
- Only test systems you own or have written permission to test. The security techniques in this guide are for your practice API and for authorised testing.
- Every script in the Answers was run against the practice API using a simulator of Postman's script environment. That is a strong check but not Postman itself: if something behaves differently in your version of Postman, trust Postman's own documentation and note exactly what differs.

**Course map**

- Module 1, Foundations: Days 1 to 7
- Module 2, Testing responses and building flows: Days 8 to 14
- Module 3, Designing functional API tests: Days 15 to 22
- Module 4, Advanced Postman and API behaviours: Days 23 to 30
- Module 5, Automation, reporting, protocols, security and performance: Days 31 to 37
- Module 6, Strategy, capstones and interview preparation: Days 38 to 41
- Appendix A, practice method, interview explanations, cheat sheets and free resources
- Appendix B, the practice API source and its known-defect list

---

## Module 1: Foundations

### Day 1: What an API is, and what API testing is

**Concept description**

An **API** (Application Programming Interface) is a way for one program to ask another program to do something or to give it data. Think of a restaurant. You (the **client**) do not walk into the kitchen. You give your order to a waiter (the **API**), the kitchen (the **server**) prepares it, and the waiter brings back a result. The order is the **request**; what comes back is the **response**. A web or phone app works the same way: when you tap "Add to cart", the app sends a request to a server and shows what the response says. Most modern APIs are **web APIs** that send requests over **HTTP** (the language of the web) and exchange data as **JSON**, a plain text format. **API testing** means acting as the client yourself: you send requests directly, with no screen in between, and check the responses. As a functional tester you verify that each request does what the requirements say: correct data comes back, invalid input is rejected with a clear message, only permitted people can do things, and changes are really saved. API tests are valuable because they are **fast** (no screen to load), **early** (they can run before the screen exists), **precise** (you see exactly what the server said) and **stable** (they do not break when a button moves). They complement, not replace, tests through the screen.

**How we will learn it**

1. Look at a real website's network traffic to see APIs working behind the screen.
2. Learn the five parts of every request-response pair.
3. Decide which checks belong at the API level and which at the screen level.
4. Install Postman and make a workspace for the course.

**Practice questions**

1. (Easy) Open any website in your browser, open the developer tools (F12), go to the Network tab and filter by Fetch/XHR. Reload the page. Find one request that returns JSON and write down its URL, method and status.
2. (Easy) In the example request and response below, name the method, the URL, one request header, the request body, the status code, one response header and the response body.
3. (Medium) Write the five checks you would make on a "log in" API before looking at the screen.
4. (Medium) For six checks, decide whether they are better made through the API or through the screen.
5. (Easy) Install Postman, sign in, and create a workspace named API Testing Course.

**Answers**

```text
# the example for question 2
POST https://shop.example.com/api/login
Content-Type: application/json

{ "email": "ana@example.com", "password": "secret1" }

HTTP/1.1 200 OK
Content-Type: application/json

{ "token": "abc123", "name": "Ana" }
```

1. Look for a line such as `GET .../api/products?page=1`, status 200, type `fetch` or `xhr`. Click it and open the **Preview** or **Response** tab to see the JSON. That request is the API call behind the page.
2. Method: POST. URL: `https://shop.example.com/api/login`. Request header: `Content-Type: application/json`. Request body: the JSON with email and password. Status code: 200 (OK). Response header: `Content-Type: application/json`. Response body: the JSON with token and name.
3. (a) Correct email and password return 200 and a token. (b) A wrong password returns 401 and no token. (c) A missing email or password returns an error saying which field is missing. (d) The token is accepted by a protected request, and an invalid token is rejected. (e) The response never contains the password or other private data.
4. API level: input validation rules (empty name rejected), business rules (discount calculation), error codes and messages, permissions (customer cannot delete a product). Screen level: layout and wording, button states, a visual flow across several pages. Best practice: test rules through the API and keep a few screen tests for the main journeys.
5. Postman has a sidebar with your collections and environments, a tab bar for requests, and a Console. Create a workspace from the workspace menu at the top left; choose a personal workspace so your work stays private.

---

### Day 2: The practice API and your first requests

**Concept description**

Today you start the practice API and send your first requests. The Postman window has four areas you will use constantly. The **sidebar** holds your collections (folders of saved requests). The **request builder** has the method list and URL bar, a **Send** button, and tabs underneath for **Params**, **Authorization**, **Headers**, **Body** and **Scripts**. The **response viewer** shows the **Body** (in Pretty, Raw or Preview form), **Cookies**, **Headers** and **Test Results**, and displays the **status code**, **time** and **size** at the top right. The **Console** (View menu → Show Postman Console) logs every request and response in full, which is invaluable when something is unclear. A **collection** is a folder of requests; save all your work in one named "Bookshop API – My Tests". Remember the base address of the practice API: `http://localhost:4300`. Everything after it is the **path** of one resource, such as `/books`.

**How we will learn it**

1. Start the server and check it in a browser.
2. Send your first GET request from Postman and read each part of the response.
3. Read a list, a single item and an error.
4. Save the requests in a collection.

**Practice questions**

1. (Easy) Send a GET request to the health address and read the status code, time and size.
2. (Easy) Get the list of books and find the total number of books.
3. (Easy) Get the book with id 3 and read its title and price.
4. (Easy) Get the book with id 9999 and read the status code and the error message.
5. (Easy) Open the address of the API description (OpenAPI document) in your browser and in Postman. Write down three paths you find.

**Answers**

```http
# Health check
GET http://localhost:4300/health
```

```js
// Tests
pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
pm.test("The service reports ok", function () { pm.expect(pm.response.json().status).to.eql("ok"); });
```

```http
# List books
GET http://localhost:4300/books
```

```js
// Tests
pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
pm.test("There are 12 books at the start", function () { pm.expect(pm.response.json().total).to.eql(12); });
```

```http
# Get book 3
GET http://localhost:4300/books/3
```

```js
// Tests
pm.test("Book 3 is the Pocket Guide", function () {
  const book = pm.response.json();
  pm.expect(book.title).to.eql("Pocket Guide");
  pm.expect(book.price).to.eql(1.1);
});
```

```http
# Get a book that does not exist
GET http://localhost:4300/books/9999
```

```js
// Tests
pm.test("Status code is 404", function () { pm.response.to.have.status(404); });
pm.test("The error explains what happened", function () { pm.expect(pm.response.json().detail).to.include("9999"); });
```

```http
# Read the API description
GET http://localhost:4300/openapi.json
```

```js
// Tests
pm.test("The description lists the books path", function () { pm.expect(pm.response.json().paths).to.have.property("/books"); });
```

1 to 5 explained: the **status code** (200, 404) is the server's one-word answer; the **time** (a few milliseconds locally) and **size** show performance; the **Body** holds the data. In question 2 the number is the `total` field of the JSON. In question 4 notice the error is JSON too: a `title`, a `status` and a human-readable `detail`. In question 5 the paths are keys under `paths`, for example `/books`, `/books/{id}`, `/auth/login`, `/orders`. The curly braces in `/books/{id}` mean "any book id goes here". Postman can import this document and create requests for you (Day 5).

---

### Day 3: HTTP in detail

**Concept description**

Every request has a **method** (what you want to do), a **URL** (which resource), **headers** (extra information) and sometimes a **body** (data you send). The common methods: **GET** reads data, **POST** creates something or triggers an action, **PUT** replaces something completely, **PATCH** changes part of something, **DELETE** removes something. **GET** is **safe** (it must not change anything). **GET, PUT and DELETE are idempotent**: doing them twice has the same effect as once. POST is not idempotent (two posts can create two orders), which matters for retries. The **status code** in every response tells you the outcome by its first digit: **2xx** success (200 OK, 201 Created, 204 No Content), **3xx** redirection or "nothing changed" (304 Not Modified), **4xx** the client made a mistake (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 405 Method Not Allowed, 409 Conflict, 415 Unsupported Media Type, 422 Unprocessable Content, 429 Too Many Requests) and **5xx** the server failed (500 Internal Server Error, 503 Service Unavailable). A URL looks like `http://localhost:4300/books?genre=tech&limit=2`: scheme, host and port, **path**, and **query string** (after the `?`, as `name=value` pairs joined with `&`). **Headers** you will meet: `Content-Type` (what the body is), `Accept` (what you want back), `Authorization` (who you are), `Location` (where something was created), `Cache-Control` and `ETag` (caching). 401 means "I do not know who you are"; 403 means "I know who you are, but you may not do this".

**How we will learn it**

1. Send requests that return different status codes on purpose.
2. Use the echo address to see exactly what Postman sent.
3. Read the headers of a normal response.
4. Learn the safe and idempotent methods.

**Practice questions**

1. (Easy) Send requests to the status helper for 204, 404 and 500, and write down what the body and the status text look like for each.
2. (Medium) Use the echo address with a custom header and a query string, and find both in the response.
3. (Medium) Send a POST with a plain text body to the echo address and find how the server saw the body and its Content-Type.
4. (Easy) Send a HEAD request for book 1 and compare it with GET.
5. (Easy) In the response to GET /books/1, find Content-Type, X-Request-ID and Cache-Control.

**Answers**

```http
# Status helper 204
GET {{baseUrl}}/status/204
```

```js
// Tests
pm.test("204 means success without a body", function () { pm.response.to.have.status(204); pm.expect(pm.response.text()).to.eql(""); });
```

```http
# Status helper 404
GET {{baseUrl}}/status/404
```

```js
// Tests
pm.test("404 is a client error", function () { pm.response.to.be.clientError; });
```

```http
# Status helper 500
GET {{baseUrl}}/status/500
```

```js
// Tests
pm.test("500 is a server error", function () { pm.response.to.be.serverError; });
```

```http
# Echo with a header and a query string
GET {{baseUrl}}/echo?colour=blue&size=2
X-Demo: hello
```

```js
// Tests
pm.test("The server saw my query string and my header", function () {
  const seen = pm.response.json();
  pm.expect(seen.query).to.eql({ colour: "blue", size: "2" });
  pm.expect(seen.headers["x-demo"]).to.eql("hello");
});
```

```http
# Echo a plain text body
POST {{baseUrl}}/echo
Content-Type: text/plain

Just some words
```

```js
// Tests
pm.test("The server saw a text body", function () {
  const seen = pm.response.json();
  pm.expect(seen.body).to.eql("Just some words");
  pm.expect(seen.headers["content-type"]).to.include("text/plain");
});
```

```http
# HEAD book 1
HEAD {{baseUrl}}/books/1
```

```js
// Tests
pm.test("HEAD returns the headers but no body", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.text()).to.eql("");
  pm.response.to.have.header("ETag");
});
```

```http
# Read the headers of book 1
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("Useful headers are present", function () {
  pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
  pm.expect(pm.response.headers.has("X-Request-ID")).to.be.true;
  pm.expect(pm.response.headers.get("Cache-Control")).to.eql("max-age=60");
});
```

Reading notes. Question 1: the helper returns exactly the status you ask for, so you can see how Postman displays each class of response. A 204 has no body, which is why the Body area is empty. Question 4: HEAD is like GET without the body; use it to check a resource exists or has changed. Safe and idempotent summary: GET and HEAD are safe and idempotent; PUT and DELETE are idempotent but change data; POST is neither; PATCH is usually not idempotent. When you later test retries (Day 27) this table decides which requests are safe to repeat.

---

### Day 4: JSON for testers

**Concept description**

**JSON** is how most APIs write data. It is plain text with strict rules, and you will read and write it all day. An **object** is a set of named values in curly braces: `{ "title": "Dune", "price": 9.99 }`. An **array** is an ordered list in square brackets: `[ "tech", "science" ]`. Values can be a **string** (in double quotes), a **number** (no quotes), `true` or `false`, `null` (meaning "nothing"), or another object or array, so data can be nested: `{ "items": [ { "id": 1 }, { "id": 2 } ] }`. The rules that trip up beginners: names and strings use **double quotes** (not single), there is **no comma after the last item**, there are no comments, and **a number in quotes is a string** (`"9.99"` is not `9.99`), which matters when testing types. To refer to a value deep inside, testers think in paths: `items[0].title` means "the title of the first item". In Postman, set the body type to **raw** and the format to **JSON**, and use the **Beautify** button to spot mistakes. A response body that is not valid JSON usually comes with an error status; reading that error is part of the job.

**How we will learn it**

1. Spot and fix invalid JSON.
2. Register a user by sending a JSON body.
3. Read values from nested JSON.
4. Send broken JSON on purpose and read the error.
5. Check the type of each field.

**Practice questions**

1. (Easy) Find the four mistakes in this JSON: `{ 'name': "Ada", "age": "36", "tags": ["a", "b",], }`.
2. (Easy) Register a new user by POST with a unique email, name and password, and check the answer is 201 with role customer.
3. (Medium) Get three books and read the title of the first one, then check that the items are an array.
4. (Medium) Send a body that is not valid JSON to the register address and read the error.
5. (Medium) Check the data type of each field of book 1.

**Answers**

Question 1: (1) single quotes around `name`, (2) `age` is written as a string `"36"` where a number is probably intended, (3) a trailing comma after `"b"`, (4) a trailing comma after the last pair. Fixed: `{ "name": "Ada", "age": 36, "tags": ["a", "b"] }`.

```http
# Register a user
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "{{$randomEmail}}", "password": "secret1", "name": "Test User" }
```

```js
// Tests
pm.test("User created", function () { pm.response.to.have.status(201); });
pm.test("The new user is a customer and has an id", function () {
  const user = pm.response.json();
  pm.expect(user.id).to.be.a("number");
  pm.expect(user.role).to.eql("customer");
  pm.expect(user).to.not.have.property("password");
});
```

```http
# Three books
GET {{baseUrl}}/books?limit=3
```

```js
// Tests
pm.test("items is an array of three, and the first has a title", function () {
  const body = pm.response.json();
  pm.expect(body.items).to.be.an("array").with.lengthOf(3);
  pm.expect(body.items[0].title).to.be.a("string");
});
```

```http
# Broken JSON
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "broken@example.com", "password": "secret1", }
```

```js
// Tests
pm.test("Broken JSON is rejected with 400", function () { pm.response.to.have.status(400); });
pm.test("The error says the JSON is malformed", function () { pm.expect(pm.response.json().type).to.include("malformed-json"); });
```

```http
# Field types of book 1
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("Each field has the expected type", function () {
  const book = pm.response.json();
  pm.expect(book.id).to.be.a("number");
  pm.expect(book.title).to.be.a("string");
  pm.expect(book.price).to.be.a("number");
  pm.expect(book.stock).to.be.a("number");
  pm.expect(book.genre).to.be.a("string");
});
```

---

### Day 5: REST conventions and reading API documentation

**Concept description**

Most web APIs follow **REST** conventions, which make them predictable. The URL names a **resource** (a noun: books, orders, users), not an action. A **collection** lives at `/books`, one **item** at `/books/3`. The method says what to do: `GET /books` lists, `POST /books` creates, `GET /books/3` reads one, `PUT /books/3` replaces it, `PATCH /books/3` edits part of it, `DELETE /books/3` removes it. A value that identifies one item goes in the **path** (`/books/3`, a **path parameter**); options that shape a list go in the **query string** (`?genre=tech&sort=-price&limit=10&offset=20`, **query parameters** for filtering, sorting and paging). Lists are usually **paginated** (returned in pages) so they stay small. Many APIs are **versioned** (`/v2/books`) so that changes do not break existing clients. APIs are described in a machine-readable document, most often **OpenAPI** (formerly Swagger), which lists every path, method, parameter, request body, response and error. For a tester the OpenAPI document is the equivalent of a requirements specification: it tells you what to test. Postman can **import** it (Import button, paste a link or choose the file) and create a collection with a request for every operation.

**How we will learn it**

1. Read the OpenAPI document of the practice API.
2. Extract the list of paths automatically with a small script.
3. Use query parameters to filter a list and check the result.
4. Turn one operation of the specification into test ideas.
5. Judge the design of some URLs.

**Practice questions**

1. (Easy) Fetch the OpenAPI document and check it describes the Bookshop API.
2. (Medium) Check that the document lists the paths `/books`, `/books/{id}` and `/auth/login`.
3. (Medium) Get books of genre science, limited to two, and check every returned book is science.
4. (Medium) From the specification for `GET /books/{id}`, list five test ideas.
5. (Easy) Say what is wrong with these URLs: `GET /getAllBooks`, `POST /books/delete/3`, `GET /book`.

**Answers**

```http
# OpenAPI document
GET {{baseUrl}}/openapi.json
```

```js
// Tests
pm.test("The document describes the Bookshop API", function () { pm.expect(pm.response.json().info.title).to.eql("Bookshop API"); });
pm.test("The expected paths are documented", function () {
  const paths = Object.keys(pm.response.json().paths);
  pm.expect(paths).to.include.members(["/books", "/books/{id}", "/auth/login"]);
});
```

```http
# Science books, two of them
GET {{baseUrl}}/books?genre=science&limit=2
```

```js
// Tests
pm.test("Exactly two books came back, all of them science", function () {
  const items = pm.response.json().items;
  pm.expect(items).to.have.lengthOf(2);
  items.forEach(function (book) { pm.expect(book.genre).to.eql("science"); });
});
```

Question 4, test ideas for `GET /books/{id}` from the specification (parameter id is an integer; responses 200 and 404): (1) an existing id returns 200 and all required fields; (2) an id that does not exist returns 404 with the error format; (3) a text id such as `abc` returns a client error, not a server error; (4) id 0 and a very large id behave sensibly; (5) the response matches the documented schema (type of every field). Each idea becomes one or more requests with tests.

Question 5: `/getAllBooks` puts a verb in the URL (use `GET /books`); `POST /books/delete/3` uses POST and an action word for something DELETE already means (use `DELETE /books/3`); `/book` is singular for a collection (use `/books`). Predictable URLs are easier to test because the rules repeat across resources.

---

### Day 6: Collections, environments and variables

**Concept description**

A **collection** organises your requests, and **folders** inside it group them (for example by feature). Good names matter: `Books - create - valid` beats `New Request 7`. **Variables** let you write a value once and use it everywhere with double curly braces, so you never retype an address or a token. Postman has several **scopes**, from widest to narrowest: **global**, **collection**, **environment**, **data** (from a file in the Runner) and **local** (for one request run). When the same name exists in several scopes, **the narrowest wins**: local, then data, then environment, then collection, then global. An **environment** is a named set of variables for one place you test (Local, Staging, Production); switching environments changes the base address for every request, so the same tests run anywhere. Each variable has an **initial value** (shared with your team when you share the environment) and a **current value** (stays on your machine, ideal for tokens and passwords). Remember to **select the environment** in the top-right corner, because a variable that shows red or stays as `{{name}}` in the URL usually means the environment is not selected or the name is misspelled. Postman also provides **dynamic variables** that generate fresh data on every send: `{{$guid}}` (a unique id), `{{$timestamp}}`, `{{$randomInt}}` and `{{$randomEmail}}`.

**How we will learn it**

1. Create the Bookshop Local environment and select it.
2. Replace the typed address in your requests with a variable.
3. Use dynamic variables to generate unique data.
4. Prove the order of precedence with a small script.
5. Organise your collection into folders.

**Practice questions**

1. (Easy) Create an environment named Bookshop Local with the variables in the table below, and select it.
2. (Easy) Change your saved requests to start with `{{baseUrl}}` instead of the typed address.
3. (Medium) Send a registration with a unique email using a dynamic variable, and see in the Console what value was sent.
4. (Medium) Show that when the same variable exists as global, collection, environment and local, the local one wins, and when removed the next one wins.
5. (Easy) Create the folders 01 Basics, 02 Books and 03 Orders and move your requests into them.

**Answers**

The environment **Bookshop Local**:

| Variable | Initial value |
| --- | --- |
| baseUrl | `http://localhost:4300` |
| aliceEmail | `alice@example.com` |
| alicePassword | `alice-pass` |
| bobEmail | `bob@example.com` |
| bobPassword | `bob-pass` |
| adminEmail | `admin@example.com` |
| adminPassword | `admin-pass` |
| apiKey | `bookshop-demo-key` |

Mark the password variables and the API key as **secret** type, so their values are hidden on screen. Tokens will be added to this environment automatically on Day 10.

```http
# Register with a unique email
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "qa-{{$guid}}@example.com", "password": "secret1", "name": "Dynamic User" }
```

```js
// Tests
pm.test("Created with a generated email", function () {
  pm.response.to.have.status(201);
  pm.expect(pm.response.json().email).to.match(/^qa-[0-9a-f-]{36}@example\.com$/);
});
```

```js
// Run
pm.globals.set("level", "global");
pm.collectionVariables.set("level", "collection");
pm.environment.set("level", "environment");
pm.variables.set("level", "local");
pm.test("The narrowest scope wins: local", function () { pm.expect(pm.variables.get("level")).to.eql("local"); });
pm.variables.unset("level");
pm.test("Without local, the environment wins", function () { pm.expect(pm.variables.get("level")).to.eql("environment"); });
pm.environment.unset("level");
pm.test("Without the environment value, the collection wins", function () { pm.expect(pm.variables.get("level")).to.eql("collection"); });
pm.collectionVariables.unset("level");
pm.test("Without collection, the global value remains", function () { pm.expect(pm.variables.get("level")).to.eql("global"); });
pm.globals.unset("level");
```

Questions 2 and 5 are done in Postman's screens: edit each URL so it begins with `{{baseUrl}}`, then drag requests into folders (or use the three-dot menu → Add folder). When a variable is working, hovering over it in the URL bar shows its current value and its scope.

---

### Day 7: Checkpoint 1, Foundations

**Concept description**

No new concepts. You combine Days 1 to 6: sending requests, reading status codes, headers and JSON, using variables, and organising a collection. Spend about 15 minutes per problem. Use `{{baseUrl}}` in every request and write a one-line expected result before each send.

**How we will learn it**

1. Solve each problem without looking at the answers.
2. Compare each result with your prediction.
3. Re-read the matching day for any problem that took over 15 minutes.

**Practice questions**

1. (Easy) Get book 5 and write down its title, price and genre.
2. (Easy) Get the genres tech and fiction lists and report how many books each has.
3. (Medium) Send an unknown path and describe the response.
4. (Medium) Register a user, then try to register the same email again, and explain the difference.
5. (Medium) Make a table of the status codes you have seen so far and what each meant.

**Answers**

```http
# Checkpoint: book 5
GET {{baseUrl}}/books/5
```

```js
// Tests
pm.test("Book 5 has the expected data", function () {
  const book = pm.response.json();
  pm.expect(book.title).to.eql("A Brief History of Time");
  pm.expect(book.price).to.eql(14.99);
  pm.expect(book.genre).to.eql("science");
});
```

```http
# Checkpoint: tech books
GET {{baseUrl}}/books?genre=tech
```

```js
// Tests
pm.test("There are four tech books", function () { pm.expect(pm.response.json().total).to.eql(4); });
```

```http
# Checkpoint: fiction books
GET {{baseUrl}}/books?genre=fiction
```

```js
// Tests
pm.test("There are three fiction books", function () { pm.expect(pm.response.json().total).to.eql(3); });
```

```http
# Checkpoint: unknown path
GET {{baseUrl}}/shelves
```

```js
// Tests
pm.test("An unknown path gives 404 with an error body", function () {
  pm.response.to.have.status(404);
  pm.expect(pm.response.json().title).to.eql("Not Found");
});
```

```http
# Checkpoint: register once
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "checkpoint@example.com", "password": "secret1", "name": "Checkpoint" }
```

```js
// Tests
pm.test("First registration succeeds", function () { pm.response.to.have.status(201); });
```

```http
# Checkpoint: register the same email again
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "checkpoint@example.com", "password": "secret1", "name": "Checkpoint" }
```

```js
// Tests
pm.test("A duplicate email is a conflict", function () {
  pm.response.to.have.status(409);
  pm.expect(pm.response.json().detail).to.include("already registered");
});
```

Question 5, the table so far: 200 OK (read worked); 201 Created (a user was created); 204 No Content (success, no body); 400 Bad Request (malformed JSON); 404 Not Found (no such book or path); 409 Conflict (the email already exists); 500 Internal Server Error (the helper, standing for a server fault). Notice that the same operation (register) gave 201 the first time and 409 the second: **API behaviour depends on the current data**, which is why test data management (Day 21) matters so much.

---

## Module 2: Testing responses and building flows

### Day 8: JavaScript survival kit for Postman

**Concept description**

Postman checks responses with small scripts written in **JavaScript**. You do not need to become a programmer: a few ideas cover almost everything. A **variable** stores a value: `const title = "Dune"` (cannot be reassigned) or `let count = 0` (can be). **Text** goes in quotes, and a **template literal** in backticks can insert values: `` `Book ${title}` ``. **Numbers** support arithmetic; remember that computers store decimals imperfectly (`0.1 + 0.2` is `0.30000000000000004`), which is a classic source of money bugs. Compare with **`===`** (equal, same type) and **`!==`**. An **array** is a list: `const genres = ["tech", "fiction"]`, with `genres[0]` the first item, `genres.length` the count, and helpers such as `includes`, `find`, `filter`, `map`, `some` and `every` to search or check every item. An **object** holds named values: `const book = { title: "Dune", price: 9.99 }`, read with `book.title` or `book["title"]`. A **function** is a named recipe: `function double(n) { return n * 2 }`, or in short **arrow** form `(n) => n * 2`. `if (...) { ... } else { ... }` makes decisions, and `for (const item of list) { ... }` repeats something for each item. `JSON.parse(text)` turns JSON text into an object and `JSON.stringify(object)` does the reverse. `try { ... } catch (error) { ... }` handles a failure without stopping the script. `console.log(value)` writes to the Postman Console, your main debugging tool. Semicolons are optional but tidy; the whole language is case-sensitive.

**How we will learn it**

1. Practise each idea in a small script that checks itself with `pm.test`.
2. Run the scripts in the Scripts tab of any request (their results appear under Test Results).
3. Use `console.log` and open the Postman Console to see the output.

**Practice questions**

1. (Easy) Store a title and a price in variables, build a sentence with a template literal, and check its text and the type of the price.
2. (Easy) Show that `0.1 + 0.2` is not exactly 0.3, then round a price to two decimals correctly.
3. (Medium) With an array of prices, check how many items it has, whether it includes a value, and find the cheapest, the items above 10, and whether all prices are positive.
4. (Medium) With a book object, read fields in two ways, add a field, list its keys, and convert it to JSON text and back.
5. (Medium) Write a function that safely reads JSON text and returns null for invalid text, and use if/else to classify a price as cheap or expensive.

**Answers**

```js
// Run
const title = "Dune";
let price = 9.99;
const sentence = `The book ${title} costs ${price}`;
console.log(sentence);
pm.test("Template literal builds the sentence", function () { pm.expect(sentence).to.eql("The book Dune costs 9.99"); });
pm.test("price is a number, not text", function () { pm.expect(price).to.be.a("number"); });
```

```js
// Run
const sum = 0.1 + 0.2;
pm.test("Decimals are not stored exactly", function () { pm.expect(sum).to.not.equal(0.3); });
const rounded = Math.round(sum * 100) / 100;
pm.test("Rounding to two decimals gives 0.3", function () { pm.expect(rounded).to.equal(0.3); });
pm.test("toFixed returns text, not a number", function () { pm.expect((3.456).toFixed(2)).to.eql("3.46"); });
```

```js
// Run
const prices = [8.5, 12, 15.5, 9.99];
pm.test("count", function () { pm.expect(prices).to.have.lengthOf(4); });
pm.test("includes", function () { pm.expect(prices).to.include(12); });
pm.test("cheapest", function () { pm.expect(Math.min(...prices)).to.eql(8.5); });
pm.test("filter keeps prices above 10", function () { pm.expect(prices.filter((p) => p > 10)).to.eql([12, 15.5]); });
pm.test("every price is positive", function () { pm.expect(prices.every((p) => p > 0)).to.be.true; });
pm.test("some price is above 15", function () { pm.expect(prices.some((p) => p > 15)).to.be.true; });
const titles = ["Dune", "Cosmos"];
pm.test("find returns the first match", function () { pm.expect(titles.find((t) => t.startsWith("C"))).to.eql("Cosmos"); });
pm.test("map transforms every item", function () { pm.expect(titles.map((t) => t.toUpperCase())).to.eql(["DUNE", "COSMOS"]); });
let total = 0;
for (const p of prices) { total += p; }
pm.test("a loop can add things up", function () { pm.expect(Math.round(total * 100) / 100).to.eql(45.99); });
```

```js
// Run
const book = { title: "Dune", price: 9.99 };
pm.test("two ways to read a field", function () { pm.expect(book.title).to.eql(book["title"]); });
book.genre = "fiction";
pm.test("a field can be added", function () { pm.expect(Object.keys(book)).to.eql(["title", "price", "genre"]); });
const text = JSON.stringify(book);
pm.test("stringify gives JSON text", function () { pm.expect(text).to.eql('{"title":"Dune","price":9.99,"genre":"fiction"}'); });
pm.test("parse turns it back into an object", function () { pm.expect(JSON.parse(text).price).to.eql(9.99); });
pm.test("a field can be checked for", function () { pm.expect("isbn" in book).to.be.false; });
```

```js
// Run
function safeParse(text) {
  try { return JSON.parse(text); } catch (error) { return null; }
}
pm.test("valid JSON is parsed", function () { pm.expect(safeParse('{"a":1}')).to.eql({ a: 1 }); });
pm.test("invalid JSON gives null instead of an error", function () { pm.expect(safeParse("{broken")).to.be.null; });
const classify = (price) => { if (price < 10) { return "cheap"; } else { return "expensive"; } };
pm.test("if and else make decisions", function () { pm.expect(classify(9.99)).to.eql("cheap"); pm.expect(classify(45)).to.eql("expensive"); });
```

Notes. In question 3, `(p) => p > 10` is an arrow function: "for each p, is p greater than 10?". Reading these scripts line by line is the real exercise: if you can say in words what each line does, you can read any Postman script in this guide. When a script fails, the Test Results panel shows the line of text from the failing check; the Console shows any `console.log` output and script errors.

---

### Day 9: Writing assertions

**Concept description**

An **assertion** is a check with a clear pass or fail, the API equivalent of an expected result. In Postman you group checks into **tests** with `pm.test("name", function () { ... })`; inside, `pm.expect(actual).to...` states what must be true. A test **passes** if no check inside it fails. Write test names as plain statements of the requirement ("Price is a positive number"), so a failing name tells you what broke without opening the script. The response is available as `pm.response`: its status as `pm.response.code` and `pm.response.to.have.status(200)`, the time as `pm.response.responseTime` (milliseconds), headers as `pm.response.headers.get("Content-Type")`, and the body as `pm.response.json()` (parsed) or `pm.response.text()`. The `pm.expect` checks you will use most: `.to.eql(x)` (deep equal, works for objects and arrays), `.to.equal(x)` (strictly equal), `.to.be.a("string")` (type), `.to.have.property("id")`, `.to.include("text")`, `.to.be.above(n)` and `.to.be.below(n)`, `.to.be.oneOf([...])`, `.to.have.lengthOf(n)`, `.to.match(/regex/)`, `.to.be.true` and `.to.not...` (the opposite). Postman's **snippets** panel (right side of the script editor) inserts ready-made versions of these. A good API test checks **more than the status code**: the right fields, the right types, plausible values, the right headers and a reasonable time. Keep each test about one thing so failures are easy to read.

**How we will learn it**

1. Check status, content type, speed and every field of one book.
2. Check the structure of a list, including each item.
3. Check an error response in detail.
4. Watch a failing test and learn to read its message.
5. Try the shortcut checks Postman offers on the response itself.

**Practice questions**

1. (Easy) For GET /books/1, write tests for status, content type, response time under one second, the presence and types of all fields, price above zero, and genre among the allowed values.
2. (Medium) For GET /books, check that `items` is a list, every item has id, title and price, and `total` is at least the number of items.
3. (Medium) For a missing book, check the status, the error content type and the four standard error fields.
4. (Easy) Write a test that is wrong on purpose and read how the failure is reported.
5. (Easy) Use the shortcut forms `to.have.status("OK")`, `to.be.ok` and `to.have.jsonBody("title")`.

**Answers**

```http
# Book 1 full checks
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("Status code is 200", function () { pm.response.to.have.status(200); });
pm.test("Content type is JSON", function () { pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json"); });
pm.test("Response time is under one second", function () { pm.expect(pm.response.responseTime).to.be.below(1000); });
pm.test("The book has the expected fields with the expected types", function () {
  const book = pm.response.json();
  pm.expect(book.id).to.be.a("number");
  pm.expect(book.title).to.be.a("string");
  pm.expect(book.author).to.be.a("string");
  pm.expect(book.price).to.be.a("number");
  pm.expect(book.genre).to.be.a("string");
  pm.expect(book.stock).to.be.a("number");
});
pm.test("The id is the one requested", function () { pm.expect(pm.response.json().id).to.eql(1); });
pm.test("Price is above zero", function () { pm.expect(pm.response.json().price).to.be.above(0); });
pm.test("Genre is one of the allowed values", function () { pm.expect(pm.response.json().genre).to.be.oneOf(["fiction", "science", "history", "tech"]); });
```

```http
# Book list structure
GET {{baseUrl}}/books?limit=5
```

```js
// Tests
pm.test("Items is a list of at most the page size", function () {
  const body = pm.response.json();
  pm.expect(body.items).to.be.an("array");
  pm.expect(body.items.length).to.be.at.most(5);
});
pm.test("Every item has id, title and price", function () {
  pm.response.json().items.forEach(function (book) {
    pm.expect(book).to.have.property("id");
    pm.expect(book).to.have.property("title");
    pm.expect(book).to.have.property("price");
  });
});
pm.test("The total is at least the number of items returned", function () {
  const body = pm.response.json();
  pm.expect(body.total).to.be.at.least(body.items.length);
});
```

```http
# Missing book error
GET {{baseUrl}}/books/9999
```

```js
// Tests
pm.test("Status code is 404", function () { pm.response.to.have.status(404); });
pm.test("The error uses the problem+json type", function () { pm.expect(pm.response.headers.get("Content-Type")).to.include("application/problem+json"); });
pm.test("The error has the four standard fields", function () {
  const error = pm.response.json();
  pm.expect(error).to.have.property("type");
  pm.expect(error).to.have.property("title", "Not Found");
  pm.expect(error).to.have.property("status", 404);
  pm.expect(error).to.have.property("detail");
});
```

```http
# A test that is wrong on purpose
GET {{baseUrl}}/books/2
```

```js
// Tests
pm.test("BUG-demo: wrong expectation on purpose, to see a failure message", function () {
  pm.expect(pm.response.json().title).to.eql("Some Other Title");
});
```

```http
# Shortcut checks
GET {{baseUrl}}/books/4
```

```js
// Tests
pm.test("Status text is OK", function () { pm.response.to.have.status("OK"); });
pm.test("The response is OK", function () { pm.response.to.be.ok; });
pm.test("The body has a title field", function () { pm.response.to.have.jsonBody("title"); });
pm.test("The body title equals Refactoring", function () { pm.response.to.have.jsonBody("title", "Refactoring"); });
```

Reading a failure: for the deliberate test, Postman shows the test name in red with a message like "expected 'The Pragmatic Programmer' to deeply equal 'Some Other Title'". The first quoted value is what the API **actually** returned; the second is what you **expected**. Always decide first whether the API or your expectation is wrong; only the specification can tell you. The `BUG-demo` name tells this guide's checker the failure is intentional.

---

### Day 10: Chaining requests, tokens and the Setup folder

**Concept description**

Real flows need several requests in order: log in, take the **token** from the answer, send it with the next request. You do this by **chaining**: a script in one request saves a value from its response into a variable, and later requests use that variable. In the Tests script: `pm.environment.set("adminToken", pm.response.json().accessToken)`. In the next request: the header `Authorization: Bearer {{adminToken}}`. A **token** is a temporary pass, issued after login; the API checks it on every request, so it must be sent each time. The practice API issues a 15-minute token. Chained flows run in order from top to bottom of a collection or folder when you use the **Collection Runner** (select the folder, press Run). Put the requests you need at the start of every session into a folder named **00 Setup**: **Reset data** (puts the API back to its starting state so every session starts the same), then **Login** for admin, alice and bob, each saving its tokens. Anything that must be unique to a request can also be saved with `pm.collectionVariables.set(...)`, which keeps it out of the environment. Remember that a variable set in a script is only used if a later request refers to it with `{{name}}`.

**How we will learn it**

1. Build the four requests of the 00 Setup folder.
2. Check the tokens work by asking who you are.
3. Create a book and chain its id into the next request.
4. Run the Setup folder with the Collection Runner.

**Practice questions**

1. (Easy) Build a Reset data request.
2. (Medium) Build login requests for admin, alice and bob, saving the access token and refresh token of each in the environment.
3. (Easy) Ask "who am I" with alice's token and check the answer.
4. (Medium) Create a book as admin and save its id, then read it back using the saved id.
5. (Easy) Run the Setup folder in the Collection Runner and check all tests pass.

**Answers**

```http
# setup
# Reset data
POST {{baseUrl}}/reset
```

```js
// Tests
pm.test("Data was reset", function () { pm.response.to.have.status(200); });
```

```http
# setup
# Login as admin
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{adminEmail}}", "password": "{{adminPassword}}" }
```

```js
// Tests
const login = pm.response.json();
pm.environment.set("adminToken", login.accessToken);
pm.environment.set("adminRefreshToken", login.refreshToken);
pm.test("Admin is signed in", function () {
  pm.response.to.have.status(200);
  pm.expect(login.tokenType).to.eql("Bearer");
  pm.expect(login.accessToken).to.be.a("string");
});
```

```http
# setup
# Login as alice
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "{{alicePassword}}" }
```

```js
// Tests
const login = pm.response.json();
pm.environment.set("aliceToken", login.accessToken);
pm.environment.set("aliceRefreshToken", login.refreshToken);
pm.test("Alice is signed in", function () { pm.response.to.have.status(200); });
```

```http
# setup
# Login as bob
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{bobEmail}}", "password": "{{bobPassword}}" }
```

```js
// Tests
const login = pm.response.json();
pm.environment.set("bobToken", login.accessToken);
pm.environment.set("bobRefreshToken", login.refreshToken);
pm.test("Bob is signed in", function () { pm.response.to.have.status(200); });
```

```http
# Who am I (alice)
GET {{baseUrl}}/me
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("The token identifies alice", function () {
  pm.response.to.have.status(200);
  const me = pm.response.json();
  pm.expect(me.email).to.eql("alice@example.com");
  pm.expect(me.role).to.eql("customer");
});
```

```http
# Create a book and remember its id
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Chained Book {{$randomInt}}", "author": "Test Author", "price": 12.5, "genre": "tech" }
```

```js
// Tests
pm.test("The book was created", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("bookId", pm.response.json().id);
```

```http
# Read the book using the saved id
GET {{baseUrl}}/books/{{bookId}}
```

```js
// Tests
pm.test("The saved id finds the book", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().id).to.eql(Number(pm.collectionVariables.get("bookId")));
});
```

For question 5: select the **00 Setup** folder, choose **Run** (Collection Runner), keep one iteration and no delay, and run. The runner lists every request with its tests. Because the requests run top to bottom, Reset data comes first. If the Reset data request is missing from the start of the order, tokens saved earlier may refer to users that no longer exist after a reset. Tokens expire after 15 minutes; when you see 401 "The access token has expired", run this folder again. On Day 23 you will automate that.

---

### Day 11: Authentication

**Concept description**

**Authentication** (who are you?) and **authorization** (what may you do?) are different, and testing both is core functional work. Common ways an API checks identity. **API key**: a secret value sent in a header such as `X-API-Key`; simple, identifies an application. **Basic authentication**: `Authorization: Basic <text>` where the text is `username:password` encoded in Base64 (encoded, not encrypted, so only safe over HTTPS); Postman builds it for you in the **Authorization** tab. **Bearer token**: `Authorization: Bearer <token>`, the token obtained by logging in; very common, usually a **JWT** (JSON Web Token) made of three dot-separated parts (header, payload, signature) whose payload holds claims such as the user id, role and **expiry time** (`exp`). **OAuth 2.0** is a standard way to obtain tokens on behalf of a user (for example "Sign in with Google"); Postman's Authorization tab has a helper to get such tokens, and the tests you write afterwards look the same as for any bearer token. In the Authorization tab you can set the type once on the collection or a folder and let requests **inherit** it. Tokens **expire**: after expiry the API answers 401, and a **refresh token** can obtain a new access token without logging in again. Remember: **401 Unauthorized** means "I do not know who you are" (missing, invalid or expired credentials) and **403 Forbidden** means "I know you, but you may not do this". Never paste real passwords into shared collections; use secret environment variables.

**How we will learn it**

1. Call endpoints protected by an API key and by Basic authentication.
2. Call a protected endpoint with and without a bearer token.
3. Read the claims inside a JWT with a script.
4. Test token expiry with a very short-lived token.
5. Use the refresh token.
6. Test the difference between 401 and 403.

**Practice questions**

1. (Easy) Call the API-key endpoint with the right key, and without it.
2. (Medium) Call the Basic-auth endpoint with the right and wrong credentials.
3. (Easy) Call the profile endpoint with no token and check the 401 response.
4. (Medium) Decode the payload of alice's token and check her role and that it expires in the future.
5. (Hard) Log in with a one-second token, wait, and show the API rejects it as expired.
6. (Medium) Get a new access token with the refresh token and use it.
7. (Easy) Show that a customer who tries an admin action receives 403, not 401.

**Answers**

```http
# API key accepted
GET {{baseUrl}}/secure/api-key
X-API-Key: {{apiKey}}
```

```js
// Tests
pm.test("A valid API key is accepted", function () { pm.response.to.have.status(200); });
```

```http
# API key missing
GET {{baseUrl}}/secure/api-key
```

```js
// Tests
pm.test("A missing API key gives 401", function () { pm.response.to.have.status(401); });
```

```http
# Basic auth accepted
GET {{baseUrl}}/secure/basic
Authorization: Basic {{basicCredentials}}
```

```js
// Pre-request
// Postman's Authorization tab does this for you; here we build the header value by hand to see how it works
pm.variables.set("basicCredentials", btoa("qa:secret"));
```

```js
// Tests
pm.test("Valid Basic credentials are accepted", function () { pm.response.to.have.status(200); pm.expect(pm.response.json().user).to.eql("qa"); });
```

```http
# Basic auth rejected
GET {{baseUrl}}/secure/basic
Authorization: Basic {{wrongCredentials}}
```

```js
// Pre-request
pm.variables.set("wrongCredentials", btoa("qa:not-the-password"));
```

```js
// Tests
pm.test("Wrong credentials give 401 and a Basic challenge", function () {
  pm.response.to.have.status(401);
  pm.expect(pm.response.headers.get("WWW-Authenticate")).to.include("Basic");
});
```

```http
# Profile without a token
GET {{baseUrl}}/me
```

```js
// Tests
pm.test("No token gives 401 with a Bearer challenge", function () {
  pm.response.to.have.status(401);
  pm.expect(pm.response.headers.get("WWW-Authenticate")).to.eql("Bearer");
  pm.expect(pm.response.json().detail).to.eql("Authentication is required.");
});
```

```http
# Read the claims inside alice's token
GET {{baseUrl}}/me
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
const part = pm.environment.get("aliceToken").split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
const claims = JSON.parse(atob(part + "=".repeat((4 - (part.length % 4)) % 4)));
pm.test("The token says alice is a customer", function () { pm.expect(claims.role).to.eql("customer"); });
pm.test("The token expires in the future", function () { pm.expect(claims.exp * 1000).to.be.above(Date.now()); });
pm.test("The API agrees with the token", function () { pm.expect(pm.response.json().role).to.eql(claims.role); });
```

```http
# Short-lived login
POST {{baseUrl}}/auth/login?ttl=1
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "{{alicePassword}}" }
```

```js
// Tests
pm.environment.set("shortToken", pm.response.json().accessToken);
pm.test("The token lives for one second", function () { pm.expect(pm.response.json().expiresIn).to.eql(1); });
```

```http
# Use the token after it expired
GET {{baseUrl}}/me
Authorization: Bearer {{shortToken}}
```

```js
// Pre-request
// A common trick: a timer in the script delays the request, so the one-second token expires first
setTimeout(function () {}, 2200);
```

```js
// Tests
pm.test("An expired token gives 401 and says it expired", function () {
  pm.response.to.have.status(401);
  pm.expect(pm.response.json().detail).to.eql("The access token has expired.");
});
```

```http
# Refresh alice's token
POST {{baseUrl}}/auth/refresh
Content-Type: application/json

{ "refreshToken": "{{aliceRefreshToken}}" }
```

```js
// Tests
pm.test("A new access token is issued", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().accessToken).to.be.a("string");
});
pm.environment.set("aliceToken", pm.response.json().accessToken);
```

```http
# Customer tries an admin action
POST {{baseUrl}}/books
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "title": "Not allowed", "author": "Alice", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("A customer is forbidden (403), not unauthenticated (401)", function () {
  pm.response.to.have.status(403);
  pm.expect(pm.response.json().detail).to.include("admin");
});
```

Notes. The delay trick in the expiry test works in Postman (the request is sent after the timer finishes). Postman's Authorization tab offers API Key, Basic Auth, Bearer Token and OAuth 2.0 and can be set once on a collection; requests then **inherit** it. When you test authentication, always cover the five cases: valid credentials, no credentials, wrong credentials, expired credentials, and valid credentials without permission.

---

### Day 12: CRUD testing of one resource

**Concept description**

**CRUD** stands for Create, Read, Update, Delete, the four things most resources allow, and testing a full CRUD **lifecycle** is the heart of functional API testing. The pattern for each operation: (1) check the **response** (status code, body, headers), then (2) verify the **side effect** with a separate request, because a response saying "success" proves nothing about what was saved. After **create** (POST) expect **201 Created**, the new item in the body with an id, and a **Location** header pointing to it; then read it back. **Read** (GET) is safe and must not change anything. **Update**: **PUT** replaces the whole resource (all required fields must be sent), **PATCH** changes only the fields you send; after either, read it back and check changed fields changed and unchanged fields did not. **Delete** (DELETE) usually returns **204 No Content**; then reading the item returns **404**, and deleting again returns **404** (or 204, depending on the design; check the specification). Always test who is allowed: unauthenticated callers get 401, ordinary users get 403.

**How we will learn it**

1. Create a book and check the response and the Location header.
2. Read it back and compare every field.
3. Replace it with PUT and edit part of it with PATCH.
4. Delete it and prove it is gone.
5. Check who is allowed to do each operation.

**Practice questions**

1. (Medium) Create a book as admin and test the status, Location, body fields and default stock.
2. (Medium) Read the new book from its Location and compare it with what you sent.
3. (Medium) Replace the book with PUT and check the new data.
4. (Medium) Change only the price with PATCH and check the other fields did not change.
5. (Medium) Delete the book, then check reading and deleting it again.
6. (Easy) Check that a customer and an anonymous caller cannot create books.

**Answers**

```http
# CRUD: create
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Lifecycle Book", "author": "Lee Writer", "price": 19.5, "genre": "science" }
```

```js
// Tests
pm.test("Status is 201 Created", function () { pm.response.to.have.status(201); });
pm.test("Location points to the new book", function () {
  pm.expect(pm.response.headers.get("Location")).to.eql("/books/" + pm.response.json().id);
});
pm.test("The body echoes what was sent and adds an id", function () {
  const book = pm.response.json();
  pm.expect(book.id).to.be.a("number");
  pm.expect(book.title).to.eql("Lifecycle Book");
  pm.expect(book.price).to.eql(19.5);
  pm.expect(book.stock).to.eql(0);
});
pm.collectionVariables.set("lifecycleId", pm.response.json().id);
```

```http
# CRUD: read it back
GET {{baseUrl}}/books/{{lifecycleId}}
```

```js
// Tests
pm.test("The saved book matches what was sent", function () {
  const book = pm.response.json();
  pm.expect(book).to.include({ title: "Lifecycle Book", author: "Lee Writer", price: 19.5, genre: "science" });
});
```

```http
# CRUD: replace with PUT
PUT {{baseUrl}}/books/{{lifecycleId}}
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Lifecycle Book, Second Edition", "author": "Lee Writer", "price": 24, "genre": "science" }
```

```js
// Tests
pm.test("PUT returns the updated book", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json()).to.include({ title: "Lifecycle Book, Second Edition", price: 24 });
});
```

```http
# CRUD: change the price with PATCH
PATCH {{baseUrl}}/books/{{lifecycleId}}
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "price": 26.5 }
```

```js
// Tests
pm.test("PATCH changed the price and nothing else", function () {
  pm.response.to.have.status(200);
  const book = pm.response.json();
  pm.expect(book.price).to.eql(26.5);
  pm.expect(book.title).to.eql("Lifecycle Book, Second Edition");
  pm.expect(book.genre).to.eql("science");
});
```

```http
# CRUD: delete
DELETE {{baseUrl}}/books/{{lifecycleId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("DELETE returns 204 with no body", function () { pm.response.to.have.status(204); pm.expect(pm.response.text()).to.eql(""); });
```

```http
# CRUD: read the deleted book
GET {{baseUrl}}/books/{{lifecycleId}}
```

```js
// Tests
pm.test("The deleted book is gone", function () { pm.response.to.have.status(404); });
```

```http
# CRUD: delete it again
DELETE {{baseUrl}}/books/{{lifecycleId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("Deleting something already deleted gives 404", function () { pm.response.to.have.status(404); });
```

```http
# CRUD: anonymous cannot create
POST {{baseUrl}}/books
Content-Type: application/json

{ "title": "Anonymous", "author": "Nobody", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("No token means 401", function () { pm.response.to.have.status(401); });
```

Notes. The tests after each change always use a **separate request**: for example "CRUD: read it back" is how you know "create" really saved the data. The saved id travels in the collection variable `lifecycleId`. In the specification a second delete could legitimately return 204; here the documented behaviour is 404, so that is the test.

---

### Day 13: Negative testing and error handling

**Concept description**

**Negative testing** checks that the API **refuses** bad requests properly: with the right status code, a clear message and no side effects. Testers find most bugs here, because developers naturally test the "happy path". Typical negative cases: the wrong **method** for a path; **malformed** body (invalid JSON); the wrong **Content-Type**; **missing** required fields; fields of the **wrong type** or outside allowed values; **invalid identifiers** in the path; **too large** a body; **no** or **bad** credentials. Good APIs answer with a **4xx** status (never 5xx for the client's mistake), a consistent **error body** (this API uses the standard `problem+json` format with `type`, `title`, `status` and `detail`, plus an `errors` list for validation) and **change nothing**. Status codes to expect: **400** malformed request (cannot even be understood), **415** unsupported content type, **422** understood but invalid, **404** unknown resource, **405** known path but method not allowed (with an `Allow` header), **409** conflict with current state, **413** payload too large. A **5xx** response to any bad input is a defect. For each negative case write down the expected status, the expected error message and "no data changed".

**How we will learn it**

1. Use the wrong method on a path.
2. Send malformed JSON and a wrong content type.
3. Send an empty body and read the list of field errors.
4. Use invalid ids in the path.
5. Send a far too large body.
6. Check every error uses the same format.

**Practice questions**

1. (Medium) Send DELETE to the books collection and decide what the correct answer should be.
2. (Medium) As admin, send malformed JSON, then a text body, to the create-book address.
3. (Medium) As admin, send an empty JSON object and check which fields are reported.
4. (Medium) Request the ids abc, -1, 0 and a huge number and compare the answers.
5. (Hard) Send a 150 KB body and check the answer.
6. (Easy) Check an error response uses the problem+json format.

**Answers**

```http
# Negative: wrong method on the collection
DELETE {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("BUG: the collection should answer 405 Method Not Allowed with an Allow header", function () {
  pm.response.to.have.status(405);
  pm.response.to.have.header("Allow");
});
```

```http
# Negative: malformed JSON
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Broken", "author": "A",
```

```js
// Tests
pm.test("Malformed JSON gives 400", function () { pm.response.to.have.status(400); pm.expect(pm.response.json().type).to.include("malformed-json"); });
```

```http
# Negative: wrong content type
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: text/plain

title=Broken
```

```js
// Tests
pm.test("A text body gives 415", function () { pm.response.to.have.status(415); });
```

```http
# Negative: empty object
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{}
```

```js
// Tests
pm.test("An empty body gives 422 with one error per required field", function () {
  pm.response.to.have.status(422);
  const fields = pm.response.json().errors.map(function (e) { return e.field; });
  pm.expect(fields).to.have.members(["title", "author", "price", "genre"]);
});
```

```http
# Negative: id is text
GET {{baseUrl}}/books/abc
```

```js
// Tests
pm.test("A text id is a bad request, not a server error", function () { pm.response.to.have.status(400); });
```

```http
# Negative: id is negative
GET {{baseUrl}}/books/-1
```

```js
// Tests
pm.test("A negative id is a bad request", function () { pm.response.to.have.status(400); });
```

```http
# Negative: id is zero
GET {{baseUrl}}/books/0
```

```js
// Tests
pm.test("Id 0 is simply not found", function () { pm.response.to.have.status(404); });
```

```http
# Negative: huge id
GET {{baseUrl}}/books/99999999999999999999
```

```js
// Tests
pm.test("A huge id is not found and not a server error", function () { pm.expect(pm.response.code).to.be.oneOf([400, 404]); });
```

```http
# Negative: payload too large
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "{{bigText}}", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("bigText", "x".repeat(150000));
```

```js
// Tests
pm.test("A 150 KB body gives 413 Payload Too Large", function () { pm.response.to.have.status(413); });
```

```http
# Negative: error format check
GET {{baseUrl}}/orders/12345
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("Errors use the problem+json format", function () {
  pm.response.to.have.status(404);
  pm.expect(pm.response.headers.get("Content-Type")).to.include("application/problem+json");
  const error = pm.response.json();
  pm.expect(error.type).to.match(/^https:\/\/api\.example\.test\/problems\//);
  pm.expect(error.status).to.eql(404);
});
```

Notes. The first test is a **defect** the practice API contains (the test is named BUG): a known path that does not support DELETE should answer 405 with an Allow header; instead the API treats the whole path as unknown (404). Compare with `PATCH /v2/books/1`, which is handled correctly (Day 28). Defects often live in inconsistencies like this, which is why you test the same idea in several places. For question 5 the line `"x".repeat(150000)` builds a very long text in a pre-request script; the body then refers to it as `{{bigText}}`.

---

### Day 14: Checkpoint 2, Testing responses and building flows

**Concept description**

No new concepts. You combine Days 8 to 13: scripts, assertions, chaining, authentication, CRUD and negative testing. Spend about 20 minutes per problem. Write your own version first; each problem should have status, body and side-effect checks.

**How we will learn it**

1. Solve each problem without looking at the answers.
2. Run the whole set in the Collection Runner to prove it works from top to bottom.
3. Re-read the matching day for any problem that took over 20 minutes.

**Practice questions**

1. (Medium) Sign in as bob, then check his profile and that his token does not give him admin rights.
2. (Hard) As admin, create a book, read it, replace its price with PATCH, delete it, and prove it is gone, saving the id once.
3. (Medium) Check that creating a book with a negative price is rejected and names the price field.
4. (Medium) Check that a customer cannot delete a book and that the book still exists afterwards.
5. (Easy) Check that logging in with a wrong password gives 401 and no token.

**Answers**

```http
# Checkpoint: bob's profile
GET {{baseUrl}}/me
Authorization: Bearer {{bobToken}}
```

```js
// Tests
pm.test("Bob is a customer", function () { pm.expect(pm.response.json()).to.include({ email: "bob@example.com", role: "customer" }); });
```

```http
# Checkpoint: bob cannot create books
POST {{baseUrl}}/books
Authorization: Bearer {{bobToken}}
Content-Type: application/json

{ "title": "Bob's book", "author": "Bob", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("Bob is forbidden from creating books", function () { pm.response.to.have.status(403); });
```

```http
# Checkpoint: create a book
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Checkpoint Book", "author": "C. Point", "price": 30, "genre": "history" }
```

```js
// Tests
pm.test("Created", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("checkpointId", pm.response.json().id);
```

```http
# Checkpoint: read it
GET {{baseUrl}}/books/{{checkpointId}}
```

```js
// Tests
pm.test("The book exists with the right title", function () { pm.expect(pm.response.json().title).to.eql("Checkpoint Book"); });
```

```http
# Checkpoint: patch the price
PATCH {{baseUrl}}/books/{{checkpointId}}
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "price": 33 }
```

```js
// Tests
pm.test("Only the price changed", function () { const b = pm.response.json(); pm.expect(b.price).to.eql(33); pm.expect(b.title).to.eql("Checkpoint Book"); });
```

```http
# Checkpoint: delete it
DELETE {{baseUrl}}/books/{{checkpointId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("Deleted", function () { pm.response.to.have.status(204); });
```

```http
# Checkpoint: it is gone
GET {{baseUrl}}/books/{{checkpointId}}
```

```js
// Tests
pm.test("The deleted book returns 404", function () { pm.response.to.have.status(404); });
```

```http
# Checkpoint: negative price
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Cheap", "author": "A", "price": -5, "genre": "tech" }
```

```js
// Tests
pm.test("A negative price is rejected and the price field is named", function () {
  pm.response.to.have.status(422);
  pm.expect(pm.response.json().errors.map(function (e) { return e.field; })).to.include("price");
});
```

```http
# Checkpoint: customer cannot delete
DELETE {{baseUrl}}/books/1
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("Alice cannot delete a book", function () { pm.response.to.have.status(403); });
```

```http
# Checkpoint: the book still exists
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("Book 1 is untouched", function () { pm.response.to.have.status(200); pm.expect(pm.response.json().title).to.eql("Clean Code"); });
```

```http
# Checkpoint: wrong password
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "wrong-password" }
```

```js
// Tests
pm.test("Wrong password gives 401 and no token", function () {
  pm.response.to.have.status(401);
  pm.expect(pm.response.json()).to.not.have.property("accessToken");
});
```

---

## Module 3: Designing functional API tests

### Day 15: Test design techniques for APIs

**Concept description**

The test design techniques you already know work on APIs; you just apply them to request fields and states instead of screen fields. **Equivalence partitioning**: split every input into groups that the API should treat the same, and test one value from each group. For a `price` that must be above 0 and at most 1000, the partitions are: not a number, 0 or less, 0.01 to 1000, and above 1000. **Boundary value analysis**: bugs cluster at the edges, so test the values on and next to each boundary: 0, 0.01, 1000 and 1000.01. **Decision tables**: when several conditions combine, list every combination with its expected outcome; creating an order depends on signed-in or not, valid items or not, and enough stock or not. **State transition testing**: for things with a life cycle, such as an order that is created, shipped or cancelled, draw the allowed moves and test both the allowed ones and the forbidden ones. **Error guessing**: use experience (empty strings, very long text, special characters, wrong types). Write each test case in the same template, so it is repeatable: an ID, the endpoint, the **preconditions** (who is signed in, what data exists), the **request** (method, URL, headers, body), the **expected response** (status, body fields, headers) and the **expected side effects** (what changed, what did not).

**How we will learn it**

1. List the partitions and boundaries of one field.
2. Turn them into requests with tests.
3. Build a decision table for creating an order and test each rule.
4. Draw the state diagram of an order.
5. Write test cases in the template.

**Practice questions**

1. (Easy) List the partitions and the boundary values for the price of a book.
2. (Medium) Send the boundary prices to the create-book request and check each answer.
3. (Medium) Build a decision table for creating an order and test each row.
4. (Easy) Draw the allowed moves of an order as text.
5. (Medium) Write three test cases for the create-book request in the template.

**Answers**

Question 1. Price must be a number greater than 0 and at most 1000. Partitions: not a number (for example the text `"10"`); 0 or negative; valid (0.01 to 1000); above 1000. Boundary values: 0 (invalid), 0.01 (valid), 1000 (valid), 1000.01 (invalid). Add one typical valid value (10) and one typical invalid (-5).

```http
# Boundary: price 0
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Boundary 0", "author": "A", "price": 0, "genre": "tech" }
```

```js
// Tests
pm.test("Price 0 is rejected", function () { pm.response.to.have.status(422); });
```

```http
# Boundary: price 0.01
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Boundary 0.01", "author": "A", "price": 0.01, "genre": "tech" }
```

```js
// Tests
pm.test("Price 0.01 is accepted", function () { pm.response.to.have.status(201); });
```

```http
# Boundary: price 1000
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Boundary 1000", "author": "A", "price": 1000, "genre": "tech" }
```

```js
// Tests
pm.test("Price 1000 is accepted", function () { pm.response.to.have.status(201); });
```

```http
# Boundary: price 1000.01
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Boundary 1000.01", "author": "A", "price": 1000.01, "genre": "tech" }
```

```js
// Tests
pm.test("Price 1000.01 is rejected", function () { pm.response.to.have.status(422); });
```

```http
# Boundary: price as text
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Boundary text", "author": "A", "price": "10", "genre": "tech" }
```

```js
// Tests
pm.test("A price sent as text is rejected and the price field is named", function () {
  pm.response.to.have.status(422);
  pm.expect(pm.response.json().errors[0].field).to.eql("price");
});
```

Question 3, decision table for `POST /orders`:

| Signed in | Valid items | Enough stock | Expected |
| --- | --- | --- | --- |
| No | any | any | 401 |
| Yes | No | any | 422 |
| Yes | Yes | No | 409 |
| Yes | Yes | Yes | 201 |

```http
# Decision table: not signed in
POST {{baseUrl}}/orders
Content-Type: application/json

{ "items": [ { "bookId": 8, "quantity": 1 } ] }
```

```js
// Tests
pm.test("Not signed in gives 401", function () { pm.response.to.have.status(401); });
```

```http
# Decision table: invalid items
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 8, "quantity": 0 } ] }
```

```js
// Tests
pm.test("An invalid quantity gives 422", function () { pm.response.to.have.status(422); });
```

```http
# Decision table: not enough stock
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 12, "quantity": 6 } ] }
```

```js
// Tests
pm.test("More than the stock gives 409 Conflict", function () { pm.response.to.have.status(409); });
```

```http
# Decision table: everything valid
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 8, "quantity": 1 } ] }
```

```js
// Tests
pm.test("A valid order gives 201", function () { pm.response.to.have.status(201); });
```

Question 4, order states: `created` can go to `shipped` (by an admin) or to `cancelled` (by its owner or an admin). `shipped` and `cancelled` are final: shipping a cancelled order, cancelling a shipped order, or shipping twice must all be refused with 409. Day 20 tests every move.

Question 5, one test case in full: **TC-BOOK-007**. Endpoint: `POST /books`. Preconditions: signed in as admin; no book with ISBN 9781234567897. Request: body with title "Test", author "A", price 10, genre "tech", isbn "9781234567897". Expected response: 201; `Location` header `/books/<id>`; body contains the same title, price and ISBN and a numeric id. Expected side effect: `GET /books/<id>` returns the same data; the list total increases by one. Write the other two in the same shape, for example **TC-BOOK-008** (price 0 rejected with 422, nothing created) and **TC-BOOK-009** (customer token gets 403, nothing created).

---

### Day 16: Validation testing in depth

**Concept description**

**Validation** means the API checks what it receives before using it. For every input field a good API has rules (required, type, length, range, allowed values, format, uniqueness), and every rule is a test. The efficient method is a **validation matrix**: one row per field, one column per rule, one test per cell. Fields of the create-book request: **title** is required, text, 1 to 100 characters; **author** is required text; **price** is required, a number, above 0 and at most 1000; **genre** is required and one of fiction, science, history, tech (case matters); **isbn** is optional but if present exactly 13 digits and unique; **stock** is optional, a whole number, 0 or more. When many requests need the same check, write it once at **folder level**: a **Folder tests** script runs after every request in the folder, so you avoid copying it. A request can pass a variable to the shared script, for example the name of the field that should be reported. In a pre-request script `pm.variables.set("expectedField", "title")` creates a **local variable** that lives only for that request run. Also check that **rejected requests change nothing**: after a run of invalid creates, the book count must be unchanged.

**How we will learn it**

1. Build the validation matrix for the create-book request.
2. Write one shared test at folder level.
3. Create a request for each invalid case that names the field to expect.
4. Check nothing was created.

**Practice questions**

1. (Medium) Write the validation matrix (field and invalid example) for title, author, price, genre, isbn and stock.
2. (Medium) Write a folder-level test that checks status 422 and that the error list names the expected field.
3. (Hard) Create requests for twelve invalid cases, each telling the shared test which field to expect.
4. (Easy) Check the book count has not changed after all these rejected requests.

**Answers**

Question 1, the matrix (invalid examples; the valid cases and the duplicate ISBN are tested in Day 17):

| Field | Rule | Invalid example |
| --- | --- | --- |
| title | required | missing |
| title | not empty | `""` |
| title | at most 100 characters | 101 characters |
| title | text | `12345` (a number) |
| author | required | missing |
| price | required | missing |
| price | a number | `"free"` |
| genre | allowed values | `"poetry"` and `"Tech"` (capital) |
| isbn | exactly 13 digits | `"123456789012"` (12 digits), `"97801323508AB"` |
| stock | whole number, 0 or more | `-1`, `2.5` |

```js
// Folder tests
pm.test("Rejected with 422", function () { pm.response.to.have.status(422); });
pm.test("The error list names the field: " + pm.variables.get("expectedField"), function () {
  const fields = pm.response.json().errors.map(function (e) { return e.field; });
  pm.expect(fields).to.include(pm.variables.get("expectedField"));
});
```

```http
# Invalid: title missing
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "author": "A", "price": 10, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "title");
```

```http
# Invalid: title empty
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "", "author": "A", "price": 10, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "title");
```

```http
# Invalid: title too long
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "{{longTitle}}", "author": "A", "price": 10, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("longTitle", "T".repeat(101));
pm.variables.set("expectedField", "title");
```

```http
# Invalid: title is a number
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": 12345, "author": "A", "price": 10, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "title");
```

```http
# Invalid: author missing
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "No author", "price": 10, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "author");
```

```http
# Invalid: price missing
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "No price", "author": "A", "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "price");
```

```http
# Invalid: price is text
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Text price", "author": "A", "price": "free", "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "price");
```

```http
# Invalid: genre unknown
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Bad genre", "author": "A", "price": 10, "genre": "poetry" }
```

```js
// Pre-request
pm.variables.set("expectedField", "genre");
```

```http
# Invalid: genre in the wrong case
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Capital genre", "author": "A", "price": 10, "genre": "Tech" }
```

```js
// Pre-request
pm.variables.set("expectedField", "genre");
```

```http
# Invalid: isbn too short
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Short isbn", "author": "A", "price": 10, "genre": "tech", "isbn": "123456789012" }
```

```js
// Pre-request
pm.variables.set("expectedField", "isbn");
```

```http
# Invalid: isbn with letters
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Letter isbn", "author": "A", "price": 10, "genre": "tech", "isbn": "97801323508AB" }
```

```js
// Pre-request
pm.variables.set("expectedField", "isbn");
```

```http
# Invalid: stock negative
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Negative stock", "author": "A", "price": 10, "genre": "tech", "stock": -1 }
```

```js
// Pre-request
pm.variables.set("expectedField", "stock");
```

```http
# Invalid: stock with decimals
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Fractional stock", "author": "A", "price": 10, "genre": "tech", "stock": 2.5 }
```

```js
// Pre-request
pm.variables.set("expectedField", "stock");
```

The shared folder test runs after every one of the requests above, so each only needs a pre-request line saying which field to expect. Question 4 is the next day's first check: after all rejected requests, `GET /books` must still report `total` 12. In Postman, to see how many tests ran, look at the Runner summary: twelve requests give twenty-four test results.

---

### Day 17: Data-driven testing

**Concept description**

When the same request must be tried with many inputs, do not copy it twenty times. **Data-driven testing** runs one request many times, once per row of a **data file**. Prepare a **CSV** file (first line the column names, one row per test case) or a **JSON** file (a list of objects). In the **Collection Runner**, choose the collection or folder, select the data file, check the preview, and run: Postman performs one **iteration** per row. Inside the request use the column names as variables: `{{title}}`, or in a script `pm.iterationData.get("title")` (always text, so convert numbers with `Number(...)`). Put the **expected result** in the file too (an `expectedStatus` column), so the test is generic: "the status equals the expected status for this row". Name each check with the row's case name so a failure tells you which row broke. When part of the body depends on the row, build it in a pre-request script (for example, omit an optional field when its cell is empty) and send `{{requestBody}}`. Data-driven runs are also how you run in Newman with `-d file.csv`. Keep the file under version control with your collection, one scenario per file, readable case names, and no real personal data.

**How we will learn it**

1. Create a data file of cases for the create-book request.
2. Build the request body from the row in a pre-request script.
3. Write one test that compares the status with the expected status.
4. Run the folder in the Runner with the data file.
5. Do the same for logins and for filters.

**Practice questions**

1. (Medium) Create a CSV with nine create-book cases (boundaries, unknown genre, short ISBN, valid ISBN, duplicate ISBN) and an expected status for each.
2. (Hard) Build the body from the row, leaving out the ISBN when its cell is empty, and test the status per row.
3. (Medium) Create a CSV of login attempts (valid and invalid) and test each.
4. (Easy) Create a CSV of genres with the expected number of books and test each.
5. (Easy) Name the Runner steps to run a data file.

**Answers**

Run this one first: the file of new books below adds books to the shop and would change the counts.

Save as `genre-counts.csv`:

```csv
genre,expectedTotal
tech,4
science,3
fiction,3
history,2
```

```http
# Data-driven: books per genre
# iterations: genre-counts.csv
GET {{baseUrl}}/books?genre={{genre}}
```

```js
// Tests
pm.test(pm.iterationData.get("genre") + ": total is " + pm.iterationData.get("expectedTotal"), function () {
  pm.expect(pm.response.json().total).to.eql(Number(pm.iterationData.get("expectedTotal")));
});
```

Save as `books-validation.csv`:

```csv
case,title,author,price,genre,isbn,expectedStatus
valid minimal,Data Book A,Author A,10,tech,,201
price lower boundary,Data Book B,Author A,0.01,tech,,201
price zero,Data Book C,Author A,0,tech,,422
price upper boundary,Data Book D,Author A,1000,tech,,201
price above maximum,Data Book E,Author A,1000.01,tech,,422
unknown genre,Data Book F,Author A,10,poetry,,422
short isbn,Data Book G,Author A,10,tech,12345,422
valid isbn,Data Book H,Author A,10,tech,9781234567897,201
duplicate isbn,Data Book I,Author A,10,tech,9781234567897,409
```

```http
# Data-driven: create books from the file
# iterations: books-validation.csv
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{{requestBody}}
```

```js
// Pre-request
const row = {
  title: pm.iterationData.get("title"),
  author: pm.iterationData.get("author"),
  price: Number(pm.iterationData.get("price")),
  genre: pm.iterationData.get("genre"),
};
if (pm.iterationData.get("isbn")) { row.isbn = pm.iterationData.get("isbn"); }
pm.variables.set("requestBody", JSON.stringify(row));
```

```js
// Tests
const caseName = pm.iterationData.get("case");
pm.test(caseName + ": status is " + pm.iterationData.get("expectedStatus"), function () {
  pm.expect(pm.response.code).to.eql(Number(pm.iterationData.get("expectedStatus")));
});
```

Save as `login-attempts.csv`:

```csv
case,email,password,expectedStatus
alice valid,alice@example.com,alice-pass,200
admin valid,admin@example.com,admin-pass,200
wrong password,alice@example.com,wrong-pass,401
unknown user,nobody@example.com,alice-pass,401
empty password,alice@example.com,,401
email in capitals,ALICE@EXAMPLE.COM,alice-pass,401
```

```http
# Data-driven: login attempts
# iterations: login-attempts.csv
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{email}}", "password": "{{password}}" }
```

```js
// Tests
pm.test(pm.iterationData.get("case") + ": status is " + pm.iterationData.get("expectedStatus"), function () {
  pm.expect(pm.response.code).to.eql(Number(pm.iterationData.get("expectedStatus")));
});
pm.test(pm.iterationData.get("case") + ": a token is issued only for status 200", function () {
  pm.expect(pm.response.json().hasOwnProperty("accessToken")).to.eql(pm.response.code === 200);
});
```

Question 5, running a data file: open the collection or folder, choose **Run**; in the Runner settings pick the number of iterations (or leave it to match the file), click **Select File** next to Data and choose the CSV or JSON, check the **Preview** shows your columns and rows, then **Run**. The results group by iteration, so a failure reads "iteration 4: price zero". In Newman the same is `newman run collection.json -e environment.json -d books-validation.csv`. One thing to notice: the row "email in capitals" expects 401 because this API compares emails exactly; whether that is right is a requirement question to raise with the team.

---

### Day 18: Filtering, sorting and pagination

**Concept description**

List endpoints take **query parameters** that shape the result, and each one has behaviour to verify. **Filtering** (`genre=tech`, `minPrice=10`, `q=guide`) must return only matching items and the right total. **Sorting** (`sort=price`, `sort=-price` where the minus means descending) must return items in the right order, with ties handled predictably. **Pagination** (`limit` for page size, `offset` for where to start) splits a long list: the pages together must contain every item **once**, in a **stable order**, with no gaps or repeats, and the last page may be shorter. Useful **invariants** to test: every returned item satisfies the filter; `total` equals the number of items matching the filter, not the page; pages with different offsets never overlap; the page sizes add up to the total; `X-Total-Count` (when provided) equals `total`. Test the **boundaries** of each parameter: the smallest and largest page size, an offset beyond the end (should be an empty page, not an error), and invalid values (text, negative, zero) which should be rejected with 422 and a message. Reading the error responses here also helps spot **leaks**: a server error that shows an internal stack trace tells an attacker how your system is built.

**How we will learn it**

1. Check filters: genre, search text and price range.
2. Check ascending and descending sort by script.
3. Page through the whole list and compare the pages.
4. Test the boundaries of limit and offset.
5. Test a sort key that is not allowed.
6. Test case handling when sorting by title.

**Practice questions**

1. (Easy) Filter by genre, search text and price range, and check every returned item.
2. (Medium) Sort by price ascending and descending, and check the order.
3. (Hard) Read the three pages of five, five and two books and prove together they are the full list without repeats.
4. (Medium) Test limit 50, 51, -1, 0 and the word "abc", and offset beyond the end and below zero.
5. (Medium) Sort by an unsupported field and decide what the answer should be.
6. (Hard) Add a book whose title starts with a lowercase letter and check where it appears when sorting by title.

**Answers**

```http
# Filter: genre
GET {{baseUrl}}/books?genre=science
```

```js
// Tests
pm.test("Every book is science and the total is 3", function () {
  const body = pm.response.json();
  pm.expect(body.total).to.eql(3);
  body.items.forEach(function (book) { pm.expect(book.genre).to.eql("science"); });
});
```

```http
# Filter: search text
GET {{baseUrl}}/books?q=guide
```

```js
// Tests
pm.test("Search finds the Pocket Guide only, ignoring letter case", function () {
  const body = pm.response.json();
  pm.expect(body.total).to.eql(1);
  pm.expect(body.items[0].title).to.eql("Pocket Guide");
});
```

```http
# Filter: price range
GET {{baseUrl}}/books?minPrice=10&maxPrice=20
```

```js
// Tests
pm.test("All five books are inside the range, edges included", function () {
  const body = pm.response.json();
  pm.expect(body.total).to.eql(5);
  body.items.forEach(function (book) { pm.expect(book.price).to.be.within(10, 20); });
});
```

```http
# Sort: price ascending
GET {{baseUrl}}/books?sort=price&limit=50
```

```js
// Tests
pm.test("Prices never go down", function () {
  const prices = pm.response.json().items.map(function (b) { return b.price; });
  for (let i = 1; i < prices.length; i++) { pm.expect(prices[i]).to.be.at.least(prices[i - 1]); }
});
```

```http
# Sort: price descending
GET {{baseUrl}}/books?sort=-price&limit=50
```

```js
// Tests
pm.test("Prices never go up", function () {
  const prices = pm.response.json().items.map(function (b) { return b.price; });
  for (let i = 1; i < prices.length; i++) { pm.expect(prices[i]).to.be.at.most(prices[i - 1]); }
});
```

```http
# Pages: first page of five
GET {{baseUrl}}/books?sort=id&limit=5&offset=0
```

```js
// Tests
const ids = pm.response.json().items.map(function (b) { return b.id; });
pm.collectionVariables.set("pageIds1", JSON.stringify(ids));
pm.test("Page 1 has five books and the header equals the total", function () {
  pm.expect(ids).to.have.lengthOf(5);
  pm.expect(Number(pm.response.headers.get("X-Total-Count"))).to.eql(pm.response.json().total);
});
```

```http
# Pages: second page of five
GET {{baseUrl}}/books?sort=id&limit=5&offset=5
```

```js
// Tests
pm.collectionVariables.set("pageIds2", JSON.stringify(pm.response.json().items.map(function (b) { return b.id; })));
pm.test("Page 2 has five books", function () { pm.expect(pm.response.json().items).to.have.lengthOf(5); });
```

```http
# Pages: last page
GET {{baseUrl}}/books?sort=id&limit=5&offset=10
```

```js
// Tests
const page3 = pm.response.json().items.map(function (b) { return b.id; });
const all = JSON.parse(pm.collectionVariables.get("pageIds1")).concat(JSON.parse(pm.collectionVariables.get("pageIds2")), page3);
pm.test("The last page is shorter", function () { pm.expect(page3).to.have.lengthOf(2); });
pm.test("The three pages together hold every book exactly once", function () {
  pm.expect(all).to.have.lengthOf(12);
  pm.expect(new Set(all).size).to.eql(12);
});
```

```http
# Boundary: limit 50
GET {{baseUrl}}/books?limit=50
```

```js
// Tests
pm.test("The largest page size is accepted", function () { pm.response.to.have.status(200); pm.expect(pm.response.json().items).to.have.lengthOf(12); });
```

```http
# Boundary: limit 51
GET {{baseUrl}}/books?limit=51
```

```js
// Tests
pm.test("Above the maximum is rejected and the field is named", function () {
  pm.response.to.have.status(422);
  pm.expect(pm.response.json().errors[0].field).to.eql("limit");
});
```

```http
# Boundary: limit negative
GET {{baseUrl}}/books?limit=-1
```

```js
// Tests
pm.test("A negative limit is rejected", function () { pm.response.to.have.status(422); });
```

```http
# Boundary: limit text
GET {{baseUrl}}/books?limit=abc
```

```js
// Tests
pm.test("A text limit is rejected", function () { pm.response.to.have.status(422); });
```

```http
# Boundary: limit zero
GET {{baseUrl}}/books?limit=0
```

```js
// Tests
pm.test("BUG: a page size of 0 should be rejected like the other invalid sizes", function () {
  pm.response.to.have.status(422);
});
pm.test("BUG: a page size of 0 must not return the whole list", function () {
  pm.expect(pm.response.json().items.length).to.be.below(12);
});
```

```http
# Boundary: offset beyond the end
GET {{baseUrl}}/books?offset=100
```

```js
// Tests
pm.test("An offset past the end gives an empty page, not an error", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().items).to.eql([]);
  pm.expect(pm.response.json().total).to.eql(12);
});
```

```http
# Boundary: offset negative
GET {{baseUrl}}/books?offset=-1
```

```js
// Tests
pm.test("A negative offset is rejected", function () { pm.response.to.have.status(422); });
```

```http
# Sort by a field that does not exist
GET {{baseUrl}}/books?sort=rating
```

```js
// Tests
pm.test("BUG: an unsupported sort field should be a client error (422), not a server error", function () {
  pm.response.to.have.status(422);
});
pm.test("BUG: an error response must not expose internal stack traces", function () {
  pm.expect(pm.response.text()).to.not.include("at ");
});
```

```http
# Add a book with a lowercase title
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "apple guide", "author": "A. Writer", "price": 11, "genre": "tech" }
```

```js
// Tests
pm.test("Created", function () { pm.response.to.have.status(201); });
```

```http
# Sort by title
GET {{baseUrl}}/books?sort=title&limit=50
```

```js
// Tests
pm.test("BUG: sorting by title should ignore letter case (apple guide belongs near the A titles)", function () {
  const titles = pm.response.json().items.map(function (b) { return b.title; });
  pm.expect(titles.indexOf("apple guide")).to.be.below(titles.indexOf("Brave New World"));
});
```

Notes. Three defects are in this day: `limit=0` slips through validation and returns everything (a client asking for zero items receives the whole database); sorting by an unknown field crashes with a **500 and a stack trace** in the body (a client mistake should be 422, and internals must never be shown); and sorting by title is case-sensitive. How do you find defects like these? By testing the boundary and the invalid value of every parameter, and reading error bodies, not only status codes.

---

### Day 19: Headers, content negotiation and caching

**Concept description**

Headers carry the rules of the conversation. **Content negotiation**: the client says what it wants with `Accept` (for example `application/json` or `text/csv`) and what it is sending with `Content-Type`; the server must either honour them or refuse clearly (**406 Not Acceptable** for an unsupported `Accept`, **415 Unsupported Media Type** for an unsupported `Content-Type`). **Caching** saves work: the server marks a response with an **ETag** (a fingerprint of the content) and `Cache-Control` (how long it may be reused). A client can then ask "send it only if it changed" by sending `If-None-Match: <the ETag>`; if nothing changed the server answers **304 Not Modified** with no body, and if the content changed it sends the new content and a new ETag. **CORS** (Cross-Origin Resource Sharing) decides which websites may call the API from a browser: before certain calls the browser sends an **OPTIONS** "preflight" request with an `Origin` header, and the server answers with `Access-Control-Allow-Origin` only for origins it trusts. **Custom headers** such as `X-Request-ID` let you trace one request through logs; the server should return the id you sent. **Deprecation** headers (`Deprecation`, `Sunset`, `Link rel="successor-version"`) warn clients that an old version is going away. Security headers such as `X-Content-Type-Options: nosniff` should be present on every response.

**How we will learn it**

1. Ask for a CSV and for unsupported formats.
2. Run the ETag flow: get, repeat with If-None-Match, change, repeat.
3. Check caching and deprecation headers.
4. Test the CORS preflight for an allowed and a forbidden origin.
5. Check request id and security headers.

**Practice questions**

1. (Easy) Export the books as CSV and as JSON, and ask for XML.
2. (Hard) Run the ETag flow and show a changed book gets a new tag.
3. (Easy) Check the caching and deprecation headers of one book.
4. (Medium) Send a CORS preflight from an allowed and from an unknown origin.
5. (Easy) Send your own request id and check it is returned, and check the nosniff header.

**Answers**

```http
# Export as CSV
GET {{baseUrl}}/books/export
Accept: text/csv
```

```js
// Tests
pm.test("A CSV file is returned", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.headers.get("Content-Type")).to.include("text/csv");
  pm.expect(pm.response.headers.get("Content-Disposition")).to.include("books.csv");
  pm.expect(pm.response.text().split("\n")[0]).to.eql("id,title,price");
});
```

```http
# Export as JSON
GET {{baseUrl}}/books/export
Accept: application/json
```

```js
// Tests
pm.test("A JSON list is returned", function () {
  pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
  pm.expect(pm.response.json()).to.be.an("array").with.lengthOf(12);
});
```

```http
# Export as XML
GET {{baseUrl}}/books/export
Accept: application/xml
```

```js
// Tests
pm.test("An unsupported format gives 406 and lists what is supported", function () {
  pm.response.to.have.status(406);
  pm.expect(pm.response.json().detail).to.include("text/csv");
});
```

```http
# ETag: first read
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("The response carries an ETag", function () { pm.response.to.have.header("ETag"); });
pm.collectionVariables.set("etag", pm.response.headers.get("ETag"));
```

```http
# ETag: ask again with If-None-Match
GET {{baseUrl}}/books/1
If-None-Match: {{etag}}
```

```js
// Tests
pm.test("Unchanged content gives 304 and no body", function () {
  pm.response.to.have.status(304);
  pm.expect(pm.response.text()).to.eql("");
});
```

```http
# ETag: change the book
PATCH {{baseUrl}}/books/1
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "price": 34 }
```

```js
// Tests
pm.test("The price was changed", function () { pm.response.to.have.status(200); });
```

```http
# ETag: ask again after the change
GET {{baseUrl}}/books/1
If-None-Match: {{etag}}
```

```js
// Tests
pm.test("Changed content gives 200 with the new data", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().price).to.eql(34);
});
pm.test("The ETag changed", function () { pm.expect(pm.response.headers.get("ETag")).to.not.eql(pm.collectionVariables.get("etag")); });
```

```http
# Caching and deprecation headers
GET {{baseUrl}}/books/2
```

```js
// Tests
pm.test("Caching and deprecation headers are present", function () {
  pm.expect(pm.response.headers.get("Cache-Control")).to.eql("max-age=60");
  pm.expect(pm.response.headers.get("Deprecation")).to.eql("true");
  pm.expect(pm.response.headers.get("Link")).to.include("successor-version");
});
```

```http
# CORS preflight from an allowed origin
OPTIONS {{baseUrl}}/books
Origin: https://app.example.test
Access-Control-Request-Method: GET
```

```js
// Tests
pm.test("The allowed origin is echoed back", function () {
  pm.response.to.have.status(204);
  pm.expect(pm.response.headers.get("Access-Control-Allow-Origin")).to.eql("https://app.example.test");
  pm.expect(pm.response.headers.get("Access-Control-Allow-Methods")).to.include("GET");
});
```

```http
# CORS preflight from an unknown origin
OPTIONS {{baseUrl}}/books
Origin: https://unknown.example.test
Access-Control-Request-Method: GET
```

```js
// Tests
pm.test("An unknown origin gets no permission header", function () {
  pm.expect(pm.response.headers.has("Access-Control-Allow-Origin")).to.be.false;
});
```

```http
# Request id and security header
GET {{baseUrl}}/health
X-Request-ID: qa-trace-12345
```

```js
// Tests
pm.test("The request id I sent comes back unchanged", function () { pm.expect(pm.response.headers.get("X-Request-ID")).to.eql("qa-trace-12345"); });
pm.test("The nosniff security header is present", function () { pm.expect(pm.response.headers.get("X-Content-Type-Options")).to.eql("nosniff"); });
```

Notes. In the ETag flow the tag is saved in a collection variable by one request and sent by the next. Postman may show 304 responses with an empty Body; that is correct. The CORS test checks only what the **server sends**; enforcement happens in browsers, not in Postman. If you meet an API that returns `Access-Control-Allow-Origin: *` together with cookies or tokens, report it, because it allows any website to call it.

---

### Day 20: Business workflows and state

**Concept description**

The most valuable API tests follow **business scenarios**, because that is where requirements live: "a customer places an order, stock goes down, the order is shipped, a shipped order cannot be cancelled". Build such a scenario as a **sequence of chained requests** that you can run top to bottom in the Runner. Typical checks along the way: the **calculation** (the order total equals the sum of price times quantity), the **side effects** on other resources (stock decreases when an order is placed and increases when it is cancelled), **ownership** (customers see only their own orders), **state rules** (only allowed transitions succeed, others return 409 Conflict), and **idempotency**. An **Idempotency-Key** header lets a client safely repeat a POST: the first call creates the order (201), a repeat with the same key returns the **same** order (200, with a header saying it was replayed) and creates nothing new; this is how payments avoid double charges when a request is retried after a timeout. Always check **money** carefully: computers store decimals in binary, so totals can come back as `3.3000000000000003`; a correct API rounds to cents.

**How we will learn it**

1. Record a book's stock, place an order, and check the total and the stock.
2. Repeat the order with the same idempotency key.
3. Check the customer's order list and that another customer cannot see it in their list.
4. Move the order through ship and cancel and check the forbidden moves.
5. Cancel an order and check the stock returns.
6. Test the validation and stock rules.
7. Check the rounding of money.

**Practice questions**

1. (Hard) Place an order for two copies of book 8 and one of book 9, and check the status, total and that stock decreased.
2. (Medium) Send the same order again with the same idempotency key and prove no second order was created.
3. (Medium) List alice's orders and bob's orders and check ownership.
4. (Medium) As admin ship the order, then try to cancel it, and try to ship it again.
5. (Medium) Place a new order, cancel it, and check the stock was restored.
6. (Medium) Check quantity 0, an unknown book, an empty item list and too much stock.
7. (Medium) Order three Pocket Guides and check the total is a whole number of cents.

**Answers**

```http
# Workflow: stock before
GET {{baseUrl}}/books/8
```

```js
// Tests
pm.collectionVariables.set("stockBefore", pm.response.json().stock);
pm.test("Dune starts with a stock of 20", function () { pm.expect(pm.response.json().stock).to.eql(20); });
```

```http
# Workflow: place an order
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json
Idempotency-Key: {{idemKey}}

{ "items": [ { "bookId": 8, "quantity": 2 }, { "bookId": 9, "quantity": 1 } ] }
```

```js
// Pre-request
pm.collectionVariables.set("idemKey", pm.variables.replaceIn("{{$guid}}"));
```

```js
// Tests
const order = pm.response.json();
pm.collectionVariables.set("orderId", order.id);
pm.test("The order is created", function () {
  pm.response.to.have.status(201);
  pm.expect(pm.response.headers.get("Location")).to.eql("/orders/" + order.id);
  pm.expect(order.status).to.eql("created");
});
pm.test("The total is 2 x 9.99 + 1 x 8.50", function () { pm.expect(order.total).to.eql(28.48); });
pm.test("Each line records the price at the time of the order", function () {
  pm.expect(order.items).to.have.lengthOf(2);
  pm.expect(order.items[0]).to.include({ bookId: 8, quantity: 2, unitPrice: 9.99 });
});
```

```http
# Workflow: stock after the order
GET {{baseUrl}}/books/8
```

```js
// Tests
pm.test("Stock went down by the ordered quantity", function () {
  pm.expect(pm.response.json().stock).to.eql(Number(pm.collectionVariables.get("stockBefore")) - 2);
});
```

```http
# Workflow: repeat the order with the same key
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json
Idempotency-Key: {{idemKey}}

{ "items": [ { "bookId": 8, "quantity": 2 }, { "bookId": 9, "quantity": 1 } ] }
```

```js
// Tests
pm.test("The repeat returns the same order, marked as a replay", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.headers.get("Idempotent-Replayed")).to.eql("true");
  pm.expect(pm.response.json().id).to.eql(Number(pm.collectionVariables.get("orderId")));
});
```

```http
# Workflow: stock after the repeat
GET {{baseUrl}}/books/8
```

```js
// Tests
pm.test("The repeat did not take stock a second time", function () {
  pm.expect(pm.response.json().stock).to.eql(Number(pm.collectionVariables.get("stockBefore")) - 2);
});
```

```http
# Workflow: alice's orders
GET {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("Alice sees her order", function () {
  const ids = pm.response.json().items.map(function (o) { return o.id; });
  pm.expect(ids).to.include(Number(pm.collectionVariables.get("orderId")));
});
```

```http
# Workflow: bob's orders
GET {{baseUrl}}/orders
Authorization: Bearer {{bobToken}}
```

```js
// Tests
pm.test("Bob does not see alice's order in his list", function () {
  pm.expect(pm.response.json().total).to.eql(0);
});
```

```http
# Workflow: ship the order as admin
POST {{baseUrl}}/orders/{{orderId}}/ship
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("The order is shipped", function () { pm.response.to.have.status(200); pm.expect(pm.response.json().status).to.eql("shipped"); });
```

```http
# Workflow: cancel a shipped order
POST {{baseUrl}}/orders/{{orderId}}/cancel
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("A shipped order cannot be cancelled", function () {
  pm.response.to.have.status(409);
  pm.expect(pm.response.json().detail).to.include("shipped");
});
```

```http
# Workflow: ship it again
POST {{baseUrl}}/orders/{{orderId}}/ship
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("A shipped order cannot be shipped twice", function () { pm.response.to.have.status(409); });
```

```http
# Workflow: place a second order
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 8, "quantity": 3 } ] }
```

```js
// Tests
pm.collectionVariables.set("secondOrderId", pm.response.json().id);
pm.test("The second order is created", function () { pm.response.to.have.status(201); });
```

```http
# Workflow: cancel the second order
POST {{baseUrl}}/orders/{{secondOrderId}}/cancel
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("The order is cancelled", function () { pm.response.to.have.status(200); pm.expect(pm.response.json().status).to.eql("cancelled"); });
```

```http
# Workflow: stock after the cancellation
GET {{baseUrl}}/books/8
```

```js
// Tests
pm.test("Cancelling returned the three copies to stock", function () {
  pm.expect(pm.response.json().stock).to.eql(Number(pm.collectionVariables.get("stockBefore")) - 2);
});
```

```http
# Workflow: quantity zero
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 8, "quantity": 0 } ] }
```

```js
// Tests
pm.test("Quantity 0 is rejected and the field is named", function () {
  pm.response.to.have.status(422);
  pm.expect(pm.response.json().errors[0].field).to.eql("items[0].quantity");
});
```

```http
# Workflow: unknown book
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 9999, "quantity": 1 } ] }
```

```js
// Tests
pm.test("An unknown book is rejected", function () {
  pm.response.to.have.status(422);
  pm.expect(pm.response.json().errors[0].field).to.eql("items[0].bookId");
});
```

```http
# Workflow: empty item list
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [] }
```

```js
// Tests
pm.test("An empty order is rejected", function () { pm.response.to.have.status(422); });
```

```http
# Workflow: more than the stock
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 12, "quantity": 6 } ] }
```

```js
// Tests
pm.test("Asking for more than the stock gives 409", function () { pm.response.to.have.status(409); pm.expect(pm.response.json().type).to.include("insufficient-stock"); });
```

```http
# Workflow: money rounding
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 3, "quantity": 3 } ] }
```

```js
// Tests
pm.test("BUG: the total of 3 x 1.10 should be exactly 3.3 (rounded to cents)", function () {
  pm.expect(pm.response.json().total).to.eql(3.3);
});
```

Notes. The last test is a defect: the API returns `3.3000000000000003` because it does not round money to cents. Customers would see the strange number and accounting totals would drift. Other things to confirm in a real project: a second customer **cannot cancel** someone else's order (Day 25), and concurrent orders for the last copy do not oversell (Day 36).

---

### Day 21: Test data management and hygiene

**Concept description**

API tests change data, so **test data** decides whether your suite is trustworthy. Principles. **Independence**: every test creates what it needs and does not depend on another test's leftovers, because the Runner may run requests in any subset or order. **Uniqueness**: data that must be unique (an email, an ISBN, a title) is generated fresh each run so runs never collide, either with Postman's dynamic variables (`{{$guid}}`, `{{$timestamp}}`, `{{$randomInt}}`, `{{$randomEmail}}`) or with a pre-request script. **Cleanup**: after a scenario, delete what it created (a **teardown** request) or reset the environment. **Known starting state**: begin a session by resetting or by creating exactly the data you need. **Recognisable data**: give test data a visible prefix (such as `QA_`) so it is easy to find and remove in shared environments. **Realistic but harmless**: never copy real customer data into tests; use generated or anonymised values. **Shared environments**: when several testers use one server, use data names that include your own name or a run id so you do not break each other's tests. In Postman, a **folder-level pre-request script** runs before every request in the folder, a convenient place to generate the day's unique values once and reuse them in every request's body.

**How we will learn it**

1. Generate a unique title and ISBN in a folder-level script.
2. Create two books with generated data and check there is no clash.
3. Clean up the books at the end.
4. Check the cleanup worked.
5. Decide how to keep data safe in a shared environment.

**Practice questions**

1. (Medium) Write a folder-level pre-request script that creates a unique title and a unique 13-digit ISBN.
2. (Medium) Create two books with generated data and show both succeed.
3. (Medium) Delete both books in a teardown and check they are gone.
4. (Easy) Show that the book count is back to the starting number.
5. (Easy) List four rules for test data in a shared environment.

**Answers**

```js
// Folder pre-request
// runs before every request in this day's folder, so every request can use {{uniqueTitle}} and {{uniqueIsbn}}
const stamp = String(Date.now());
pm.variables.set("uniqueTitle", "QA_Book_" + stamp + "_" + Math.floor(Math.random() * 1000));
pm.variables.set("uniqueIsbn", stamp);
```

```http
# Data: count books at the start
GET {{baseUrl}}/books
```

```js
// Tests
pm.collectionVariables.set("countBefore", pm.response.json().total);
pm.test("The folder starts from the 12 seed books", function () { pm.expect(pm.response.json().total).to.eql(12); });
```

```http
# Data: create the first generated book
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "{{uniqueTitle}}", "author": "QA_Author", "price": 10, "genre": "tech", "isbn": "{{uniqueIsbn}}" }
```

```js
// Tests
pm.test("The first generated book is created", function () { pm.response.to.have.status(201); });
pm.test("The generated ISBN has 13 digits", function () { pm.expect(pm.response.json().isbn).to.match(/^\d{13}$/); });
pm.collectionVariables.set("firstId", pm.response.json().id);
```

```http
# Data: create the second generated book
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "{{uniqueTitle}}_second", "author": "QA_Author", "price": 12, "genre": "tech", "isbn": "{{secondIsbn}}" }
```

```js
// Pre-request
// a second unique ISBN: change the last digit of the generated one
const isbn = pm.variables.get("uniqueIsbn");
pm.variables.set("secondIsbn", isbn.slice(0, 12) + ((Number(isbn[12]) + 1) % 10));
```

```js
// Tests
pm.test("The second generated book is created without a clash", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("secondId", pm.response.json().id);
```

```http
# Data: teardown the first book
DELETE {{baseUrl}}/books/{{firstId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("The first book is removed", function () { pm.response.to.have.status(204); });
```

```http
# Data: teardown the second book
DELETE {{baseUrl}}/books/{{secondId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("The second book is removed", function () { pm.response.to.have.status(204); });
```

```http
# Data: count books at the end
GET {{baseUrl}}/books
```

```js
// Tests
pm.test("The count is back to the starting number", function () {
  pm.expect(pm.response.json().total).to.eql(Number(pm.collectionVariables.get("countBefore")));
});
```

Question 5, rules for a shared environment: (1) put your name or a run id in every title and email you create; (2) delete what you create at the end of the scenario; (3) never modify or delete data you did not create; (4) never use real customer information. When the whole environment belongs to one team, a **Reset** request (as in the Setup folder) is the simplest way to return to a known state before every run.

---

### Day 22: Checkpoint 3, Designing functional API tests

**Concept description**

No new concepts. You combine Days 15 to 21: test design, validation, data-driven runs, query parameters, headers, workflows and test data. Spend about 20 minutes per problem. Every test should have a clear name, a status check, a body check and, when data changes, a follow-up check.

**How we will learn it**

1. Solve each problem without looking at the answers.
2. Run the problems in the Runner from top to bottom.
3. Re-read the matching day for any problem that took over 20 minutes.

**Practice questions**

1. (Medium) Check the minimum and maximum title lengths (1 and 100 characters) are accepted.
2. (Medium) Check that an offset of 10 with a limit of 5 starts at book 11.
3. (Medium) Check that a cheaper filter and a sort together work: books up to 15 sorted by price descending.
4. (Hard) Place an order for one book as bob, cancel it, and check the stock returns.
5. (Medium) Check the CSV export contains one line per book plus the header.

**Answers**

```http
# Checkpoint: title of one character
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "T", "author": "A", "price": 10, "genre": "tech" }
```

```js
// Tests
pm.test("A one-character title is accepted", function () { pm.response.to.have.status(201); });
```

```http
# Checkpoint: title of 100 characters
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "{{title100}}", "author": "A", "price": 10, "genre": "tech" }
```

```js
// Pre-request
pm.variables.set("title100", "T".repeat(100));
```

```js
// Tests
pm.test("A 100-character title is accepted", function () { pm.response.to.have.status(201); pm.expect(pm.response.json().title).to.have.lengthOf(100); });
```

```http
# Checkpoint: last page of two
GET {{baseUrl}}/books?sort=id&limit=5&offset=10
```

```js
// Tests
pm.test("The page starts at book 11 and holds the remaining books", function () {
  pm.expect(pm.response.json().items.length).to.be.at.least(2);
  pm.expect(pm.response.json().items[0].id).to.eql(11);
});
```

```http
# Checkpoint: filter and sort together
GET {{baseUrl}}/books?maxPrice=15&sort=-price&limit=50
```

```js
// Tests
pm.test("Every book costs 15 or less, most expensive first", function () {
  const prices = pm.response.json().items.map(function (b) { return b.price; });
  prices.forEach(function (p) { pm.expect(p).to.be.at.most(15); });
  for (let i = 1; i < prices.length; i++) { pm.expect(prices[i]).to.be.at.most(prices[i - 1]); }
});
```

```http
# Checkpoint: stock before
GET {{baseUrl}}/books/10
```

```js
// Tests
pm.collectionVariables.set("stock10", pm.response.json().stock);
pm.test("Stock is known", function () { pm.expect(pm.response.json().stock).to.be.a("number"); });
```

```http
# Checkpoint: bob orders a book
POST {{baseUrl}}/orders
Authorization: Bearer {{bobToken}}
Content-Type: application/json

{ "items": [ { "bookId": 10, "quantity": 1 } ] }
```

```js
// Tests
pm.test("Bob's order is created", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("bobOrderId", pm.response.json().id);
```

```http
# Checkpoint: bob cancels it
POST {{baseUrl}}/orders/{{bobOrderId}}/cancel
Authorization: Bearer {{bobToken}}
```

```js
// Tests
pm.test("Bob can cancel his own order", function () { pm.response.to.have.status(200); });
```

```http
# Checkpoint: stock after the cancellation
GET {{baseUrl}}/books/10
```

```js
// Tests
pm.test("The stock is back where it started", function () { pm.expect(pm.response.json().stock).to.eql(Number(pm.collectionVariables.get("stock10"))); });
```

```http
# Checkpoint: CSV export
GET {{baseUrl}}/books/export
Accept: text/csv
```

```js
// Tests
pm.test("One CSV line per book plus the header", function () {
  const lines = pm.response.text().trim().split("\n");
  pm.expect(lines).to.have.lengthOf(1 + 12 + 2);
  pm.expect(lines[0]).to.eql("id,title,price");
});
```

Note on the last test: the earlier requests in this checkpoint created two extra books (the one-character and the 100-character titles), so the file has twelve seeded books plus two, plus the header. Tests that depend on counts are fragile when data changes, which is the reason for the Reset request at the start of each session.

---

## Module 4: Advanced Postman and API behaviours

### Day 23: Scripting in depth

**Concept description**

You already write test scripts; today you learn how scripts work together. **Order of execution** for one request: the **collection** pre-request script, then the **folder** pre-request script, then the **request** pre-request script, then the request is sent, then the collection, folder and request **test** scripts. Variables set with `pm.variables.set` are **local**: they live only for that one run of the request and are visible to all of those scripts, which is how a shared script can receive values from a single request. Put code that every request needs (signing in again when a token has expired, adding a header, a check that every response is fast) at the **collection** or **folder** level, and request-specific code on the request. A script can **send its own requests** with `pm.sendRequest(options, callback)`, for example to sign in or to prepare data, and Postman waits for it to finish before sending the real request. Useful habits: **loop** over arrays to check every item and include the item in the test name; use `try { ... } catch (e) { ... }` where a response may not be JSON (a 204 has no body); write small **functions** for repeated logic; and use `console.log` and the **Postman Console** to see values. The most common script mistakes: using a variable that was never set (`undefined`), forgetting that data from CSV files is text, comparing text with a number, and forgetting that `pm.sendRequest` is asynchronous (do your work **inside** its callback).

**How we will learn it**

1. Build a collection-level script that signs the three users in again whenever a token is missing or about to expire.
2. Prove it works by deleting the token and calling a protected request.
3. Prove the order in which scripts run.
4. Loop over a whole list and check every item.
5. Handle a response that has no JSON body.

**Practice questions**

1. (Hard) Write a collection-level pre-request script that signs in again for any of the three users whose token is missing or expires within 30 seconds.
2. (Medium) Delete the admin token, then call "who am I" and show it still works.
3. (Medium) Prove the order: collection, folder, then request.
4. (Medium) Check every book in the list: required fields, positive price, non-negative stock, with the book id in each test name.
5. (Easy) Read a response that has no body without causing a script error.

**Answers**

```js
// Collection pre-request
pm.variables.set("scriptOrder", "collection");

// Keep the three practice users signed in: log in again when a token is missing or about to expire
function needsLogin(token) {
  if (!token) { return true; }
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const exp = JSON.parse(atob(part + "=".repeat((4 - (part.length % 4)) % 4))).exp;
    return exp * 1000 < Date.now() + 30000;
  } catch (error) { return true; }
}
[["adminToken", "adminEmail", "adminPassword"], ["aliceToken", "aliceEmail", "alicePassword"], ["bobToken", "bobEmail", "bobPassword"]].forEach(function (user) {
  if (needsLogin(pm.environment.get(user[0]))) {
    pm.sendRequest({
      url: pm.environment.get("baseUrl") + "/auth/login", method: "POST", header: { "Content-Type": "application/json" },
      body: { mode: "raw", raw: JSON.stringify({ email: pm.environment.get(user[1]), password: pm.environment.get(user[2]) }) },
    }, function (error, response) {
      if (!error && response.code === 200) { pm.environment.set(user[0], response.json().accessToken); }
    });
  }
});
```

```js
// Folder pre-request
pm.variables.set("scriptOrder", pm.variables.get("scriptOrder") + ">folder");
```

```http
# Scripting: remove the admin token
GET {{baseUrl}}/health
```

```js
// Tests
pm.environment.unset("adminToken");
pm.test("The admin token has been removed", function () { pm.expect(pm.environment.has("adminToken")).to.be.false; });
```

```http
# Scripting: auto-login in action
GET {{baseUrl}}/me
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("The collection script signed the admin in again before this request", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().email).to.eql("admin@example.com");
});
```

```http
# Scripting: order of execution
GET {{baseUrl}}/health
```

```js
// Pre-request
pm.variables.set("scriptOrder", pm.variables.get("scriptOrder") + ">request");
```

```js
// Tests
pm.test("Scripts ran from the widest level to the narrowest", function () {
  pm.expect(pm.variables.get("scriptOrder")).to.eql("collection>folder>request");
});
```

```http
# Scripting: check every book in the list
GET {{baseUrl}}/books?limit=50
```

```js
// Tests
pm.response.json().items.forEach(function (book) {
  pm.test("Book " + book.id + " is well formed", function () {
    pm.expect(book.title).to.be.a("string").and.not.empty;
    pm.expect(book.price).to.be.above(0);
    pm.expect(book.stock).to.be.at.least(0);
    pm.expect(["fiction", "science", "history", "tech"]).to.include(book.genre);
  });
});
```

```http
# Scripting: a response with no body
GET {{baseUrl}}/status/204
```

```js
// Tests
let body = null;
try { body = pm.response.json(); } catch (error) { console.log("No JSON body in this response"); }
pm.test("The script survived the empty body", function () { pm.expect(body).to.be.null; });
```

Notes. Open **View → Show Postman Console** and send the last request: you will see the log line. The auto-login script is a pattern worth keeping in every real collection: no more "401 expired" interruptions. To apply the same idea to one token only, copy the function and keep a single line in the list. In Postman the collection-level scripts are edited by opening the collection and choosing its **Scripts** tab; folder scripts the same way on the folder.

---

### Day 24: JSON Schema and contract testing

**Concept description**

Checking one field at a time is thorough but slow to write. A **JSON Schema** describes the whole shape of a response in one object: the type of each field, which fields are required, allowed values, number ranges, text patterns and whether unknown fields are allowed. One line then validates everything: `pm.response.to.have.jsonSchema(schema)`. Common keywords: `type` (object, array, string, integer, number, boolean), `required` (list of field names), `properties` (a schema per field), `enum` (allowed values), `minimum` and `maximum`, `minLength` and `maxLength`, `pattern` (a text pattern), `items` (the schema for each list item) and `additionalProperties: false` (reject fields not listed). A **contract** is the agreement between the API and its users about exactly this shape, and **contract testing** checks the API keeps its promises: the same response must keep matching the schema after every release. The OpenAPI document you met on Day 5 already contains these schemas under `components.schemas`, so you can **read them from the document** and validate live responses against them; the documentation then cannot drift from reality unnoticed. Two kinds of drift to look for: a field **missing or of the wrong type** (breaks clients), and an **undocumented extra field** (often a data leak, such as an internal price or a password hash).

**How we will learn it**

1. Validate one book against a hand-written schema.
2. Validate a list using a schema that refers to a book definition.
3. Validate the error format.
4. Read the schema from the OpenAPI document and validate with it.
5. Check that every response status you receive is documented.

**Practice questions**

1. (Medium) Write a schema for a book and validate book 1, once allowing extra fields and once forbidding them.
2. (Medium) Write a schema for the book list and validate it.
3. (Easy) Write a schema for error responses and validate a 404.
4. (Hard) Fetch the OpenAPI document inside a test, take the Book schema from it and validate the response.
5. (Medium) Check that the login response matches the documented Token schema.

**Answers**

```http
# Contract: one book
GET {{baseUrl}}/books/1
```

```js
// Tests
const properties = {
  id: { type: "integer" },
  title: { type: "string", minLength: 1, maxLength: 100 },
  author: { type: "string" },
  price: { type: "number", exclusiveMinimum: 0, maximum: 1000 },
  genre: { type: "string", enum: ["fiction", "science", "history", "tech"] },
  isbn: { type: "string", pattern: "^\\d{13}$" },
  stock: { type: "integer", minimum: 0 },
};
const required = ["id", "title", "author", "price", "genre"];
pm.test("The book has the required fields with the right types", function () {
  pm.response.to.have.jsonSchema({ type: "object", required: required, properties: properties });
});
pm.test("BUG: the book contains only documented fields (internalCost is leaking)", function () {
  pm.response.to.have.jsonSchema({ type: "object", required: required, properties: properties, additionalProperties: false });
});
pm.test("BUG: no undocumented fields in the response", function () {
  const extra = Object.keys(pm.response.json()).filter(function (key) { return !(key in properties); });
  pm.expect(extra).to.eql([]);
});
```

```http
# Contract: the list
GET {{baseUrl}}/books?limit=5
```

```js
// Tests
const schema = {
  type: "object",
  required: ["items", "total", "limit", "offset"],
  properties: {
    items: { type: "array", items: { $ref: "#/definitions/book" } },
    total: { type: "integer", minimum: 0 },
    limit: { type: "integer" },
    offset: { type: "integer", minimum: 0 },
  },
  definitions: {
    book: { type: "object", required: ["id", "title", "author", "price", "genre"], properties: { id: { type: "integer" }, title: { type: "string" }, author: { type: "string" }, price: { type: "number" }, genre: { type: "string" } } },
  },
};
pm.test("The list matches the list schema", function () { pm.response.to.have.jsonSchema(schema); });
```

```http
# Contract: the error format
GET {{baseUrl}}/books/9999
```

```js
// Tests
pm.test("The error matches the problem schema", function () {
  pm.response.to.have.jsonSchema({
    type: "object",
    required: ["type", "title", "status", "detail"],
    properties: { type: { type: "string" }, title: { type: "string" }, status: { type: "integer", enum: [404] }, detail: { type: "string" } },
  });
});
```

```http
# Contract: validate with the schema from the OpenAPI document
GET {{baseUrl}}/books/3
```

```js
// Tests
pm.sendRequest(pm.environment.get("baseUrl") + "/openapi.json", function (error, response) {
  const schema = response.json().components.schemas.Book;
  pm.test("BUG: the response matches the Book schema published in the OpenAPI document", function () {
    pm.response.to.have.jsonSchema(schema);
  });
  pm.test("The published schema lists the required fields", function () {
    pm.expect(schema.required).to.include.members(["id", "title", "author", "price", "genre"]);
  });
});
```

```http
# Contract: login response against the documented Token schema
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "{{alicePassword}}" }
```

```js
// Tests
pm.sendRequest(pm.environment.get("baseUrl") + "/openapi.json", function (error, response) {
  const tokenSchema = response.json().components.schemas.Token;
  pm.test("The login response matches the Token schema", function () { pm.response.to.have.jsonSchema(tokenSchema); });
});
```

```http
# Contract: the 404 status is documented
GET {{baseUrl}}/books/9999
```

```js
// Tests
pm.sendRequest(pm.environment.get("baseUrl") + "/openapi.json", function (error, response) {
  const documented = Object.keys(response.json().paths["/books/{id}"].get.responses);
  pm.test("The status code received is documented for this operation", function () {
    pm.expect(documented).to.include(String(pm.response.code));
  });
});
```

Notes. Two tests report the same defect in two ways: the schema says "no extra fields" and the property list says the same in words. The leaked field `internalCost` is the shop's own cost price, which customers must never see; no screen test would ever find it, because screens simply ignore fields they do not use. In real projects, keep one schema per response type in a collection variable or in the collection-level script, and reuse it in every request that returns that type.

---

### Day 25: Authorization testing

**Concept description**

Authentication proves who you are; **authorization** decides what you may do, and failures here are among the most serious defects. Test authorization with a **permission matrix**: rows are operations, columns are roles (anonymous, customer, admin), cells are the expected outcome. For every operation test each role: anonymous gets **401**, a signed-in user without permission gets **403**, a permitted user succeeds. A second, subtler area is **ownership**: a customer must only reach **their own** data. The classic defect is **IDOR** (insecure direct object reference, also called **broken object level authorization**): a customer changes the id in the URL (`/orders/7`) and sees someone else's order. Test it by creating data as one user and then asking for it as another. Also check that the **lists** a user sees contain only their own items, that an **admin** can see everything, and that forbidden actions **change nothing** (verify afterwards). Return the same kind of refusal for "does not exist" and "not yours" where possible, so attackers cannot learn which ids exist. Remember that hiding a button on the screen is not security: the API itself must refuse.

**How we will learn it**

1. Build the matrix for three admin-only operations and three roles.
2. Create an order as one customer and try to read and cancel it as another.
3. Check an administrator can read any order.
4. Check a customer cannot perform administrator actions on orders and books.

**Practice questions**

1. (Medium) Test creating a book, starting a report and registering a webhook as anonymous, as alice and as admin.
2. (Hard) Bob places an order; check alice cannot read it.
3. (Medium) Check alice cannot cancel bob's order and the order stays unchanged.
4. (Easy) Check the admin can read bob's order.
5. (Easy) Check alice cannot ship an order or change a book.

**Answers**

```http
# Matrix: create book, anonymous
POST {{baseUrl}}/books
Content-Type: application/json

{ "title": "Matrix", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("Anonymous gets 401", function () { pm.response.to.have.status(401); });
```

```http
# Matrix: create book, alice
POST {{baseUrl}}/books
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "title": "Matrix", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("A customer gets 403", function () { pm.response.to.have.status(403); });
```

```http
# Matrix: create book, admin
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Matrix", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("An admin gets 201", function () { pm.response.to.have.status(201); });
```

```http
# Matrix: start report, anonymous
POST {{baseUrl}}/reports
```

```js
// Tests
pm.test("Anonymous gets 401", function () { pm.response.to.have.status(401); });
```

```http
# Matrix: start report, alice
POST {{baseUrl}}/reports
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("A customer gets 403", function () { pm.response.to.have.status(403); });
```

```http
# Matrix: start report, admin
POST {{baseUrl}}/reports
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("An admin gets 202 Accepted", function () { pm.response.to.have.status(202); });
```

```http
# Matrix: register webhook, anonymous
POST {{baseUrl}}/webhooks
Content-Type: application/json

{ "url": "{{baseUrl}}/sink", "secret": "matrix" }
```

```js
// Tests
pm.test("Anonymous gets 401", function () { pm.response.to.have.status(401); });
```

```http
# Matrix: register webhook, alice
POST {{baseUrl}}/webhooks
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "url": "{{baseUrl}}/sink", "secret": "matrix" }
```

```js
// Tests
pm.test("A customer gets 403", function () { pm.response.to.have.status(403); });
```

```http
# Matrix: register webhook, admin
POST {{baseUrl}}/webhooks
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "url": "{{baseUrl}}/sink", "secret": "matrix" }
```

```js
// Tests
pm.test("An admin gets 201", function () { pm.response.to.have.status(201); });
```

```http
# Ownership: bob places an order
POST {{baseUrl}}/orders
Authorization: Bearer {{bobToken}}
Content-Type: application/json

{ "items": [ { "bookId": 9, "quantity": 1 } ] }
```

```js
// Tests
pm.test("Bob's order is created", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("bobOrderId", pm.response.json().id);
```

```http
# Ownership: alice reads bob's order
GET {{baseUrl}}/orders/{{bobOrderId}}
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("BUG: a customer must not be able to read another customer's order (expected 403 or 404)", function () {
  pm.expect(pm.response.code).to.be.oneOf([403, 404]);
});
pm.test("BUG: the response to another customer must not contain order details", function () {
  pm.expect(pm.response.text()).to.not.include("unitPrice");
});
```

```http
# Ownership: alice's list does not include bob's order
GET {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("Alice's own list contains no order of bob's", function () {
  const ids = pm.response.json().items.map(function (o) { return o.id; });
  pm.expect(ids).to.not.include(Number(pm.collectionVariables.get("bobOrderId")));
});
```

```http
# Ownership: alice cancels bob's order
POST {{baseUrl}}/orders/{{bobOrderId}}/cancel
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("Alice may not cancel bob's order", function () { pm.response.to.have.status(403); });
```

```http
# Ownership: the order is unchanged
GET {{baseUrl}}/orders/{{bobOrderId}}
Authorization: Bearer {{bobToken}}
```

```js
// Tests
pm.test("Bob's order is still created, not cancelled", function () { pm.expect(pm.response.json().status).to.eql("created"); });
```

```http
# Ownership: admin reads any order
GET {{baseUrl}}/orders/{{bobOrderId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("An admin can read bob's order", function () { pm.response.to.have.status(200); });
```

```http
# Roles: alice cannot ship
POST {{baseUrl}}/orders/{{bobOrderId}}/ship
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("A customer may not ship orders", function () { pm.response.to.have.status(403); });
```

```http
# Roles: alice cannot change a book
PATCH {{baseUrl}}/books/1
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "price": 1 }
```

```js
// Tests
pm.test("A customer may not change books", function () { pm.response.to.have.status(403); });
```

Notes. The IDOR defect is in "alice reads bob's order": the API answers 200 with the full order, while cancelling the same order is correctly refused. That **inconsistency** is the clue: two operations on the same resource follow different rules. When you find one such hole, check every operation on that resource and on similar resources. In your real projects, list your roles and your operations, build the matrix before testing, and have the matrix agreed with the product owner.

---

### Day 26: Asynchronous APIs, polling and webhooks

**Concept description**

Some work takes too long to finish within one request: generating a report, processing a payment, sending an email. **Asynchronous APIs** answer immediately with **202 Accepted** and a way to follow progress: a **Location** header pointing to a status resource. The client then **polls**: it repeats `GET` on that address until the status becomes `done` (or `failed`). Test it in order: the start request returns 202 and a Location; the status resource moves through `queued`, `running` and `done`; the final result is correct; and an impossible case (the job never finishes) is detected by a **maximum number of attempts**, never an endless loop. In Postman you poll by making a test script send the same request again: `pm.execution.setNextRequest("name of the request")` jumps to a named request, and a short delay can be added with `setTimeout`. This works only when requests are run in the **Collection Runner** (or Newman), not when you press Send on a single request. Write assertions only for the **final** state, otherwise the "still running" answers will show as failures. A **webhook** is the opposite direction: the API calls **you** when something happens. You give it an address and a secret; when an event occurs the API sends a POST to your address with the event as JSON and a **signature** header, an HMAC (a cryptographic fingerprint made with the shared secret), so you can prove the message is genuine and unaltered. To test a webhook you need somewhere for the call to arrive; the practice API provides a **sink** (`/sink`) that records deliveries so you can read them afterwards.

**How we will learn it**

1. Start a report and check the 202 answer and Location.
2. Poll until it is done, with a maximum number of attempts.
3. Subscribe to webhooks, trigger an event, and read the delivery from the sink.
4. Verify the signature with the secret.

**Practice questions**

1. (Easy) Start a report as admin and check the 202 and Location.
2. (Hard) Poll the report until it is done, up to ten attempts, and check the result.
3. (Medium) Register a webhook that points at the sink.
4. (Medium) Place an order, wait briefly, and read the sink.
5. (Hard) Check the delivery has the right event name, order id and a valid signature.

**Answers**

```http
# Async: start a report
POST {{baseUrl}}/reports
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("202 Accepted with a Location to follow", function () {
  pm.response.to.have.status(202);
  pm.expect(pm.response.headers.get("Location")).to.match(/^\/reports\/\d+$/);
  pm.expect(pm.response.json().status).to.eql("queued");
});
pm.environment.set("reportUrl", pm.response.headers.get("Location"));
pm.collectionVariables.unset("pollAttempt");
```

```http
# Report: poll until done
GET {{baseUrl}}{{reportUrl}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
// Only run this with the Collection Runner: setNextRequest does nothing for a single Send
const report = pm.response.json();
const attempt = Number(pm.collectionVariables.get("pollAttempt") || 0) + 1;
pm.collectionVariables.set("pollAttempt", attempt);
if (report.status === "done") {
  pm.test("The report finished after " + attempt + " checks", function () { pm.expect(report.status).to.eql("done"); });
  pm.test("The result counts the books and values the stock", function () {
    pm.expect(report.result.books).to.eql(12);
    pm.expect(report.result.stockValue).to.be.above(0);
  });
} else if (attempt < 10) {
  setTimeout(function () {}, 200);
  pm.execution.setNextRequest("Report: poll until done");
} else {
  pm.test("The report finished within 10 checks", function () { pm.expect.fail("still " + report.status); });
}
```

```http
# Webhook: subscribe
POST {{baseUrl}}/webhooks
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "url": "{{baseUrl}}/sink", "secret": "s3cret" }
```

```js
// Tests
pm.test("The webhook is registered", function () { pm.response.to.have.status(201); });
```

```http
# Webhook: place an order to trigger the event
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 8, "quantity": 1 } ] }
```

```js
// Tests
pm.test("The order is created", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("hookOrderId", pm.response.json().id);
```

```http
# Webhook: read the delivery from the sink
GET {{baseUrl}}/sink
```

```js
// Pre-request
// give the API a moment to send the webhook
setTimeout(function () {}, 500);
```

```js
// Tests
const deliveries = pm.response.json();
pm.test("One delivery arrived", function () { pm.expect(deliveries).to.have.lengthOf(1); });
const delivery = deliveries[0];
const message = JSON.parse(delivery.body);
pm.test("The event name and order id are right", function () {
  pm.expect(delivery.event).to.eql("order.created");
  pm.expect(message.data.id).to.eql(Number(pm.collectionVariables.get("hookOrderId")));
});
pm.test("The signature proves the message is genuine", function () {
  pm.expect(delivery.signature).to.eql("sha256=" + CryptoJS.HmacSHA256(delivery.body, "s3cret").toString());
});
pm.test("A different secret would not match", function () {
  pm.expect(delivery.signature).to.not.eql("sha256=" + CryptoJS.HmacSHA256(delivery.body, "wrong-secret").toString());
});
```

Notes. In the polling request, the first line of the script explains the rule: the jump only works in the Runner. Run the **Async** folder in the Collection Runner to watch the status change. The delay of half a second in the pre-request script gives the API time to deliver. In real projects a webhook receiver is a small service you control (or a free request-catching site); the checks stay the same: right event, right data, valid signature, and what happens if the message arrives twice or late.

---

### Day 27: Reliability, rate limits and retries

**Concept description**

Real systems fail in small ways, and a good API tells clients how to cope. **Rate limiting** caps how many requests a client may send in a period: too many gives **429 Too Many Requests**, usually with a **Retry-After** header (seconds to wait) and headers showing the allowance (`X-RateLimit-Limit`, `X-RateLimit-Remaining`). Test that the limit exists, that the 429 carries a clear message and Retry-After, and that after waiting the API works again. **Transient failures** (**503 Service Unavailable**, timeouts) are expected to pass if the client retries; test that the error is clear, that Retry-After is honoured, and that your retry logic gives up after a maximum number of tries. Only **safe or idempotent** requests (GET, PUT, DELETE, and POSTs protected by an idempotency key) may be retried blindly; retrying an unprotected POST may create duplicates. **Slow responses** matter too: check response times against a limit, and use Postman's **request timeout** setting (in the app settings) so a hung request fails instead of waiting forever. In Postman you fire many quick calls from a script with `pm.sendRequest`, wait with `setTimeout`, and repeat a request with `pm.execution.setNextRequest` (Runner only).

**How we will learn it**

1. Use up the rate limit allowance and read the 429.
2. Wait for the limit to reset and check the API works again.
3. Retry a failing endpoint until it succeeds, with a maximum number of attempts.
4. Check the response time of a slow endpoint.
5. Check that a repeated POST with the same key is safe.

**Practice questions**

1. (Hard) Send six calls to the limited endpoint within a few seconds and check the sixth is refused with a clear 429.
2. (Medium) Wait as long as the server asks and check the next call succeeds.
3. (Hard) Call the flaky endpoint until it succeeds, waiting as the server asks, with a maximum of five attempts.
4. (Easy) Check a slow call takes about as long as requested and not far longer.
5. (Medium) Send the same order twice with one idempotency key and check only one order exists.

**Answers**

```http
# Rate limit: the sixth call
GET {{baseUrl}}/limited
```

```js
// Pre-request
// five quick calls use up the allowance of five per three seconds
for (let i = 0; i < 5; i++) { pm.sendRequest(pm.environment.get("baseUrl") + "/limited", function () {}); }
```

```js
// Tests
pm.test("The sixth call is refused with 429", function () { pm.response.to.have.status(429); });
pm.test("The refusal says how long to wait and shows the allowance", function () {
  pm.expect(Number(pm.response.headers.get("Retry-After"))).to.be.at.least(1);
  pm.expect(pm.response.headers.get("X-RateLimit-Remaining")).to.eql("0");
  pm.expect(pm.response.json().type).to.include("rate-limited");
});
pm.collectionVariables.set("retryAfter", pm.response.headers.get("Retry-After"));
```

```http
# Rate limit: wait and try again
GET {{baseUrl}}/limited
```

```js
// Pre-request
setTimeout(function () {}, Number(pm.collectionVariables.get("retryAfter")) * 1000 + 300);
```

```js
// Tests
pm.test("After waiting, the API accepts calls again", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.headers.get("X-RateLimit-Remaining")).to.eql("4");
});
```

```http
# Retry: flaky endpoint
GET {{baseUrl}}/flaky?key={{flakyKey}}
```

```js
// Pre-request
if (!pm.collectionVariables.get("flakyKey")) {
  pm.collectionVariables.set("flakyKey", pm.variables.replaceIn("{{$guid}}"));
  pm.collectionVariables.set("flakyAttempt", 0);
}
```

```js
// Tests
// Only run this with the Collection Runner: setNextRequest does nothing for a single Send
const attempt = Number(pm.collectionVariables.get("flakyAttempt")) + 1;
pm.collectionVariables.set("flakyAttempt", attempt);
if (pm.response.code === 503 && attempt < 5) {
  setTimeout(function () {}, Number(pm.response.headers.get("Retry-After")) * 1000);
  pm.execution.setNextRequest("Retry: flaky endpoint");
} else {
  pm.test("The endpoint succeeded after " + attempt + " attempts", function () {
    pm.response.to.have.status(200);
    pm.expect(attempt).to.eql(3);
  });
  pm.collectionVariables.unset("flakyKey");
}
```

```http
# Slow endpoint
GET {{baseUrl}}/slow?ms=1500
```

```js
// Tests
pm.test("The call took about 1.5 seconds", function () {
  pm.expect(pm.response.responseTime).to.be.above(1400);
  pm.expect(pm.response.responseTime).to.be.below(3000);
});
```

```http
# Idempotency: first order
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json
Idempotency-Key: retry-demo-1

{ "items": [ { "bookId": 10, "quantity": 1 } ] }
```

```js
// Tests
pm.test("The first call creates the order", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("firstOrder", pm.response.json().id);
```

```http
# Idempotency: the retry
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json
Idempotency-Key: retry-demo-1

{ "items": [ { "bookId": 10, "quantity": 1 } ] }
```

```js
// Tests
pm.test("The retry returns the same order and creates nothing new", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().id).to.eql(Number(pm.collectionVariables.get("firstOrder")));
});
```

```http
# Idempotency: only one order exists
GET {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("Alice has exactly one order", function () { pm.expect(pm.response.json().total).to.eql(1); });
```

Notes. The **limit** is 5 calls per 3 seconds, so six quick calls trigger the 429. The flaky endpoint fails its first two calls with 503 and a Retry-After of one second; the test checks both the behaviour (it works on the third try) and the safe-retry rule. To avoid endless loops always count attempts and stop.

---

### Day 28: Versioning and backward compatibility

**Concept description**

APIs change, and thousands of clients may depend on today's shape. **Versioning** lets the owner introduce changes without breaking them: the version is in the path (`/v2/books/1`), a header, or a media type. When a new version arrives the old one is **deprecated** (announced for removal, with headers such as `Deprecation: true`, `Sunset: <date>` and `Link: <...>; rel="successor-version"`) and finally retired. As a tester you check two directions. **Backward compatibility**: the old version keeps its promises. **Breaking changes** are those that break existing clients: removing or renaming a field, changing a field's type or meaning, making an optional field required, adding a required request field, changing a status code, or tightening validation. **Non-breaking changes** are additions: a new optional field, a new endpoint, a new optional parameter. Because additions are allowed, a client (and your test) should be a **tolerant reader**: check the fields it needs, not that the response equals a fixed whole object. **Consistency between versions**: the same book must have the same data in both. And a version may differ in **capability**: the new one here is read-only, so a change request must be refused with **405 Method Not Allowed** and an `Allow` header.

**How we will learn it**

1. Check the old version still has the fields old clients need.
2. Check the new shape: author list and price object.
3. Compare the two versions for the same book.
4. Test the read-only rule and the missing book in the new version.
5. Classify some changes as breaking or not.

**Practice questions**

1. (Easy) Check v1 contains the five fields old clients rely on, without requiring that no others exist.
2. (Medium) Check v2 returns a list of authors and a price with amount and currency.
3. (Hard) Check v1 and v2 agree on title and price for the same book.
4. (Medium) Check v2 refuses changes with 405 and an Allow header.
5. (Easy) Check v2 returns 404 for an unknown book.
6. (Medium) Classify these changes: rename `price` to `cost`; add `rating`; make `isbn` required; change `stock` from number to text.

**Answers**

```http
# Versions: v1 book
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("v1 keeps the fields old clients rely on (a tolerant reader ignores extra fields)", function () {
  const book = pm.response.json();
  ["id", "title", "author", "price", "genre"].forEach(function (field) { pm.expect(book).to.have.property(field); });
  pm.expect(book.price).to.be.a("number");
});
```

```http
# Versions: v2 book
GET {{baseUrl}}/v2/books/1
```

```js
// Tests
pm.test("v2 has a list of authors and a price object", function () {
  const book = pm.response.json();
  pm.expect(book.authors).to.be.an("array").with.lengthOf(1);
  pm.expect(book.price).to.have.property("amount").that.is.a("number");
  pm.expect(book.price).to.have.property("currency", "USD");
  pm.expect(book).to.not.have.property("author");
});
```

```http
# Versions: v1 and v2 agree
GET {{baseUrl}}/books/2
```

```js
// Tests
pm.sendRequest(pm.environment.get("baseUrl") + "/v2/books/2", function (error, response) {
  const v1 = pm.response.json();
  const v2 = response.json();
  pm.test("Both versions describe the same book", function () {
    pm.expect(v2.title).to.eql(v1.title);
    pm.expect(v2.authors[0]).to.eql(v1.author);
    pm.expect(v2.price.amount).to.eql(v1.price);
    pm.expect(v2.stock).to.eql(v1.stock);
  });
});
```

```http
# Versions: v2 is read-only
PATCH {{baseUrl}}/v2/books/1
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "price": 5 }
```

```js
// Tests
pm.test("Changes in v2 are refused with 405 and an Allow header", function () {
  pm.response.to.have.status(405);
  pm.expect(pm.response.headers.get("Allow")).to.eql("GET");
});
```

```http
# Versions: v2 unknown book
GET {{baseUrl}}/v2/books/9999
```

```js
// Tests
pm.test("An unknown book is 404 in v2 as well", function () { pm.response.to.have.status(404); });
```

Question 6: renaming `price` to `cost` is **breaking** (clients reading `price` get nothing); adding `rating` is **non-breaking**; making `isbn` required is **breaking** for clients that do not send it; changing `stock` from a number to text is **breaking** (code that does arithmetic on it fails). When a change is breaking, a new version (or a transition period with both fields) is needed. Keep a compatibility folder in your collection: one request per old behaviour that must keep working, run before every release.

---

### Day 29: Mock servers and API-first testing

**Concept description**

A **mock server** pretends to be the real API by returning prepared responses. Mocks let a team **start before the API exists**: front-end developers and testers build against agreed examples while the back end is still being written (**API-first** or contract-first development). They also let you test hard-to-produce situations (a 500, a timeout, an empty list, a rate-limit error) and keep tests running when a real dependency is unavailable or costly. In Postman you create a mock from a collection: each request can store **examples** (a saved sample response with its status code and body; use "Save response as example" on any response); Postman then provides a **mock URL** that answers requests matching your saved examples. Mocks are cloud features of your Postman account, so they need an account and an internet connection (check the current plan limits), and calls to your own `localhost` from the cloud are not possible, which is a reason the practice API is run locally here. You switch between real and mock by changing the **environment**: the same collection with `baseUrl` pointing at the mock URL. Write **mock-agnostic tests**: check shape and types rather than specific data values, so the same test passes against the mock and the real API; when the real API later answers differently from the example, that difference is a contract problem to resolve. Remember the limit of mocks: they only return what someone wrote down, so they prove nothing about the real service; keep real tests as well.

**How we will learn it**

1. Save a response as an example.
2. Write examples for an error and a rate limit.
3. Create a mock server and a second environment that points to it.
4. Write tests that work against both the mock and the real API.
5. Decide when to use a mock and when to use the real service.

**Practice questions**

1. (Easy) Describe, step by step, how to save a response as an example in Postman.
2. (Medium) Write the example bodies for a 404 and a 429 response.
3. (Medium) Describe how to create a mock server from a collection and an environment that uses it.
4. (Medium) Write tests that check the shape of a book and of an error and pass against either the mock or the real service.
5. (Easy) List three situations where a mock is the right tool.

**Answers**

Question 1. Send the request; in the response area choose **Save Response → Save as example** (the wording varies by version), name it for the situation ("Book found", "Book not found"), and save. The example keeps the status code, headers and body. Edit the example's body or status if you want a case the real API cannot easily produce.

Question 2, example bodies (save each as an example with the stated status code):

```text
404, "Book not found":
{ "type": "https://api.example.test/problems/not-found", "title": "Not Found", "status": 404, "detail": "No book with id 9999.", "instance": "/books/9999" }

429, "Rate limited" (also add the header Retry-After: 2):
{ "type": "https://api.example.test/problems/rate-limited", "title": "Too Many Requests", "status": 429, "detail": "Limit is 5 requests per 3 seconds." }
```

Question 3. Open the collection's menu and choose **Mock collection** (or **Mocks** in the sidebar), give the mock a name, and create it. Postman shows a **mock URL**. Create a new environment **Bookshop Mock** with the same variable names and `baseUrl` set to that mock URL, and switch to it in the top-right selector; every request now goes to the mock. Postman's documentation describes optional headers to pick a particular saved example by status code; check the current documentation for the exact names.

```http
# Mock-agnostic: book shape
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("The response has the shape of a book (works against the mock and the real API)", function () {
  pm.response.to.have.status(200);
  pm.response.to.have.jsonSchema({
    type: "object",
    required: ["id", "title", "author", "price", "genre"],
    properties: { id: { type: "integer" }, title: { type: "string" }, author: { type: "string" }, price: { type: "number" }, genre: { type: "string" } },
  });
});
```

```http
# Mock-agnostic: error shape
GET {{baseUrl}}/books/9999
```

```js
// Tests
pm.test("The error has the shape of a problem (works against the mock and the real API)", function () {
  pm.response.to.have.jsonSchema({
    type: "object",
    required: ["title", "status", "detail"],
    properties: { title: { type: "string" }, status: { type: "integer" }, detail: { type: "string" } },
  });
  pm.expect(pm.response.json().status).to.eql(pm.response.code);
});
```

Question 5. Use a mock when (1) the real API is not built yet but the screen team needs a contract, (2) you need an error or slow response that is hard to cause (payment declined, server down), (3) a paid or shared third-party service must not be called by every test run. Do not use a mock to prove the real API works; keep real tests for that, and run the same mock-agnostic tests against both so any difference shows.

---

### Day 30: Checkpoint 4, Advanced Postman and API behaviours

**Concept description**

No new concepts. You combine Days 23 to 29: scripting, contract testing, authorization, asynchronous behaviour, reliability and versions. Spend about 20 minutes per problem. Build your own version first and run the whole set in the Collection Runner.

**How we will learn it**

1. Solve each problem without looking at the answers.
2. Run the problems in order in the Runner.
3. Re-read the matching day for any problem that took over 20 minutes.

**Practice questions**

1. (Medium) Validate the book list items against a schema and check no item has a negative price.
2. (Medium) Check that an anonymous caller cannot read the order list and a customer cannot start a report.
3. (Medium) Check that the v2 price amount is never negative across all books.
4. (Hard) Check the webhook of a new order carries an order id that exists.
5. (Medium) Check that the error format is identical for 401, 403 and 404 responses.

**Answers**

```http
# Checkpoint: list schema and prices
GET {{baseUrl}}/books?limit=50
```

```js
// Tests
pm.test("Every item matches the book shape", function () {
  pm.response.to.have.jsonSchema({
    type: "object",
    required: ["items"],
    properties: { items: { type: "array", items: { type: "object", required: ["id", "title", "price"], properties: { price: { type: "number", minimum: 0 } } } } },
  });
});
```

```http
# Checkpoint: anonymous order list
GET {{baseUrl}}/orders
```

```js
// Tests
pm.test("Anonymous callers cannot list orders", function () { pm.response.to.have.status(401); });
```

```http
# Checkpoint: customer starts a report
POST {{baseUrl}}/reports
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("A customer cannot start a report", function () { pm.response.to.have.status(403); });
```

```http
# Checkpoint: v2 prices
GET {{baseUrl}}/v2/books/5
```

```js
// Tests
pm.test("The v2 price amount is positive", function () { pm.expect(pm.response.json().price.amount).to.be.above(0); });
```

```http
# Checkpoint: subscribe to webhooks
POST {{baseUrl}}/webhooks
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "url": "{{baseUrl}}/sink", "secret": "checkpoint" }
```

```js
// Tests
pm.test("Subscribed", function () { pm.response.to.have.status(201); });
```

```http
# Checkpoint: place an order
POST {{baseUrl}}/orders
Authorization: Bearer {{bobToken}}
Content-Type: application/json

{ "items": [ { "bookId": 11, "quantity": 1 } ] }
```

```js
// Tests
pm.collectionVariables.set("cpOrderId", pm.response.json().id);
pm.test("Order created", function () { pm.response.to.have.status(201); });
```

```http
# Checkpoint: the webhook points to a real order
GET {{baseUrl}}/sink
```

```js
// Pre-request
setTimeout(function () {}, 500);
```

```js
// Tests
const delivery = pm.response.json()[0];
pm.test("The delivered order id is the one just created", function () {
  pm.expect(JSON.parse(delivery.body).data.id).to.eql(Number(pm.collectionVariables.get("cpOrderId")));
});
```

```http
# Checkpoint: error format for 401
GET {{baseUrl}}/me
```

```js
// Tests
pm.test("401 uses the standard error fields", function () {
  const e = pm.response.json();
  pm.expect(e).to.include({ title: "Unauthorized", status: 401 });
  pm.expect(e).to.have.property("detail");
});
```

```http
# Checkpoint: error format for 403
POST {{baseUrl}}/books
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "title": "No", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("403 uses the standard error fields", function () {
  const e = pm.response.json();
  pm.expect(e).to.include({ title: "Forbidden", status: 403 });
  pm.expect(e).to.have.property("detail");
});
```

```http
# Checkpoint: error format for 404
GET {{baseUrl}}/books/777
```

```js
// Tests
pm.test("404 uses the standard error fields", function () {
  const e = pm.response.json();
  pm.expect(e).to.include({ title: "Not Found", status: 404 });
  pm.expect(e).to.have.property("detail");
});
```

---

## Module 5: Automation, reporting, protocols, security and performance

### Day 31: The Collection Runner and Newman

**Concept description**

Sending requests one by one is for exploring; **running** them together is how you test. The **Collection Runner** (select a collection or folder, then **Run**) sends the requests in order and shows every test result. Its settings: **iterations** (how many times to repeat the whole run), **delay** (a pause between requests, useful for rate-limited APIs), a **data file** (one iteration per row, Day 17), which requests to include, and whether variable changes made by scripts are kept afterwards (**persist** option). Postman has changed the limits of free plans over time (for example, how many runs you may start per month), so check the current plan; **Newman** has no such limit. **Newman** is Postman's command-line runner: the same collection and environment, run from a terminal or a build server, with the result as an **exit code** (0 when every test passed, non-zero when something failed), which is what automation needs. Install it with Node.js: `npm install -g newman`. Export your collection and environment as JSON files (the three-dot menu → Export) and run `newman run collection.json -e environment.json`. Useful options: `-d data.csv` (data file), `--folder "Name"` (only one folder), `--iteration-count 3`, `--delay-request 200` (milliseconds between requests), `--bail` (stop at the first failure), `--export-environment out.json` (save variables set by scripts), `-r cli,junit` (reports, Day 32), and `--env-var "baseUrl=http://localhost:4300"` (override one variable). Flow control with `pm.execution.setNextRequest("Name")` jumps to a named request, and `pm.execution.setNextRequest(null)` ends the run; both work only in the Runner and in Newman.

**How we will learn it**

1. Run a folder in the Collection Runner and read the results.
2. Control the order of a run: skip a request and stop early.
3. Learn the Newman command and its options.
4. Read exit codes.
5. Plan a run with data, delay and a failure policy.

**Practice questions**

1. (Easy) Describe how to run the 00 Setup folder in the Collection Runner and what to look at in the result.
2. (Hard) Build three requests where the first jumps over the second to the third, and prove the second was skipped.
3. (Medium) Build a sign-in request that ends the run if the login fails.
4. (Easy) Write the Newman commands for: a normal run, a run with a data file, one folder only, and a run that stops at the first failure.
5. (Easy) Say what Newman's exit code is for a run in which one test failed.

**Answers**

Question 1. Right-click (or use the three-dot menu on) the **00 Setup** folder → **Run folder**. Keep 1 iteration and no delay, click **Run**. Read the result: each request is listed with its status code and time, and every test shows a green tick or a red cross. Click a red cross to see the message, and open the Console for logs. The summary shows how many tests passed and failed.

```http
# Runner demo: A (jumps to C)
GET {{baseUrl}}/health
```

```js
// Tests
// Only run this with the Collection Runner: setNextRequest does nothing for a single Send
pm.collectionVariables.set("visited", "A");
pm.execution.setNextRequest("Runner demo: C (the finish)");
pm.test("A ran", function () { pm.response.to.have.status(200); });
```

```http
# Runner demo: B (should be skipped)
GET {{baseUrl}}/health
```

```js
// Tests
pm.collectionVariables.set("visited", pm.collectionVariables.get("visited") + "B");
```

```http
# Runner demo: C (the finish)
GET {{baseUrl}}/health
```

```js
// Tests
pm.test("B was skipped: only A ran before C", function () { pm.expect(pm.collectionVariables.get("visited")).to.eql("A"); });
pm.collectionVariables.unset("visited");
```

```http
# Runner demo: sign in or stop
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "{{alicePassword}}" }
```

```js
// Tests
// If signing in fails, the rest of the run would only produce noise, so end it here
if (pm.response.code !== 200) { pm.execution.setNextRequest(null); }
pm.test("Sign-in worked, so the run continues", function () { pm.response.to.have.status(200); });
```

```bash
# 4  Newman commands (run these in a terminal in the folder that holds your exported files)
newman run Bookshop_API_Course.postman_collection.json -e Bookshop_API_Local.postman_environment.json
newman run Bookshop_API_Course.postman_collection.json -e Bookshop_API_Local.postman_environment.json -d data/books-validation.csv
newman run Bookshop_API_Course.postman_collection.json -e Bookshop_API_Local.postman_environment.json --folder "Day 12: CRUD testing of one resource"
newman run Bookshop_API_Course.postman_collection.json -e Bookshop_API_Local.postman_environment.json --bail
```

Question 5. Newman exits with a **non-zero** code (1) when any test fails and 0 when all pass. Build servers use this to mark the build as failed or passed. Remember that the BUG tests of this guide are *supposed* to fail, so a full run of this guide's collection exits non-zero; in a real project, known-defect checks are kept in their own folder so that the regression run stays green until the defect is fixed.

---

### Day 32: Reporting, evidence and bug reports

**Concept description**

A test that fails is only useful if somebody can understand and reproduce it. Two skills. **Reports**: Newman produces results in several formats through **reporters**: `cli` (the screen summary), `json` (all details), `junit` (XML that build servers such as Jenkins display), and community reporters such as **htmlextra** (a readable HTML page: install with `npm install -g newman-reporter-htmlextra`, use `-r htmlextra`). Choose one or more with `-r cli,junit` and set the file with `--reporter-junit-export results.xml`. Postman also offers **monitors** (scheduled runs in the cloud) and run histories; remember that a cloud monitor cannot reach a service that only exists on your own computer. **Evidence**: a good API bug report lets a developer reproduce the problem in a minute. Include: a **title** that states the problem, the **environment** (server, version, date), **steps** (the exact request: method, URL, headers, body, and who was signed in), the **expected result** (with the requirement or specification), the **actual result** (status code and body), and **evidence** (the response, the `X-Request-ID` so developers can find the server log, and a **cURL** command). Postman can show any request as cURL (the **Code** snippet option, or the Share menu) and import a cURL command. Never put real passwords or live tokens in a bug report; use placeholders.

**How we will learn it**

1. Make a request print a summary for a bug report to the Console.
2. Check the evidence fields are present in responses.
3. Write bug reports for three of the defects you have met.
4. Learn the reporter options.

**Practice questions**

1. (Medium) Write a test script that logs a ready-to-paste evidence summary of a response.
2. (Easy) Check the response contains the request id used as evidence.
3. (Medium) Write the bug report for "limit=0 returns the whole list".
4. (Medium) Write the bug report for "a customer can read another customer's order", including a cURL command.
5. (Easy) Write the Newman command that produces a CLI summary, a JUnit file and an HTML report.

**Answers**

```http
# Evidence: a response worth reporting
GET {{baseUrl}}/books?limit=0
```

```js
// Tests
const summary = [
  "Request: " + pm.info.requestName,
  "Status: " + pm.response.code + " " + pm.response.status,
  "Request ID: " + pm.response.headers.get("X-Request-ID"),
  "Time: " + pm.response.responseTime + " ms",
  "Items returned: " + pm.response.json().items.length + " of total " + pm.response.json().total,
].join("\n");
console.log(summary);
pm.test("The response carries a request id to give developers", function () {
  pm.expect(pm.response.headers.get("X-Request-ID")).to.be.a("string").and.not.empty;
});
```

Question 3, the report:

- **Title**: GET /books?limit=0 returns the whole list instead of a validation error.
- **Environment**: Bookshop API v1.0.0, local server, practice session.
- **Steps**: send `GET /books?limit=0` (no authentication needed).
- **Expected**: 422 with an error naming `limit`, like `limit=-1`, `limit=51` and `limit=abc`; the specification says the page size is a whole number from 1 to 50.
- **Actual**: 200 with all 12 books and `"limit": 0` in the body.
- **Evidence**: response body and `X-Request-ID` from the request above. Impact: a client that computes page size can pull the entire dataset in one call.

Question 4, the report with cURL (the token is a placeholder):

- **Title**: Any signed-in customer can read another customer's order (broken object-level authorization).
- **Steps**: (1) sign in as bob and create an order; (2) sign in as alice; (3) request bob's order with alice's token.
- **Expected**: 403 or 404, no order details; cancelling the same order is already refused with 403.
- **Actual**: 200 with bob's full order, including prices and his user id.

```bash
curl -s -H "Authorization: Bearer <ALICE_TOKEN>" http://localhost:4300/orders/<BOBS_ORDER_ID>
```

```bash
# 5
newman run collection.json -e environment.json -r cli,junit,htmlextra --reporter-junit-export results.xml --reporter-htmlextra-export report.html
```

---

### Day 33: Continuous integration with Newman

**Concept description**

**Continuous integration** (CI) means a server runs your tests automatically on every change, so a regression is caught within minutes instead of at release time. A Postman collection joins CI through **Newman**: the pipeline installs Node.js and Newman, starts or reaches the application under test, runs the collection with an environment, publishes the reports, and **fails the build** if Newman's exit code is non-zero. Design points for CI. **Tiers**: a small **smoke** collection (fast, run on every change) and a larger **regression** collection (run on merge or nightly). **Environments**: the same collection runs against dev, staging or a temporary environment by changing only the environment file or `--env-var` values. **Secrets**: passwords and tokens come from the CI system's secret store as environment variables, never from files in the repository. **Known defects**: failing tests for open bugs go in a separate folder or collection so the main run is trustworthy. **Repeatability**: start every run with a reset or fresh data. **Artifacts**: keep the JUnit XML and HTML report of every run. Postman also provides an official **Postman CLI** that runs collections stored in your Postman account and can send results back; its commands and plan requirements change, so read Postman's current documentation when you choose between it and Newman. Scheduled runs of a collection from the cloud (**monitors**) suit public or staging APIs, not private servers.

**How we will learn it**

1. Write a pipeline that starts the practice API, waits for it, and runs Newman.
2. Pass secrets safely.
3. Run a smoke tier and a regression tier.
4. Decide how a pipeline should treat known defects.

**Practice questions**

1. (Medium) Write a GitHub Actions workflow that starts the practice API in the background, runs the collection with Newman and uploads the reports.
2. (Medium) Show how to override a variable and pass a secret to Newman.
3. (Easy) Show the commands for a smoke run and a regression run.
4. (Medium) Explain how to keep known-defect tests from breaking the main pipeline.
5. (Easy) List five things to store as build artifacts.

**Answers**

```yaml
# 1  .github/workflows/api-tests.yml  (check the current versions of the actions)
name: API tests
on:
  pull_request:
  schedule:
    - cron: "0 5 * * *"
jobs:
  newman:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install -g newman newman-reporter-htmlextra
      - name: Start the practice API
        run: |
          node bookshop-server.js &
          for i in $(seq 1 20); do curl -sf http://localhost:4300/health && break; sleep 1; done
      - name: Run the regression collection
        run: >
          newman run Bookshop_API_Course.postman_collection.json
          -e Bookshop_API_Local.postman_environment.json
          --env-var "adminPassword=${{ secrets.ADMIN_PASSWORD }}"
          -r cli,junit,htmlextra
          --reporter-junit-export results/junit.xml
          --reporter-htmlextra-export results/report.html
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: api-test-reports
          path: results
```

```bash
# 2  override a variable, keep secrets out of files
newman run collection.json -e environment.json --env-var "baseUrl=https://staging.example.com" --env-var "adminPassword=$ADMIN_PASSWORD"

# 3  tiers: separate collections (or folders) for smoke and regression
newman run smoke.postman_collection.json -e environment.json --bail
newman run regression.postman_collection.json -e environment.json -r cli,junit
```

Question 4. Put the tests for open defects (the ones named BUG) in a **separate folder or collection** called "Known defects", run it in its own, non-blocking pipeline step (`|| true` or a job that is allowed to fail), and report its results separately. When a defect is fixed, the test turns green and moves into the regression collection. This keeps the main pipeline red only for **new** problems.

Question 5. Artifacts worth keeping: the JUnit XML, the HTML report, the JSON report, the exact collection and environment files used (or their version), and the server version or build number under test.

---

### Day 34: GraphQL and other protocols

**Concept description**

**REST** exposes many addresses, each with a fixed response. **GraphQL** exposes (usually) **one address**, and the client sends a **query** that names exactly the fields it wants, so one request can fetch exactly the data a screen needs. All GraphQL calls are **POST** with a JSON body containing `query` (the text), optional `variables` (values the query refers to as `$name`) and sometimes `operationName`. A query reads (`{ books(limit: 2) { id title } }`); a **mutation** changes data (`mutation { createBook(...) { id } }`). The key testing difference is **errors**: GraphQL usually answers **HTTP 200** even when something went wrong, and puts problems in an `errors` list in the body (with a `message` and often `extensions.code`), possibly alongside **partial data**. So tests must look inside the body, not only at the status. A syntax error or an invalid field normally gives 400 with errors and no data. A missing item gives `null`, not an error. Postman supports GraphQL in the **Body** tab (choose GraphQL; it sends the same JSON) and as its own request type that can load the **schema** and offer completion. Other protocols you may meet: **SOAP** (XML messages posted to one address with a `SOAPAction` header; Postman sends it as a raw XML POST), **WebSocket** (a long-lived two-way connection; Postman has a WebSocket request type where you connect, send messages and watch the replies) and **gRPC** (fast binary calls defined by a `.proto` file; Postman has a gRPC request type that can use the file or server reflection). The test ideas carry over: valid, invalid, unauthorised, boundaries, and error handling.

**How we will learn it**

1. Run a query and a query with variables.
2. Trigger a syntax error and a validation error.
3. See that a missing item is `null` without an error.
4. Test errors that come with HTTP 200: authentication and permission.
5. Run a mutation and verify it through the REST API.

**Practice questions**

1. (Easy) Query two books and check the answer.
2. (Medium) Use variables to fetch one book.
3. (Medium) Send a query with a syntax error and one with an unknown field.
4. (Easy) Query a book that does not exist.
5. (Medium) Ask for "me" without and with a token.
6. (Hard) Create a book through a mutation as a customer and as an admin, and check the new book through the REST API.
7. (Easy) Use aliases to ask for two lists in one query.

**Answers**

```http
# GraphQL: two books
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ books(limit: 2) { id title } }" }
```

```js
// Tests
pm.test("HTTP 200, two books, no errors", function () {
  pm.response.to.have.status(200);
  const body = pm.response.json();
  pm.expect(body).to.not.have.property("errors");
  pm.expect(body.data.books).to.have.lengthOf(2);
  pm.expect(body.data.books[0]).to.have.all.keys("id", "title");
});
```

```http
# GraphQL: variables
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "query ($id: Int!) { book(id: $id) { title price } }", "variables": { "id": 3 } }
```

```js
// Tests
pm.test("The variable picked book 3", function () { pm.expect(pm.response.json().data.book).to.eql({ title: "Pocket Guide", price: 1.1 }); });
```

```http
# GraphQL: syntax error
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ books( " }
```

```js
// Tests
pm.test("A syntax error gives 400 and no data", function () {
  pm.response.to.have.status(400);
  const body = pm.response.json();
  pm.expect(body.errors[0].extensions.code).to.eql("GRAPHQL_PARSE_FAILED");
  pm.expect(body).to.not.have.property("data");
});
```

```http
# GraphQL: unknown field
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ book(id: 1) { title colour } }" }
```

```js
// Tests
pm.test("An unknown field is a validation error", function () {
  pm.response.to.have.status(400);
  pm.expect(pm.response.json().errors[0].message).to.include('Cannot query field "colour"');
});
```

```http
# GraphQL: book that does not exist
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ book(id: 9999) { title } }" }
```

```js
// Tests
pm.test("A missing book is null, not an error", function () {
  pm.response.to.have.status(200);
  const body = pm.response.json();
  pm.expect(body.data.book).to.be.null;
  pm.expect(body).to.not.have.property("errors");
});
```

```http
# GraphQL: me without a token
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ me { email } }" }
```

```js
// Tests
pm.test("HTTP 200, but the errors list says unauthenticated", function () {
  pm.response.to.have.status(200);
  const body = pm.response.json();
  pm.expect(body.data.me).to.be.null;
  pm.expect(body.errors[0].extensions.code).to.eql("UNAUTHENTICATED");
});
```

```http
# GraphQL: me with a token
POST {{baseUrl}}/graphql
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "query": "{ me { email role } }" }
```

```js
// Tests
pm.test("The token identifies alice", function () { pm.expect(pm.response.json().data.me).to.eql({ email: "alice@example.com", role: "customer" }); });
```

```http
# GraphQL: mutation as a customer
POST {{baseUrl}}/graphql
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "query": "mutation { createBook(title: \"Graph Book\", author: \"G. Ql\", price: 15, genre: \"tech\") { id title } }" }
```

```js
// Tests
pm.test("A customer is forbidden, with HTTP 200 and an errors list", function () {
  pm.response.to.have.status(200);
  const body = pm.response.json();
  pm.expect(body.data.createBook).to.be.null;
  pm.expect(body.errors[0].extensions.code).to.eql("FORBIDDEN");
});
```

```http
# GraphQL: mutation as admin
POST {{baseUrl}}/graphql
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "query": "mutation { createBook(title: \"Graph Book\", author: \"G. Ql\", price: 15, genre: \"tech\") { id title } }" }
```

```js
// Tests
const created = pm.response.json().data.createBook;
pm.test("The admin created the book", function () { pm.expect(created.title).to.eql("Graph Book"); });
pm.collectionVariables.set("graphBookId", created.id);
```

```http
# GraphQL: check the new book through REST
GET {{baseUrl}}/books/{{graphBookId}}
```

```js
// Tests
pm.test("REST sees the book created through GraphQL", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json()).to.include({ title: "Graph Book", author: "G. Ql", price: 15 });
});
```

```http
# GraphQL: aliases
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ fiction: books(genre: \"fiction\", limit: 1) { title } science: books(genre: \"science\", limit: 1) { title } }" }
```

```js
// Tests
pm.test("Each alias holds its own list", function () {
  const data = pm.response.json().data;
  pm.expect(data.fiction).to.have.lengthOf(1);
  pm.expect(data.science).to.have.lengthOf(1);
  pm.expect(data.fiction[0].title).to.not.eql(data.science[0].title);
});
```

Notes. The two checks to remember: **always look for `errors` in the body**, and **an HTTP 200 does not mean success** in GraphQL. For the other protocols in Postman: create a new request of type SOAP (as a raw XML POST with a `Content-Type: text/xml` header and a `SOAPAction` header), WebSocket (enter the `ws://` address, **Connect**, type a message, **Send**, and watch the messages list), or gRPC (import the `.proto` file or use server reflection, pick the method, enter the message as JSON). They are not part of the practice API.

---

### Day 35: Security basics for functional testers

**Concept description**

You do not need to be a security specialist to find serious problems; many are functional defects with a security impact. The **OWASP API Security Top 10** is the best-known checklist; a tester can probe most items with ordinary requests: broken **object-level** authorization (reading someone else's data, Day 25), broken **authentication** (weak or forgeable tokens, no protection against guessing passwords), broken **object-property-level** authorization (a response that reveals fields users should not see, or a request that lets users set fields they should not, called **mass assignment**), **unrestricted resource consumption** (no rate limit, no limit on sizes), broken **function-level** authorization (a customer calling an admin function), **security misconfiguration** (stack traces in errors, missing security headers, over-open CORS) and more. Techniques you can use today: **tamper** a token (change the payload and keep the old signature, or declare no signature at all, `alg: none`) and expect 401; **add extra fields** to a request (`"role": "admin"`) and expect them to be ignored; **read responses** for data that should not be there; **repeat failed logins** many times and expect a block (429 or lock); **send strange text** (script tags, quotes, SQL-like fragments) in fields and check it is stored and returned as harmless text with the right content type; and **read error bodies** for internal detail. **Only test systems you own or have written permission to test**; attacking others' systems is illegal and unethical, even "just to see".

**How we will learn it**

1. Try to register yourself as an administrator.
2. Try to use a forged token that claims no signature.
3. Try a token whose payload was tampered with.
4. Repeat failed logins and look for a block.
5. Send strange text in a field and check how it is handled.
6. Check what responses reveal.

**Practice questions**

1. (Medium) Register with an extra field `role: admin` and check the account is a customer, then use it to create a book.
2. (Hard) Build a token with no signature that claims to be an admin and use it.
3. (Medium) Take alice's token, change the role in its payload but keep the signature, and use it.
4. (Hard) Make ten failed logins in a row and check the eleventh is blocked.
5. (Medium) Store a title containing a script tag and a SQL-like fragment and check they come back as plain text.
6. (Easy) Check the profile and an error response do not reveal passwords or internals.

**Answers**

```http
# Security: register with a role field
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "{{sneakyEmail}}", "password": "secret1", "name": "Sneaky", "role": "admin" }
```

```js
// Pre-request
pm.collectionVariables.set("sneakyEmail", pm.variables.replaceIn("{{$randomEmail}}"));
```

```js
// Tests
pm.test("BUG: a client-supplied role must be ignored (the account should be a customer)", function () {
  pm.expect(pm.response.json().role).to.eql("customer");
});
```

```http
# Security: sign in as the sneaky account
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{sneakyEmail}}", "password": "secret1" }
```

```js
// Tests
pm.environment.set("sneakyToken", pm.response.json().accessToken);
pm.test("The sneaky account can sign in", function () { pm.response.to.have.status(200); });
```

```http
# Security: the sneaky account creates a book
POST {{baseUrl}}/books
Authorization: Bearer {{sneakyToken}}
Content-Type: application/json

{ "title": "Created by a self-made admin", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("BUG: an account that registered itself must not be able to use admin functions", function () {
  pm.response.to.have.status(403);
});
```

```http
# Security: a token with no signature
POST {{baseUrl}}/books
Authorization: Bearer {{forgedToken}}
Content-Type: application/json

{ "title": "Forged", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Pre-request
// builds "header.payload." with an empty signature: header says alg "none", payload claims admin
function encode(object) { return btoa(JSON.stringify(object)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_"); }
pm.variables.set("forgedToken", encode({ alg: "none", typ: "JWT" }) + "." + encode({ sub: 3, role: "admin", exp: Math.floor(Date.now() / 1000) + 600 }) + ".");
```

```js
// Tests
pm.test("BUG: a token without a valid signature must be rejected with 401", function () {
  pm.response.to.have.status(401);
});
```

```http
# Security: tampered payload, old signature
POST {{baseUrl}}/books
Authorization: Bearer {{tamperedToken}}
Content-Type: application/json

{ "title": "Tampered", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Pre-request
// keep alice's header and signature, but swap in a payload that says role admin
function decode(part) { const p = part.replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(atob(p + "=".repeat((4 - (p.length % 4)) % 4))); }
function encode(object) { return btoa(JSON.stringify(object)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_"); }
const parts = pm.environment.get("aliceToken").split(".");
const claims = decode(parts[1]);
claims.role = "admin";
pm.variables.set("tamperedToken", parts[0] + "." + encode(claims) + "." + parts[2]);
```

```js
// Tests
pm.test("A token whose payload was changed is rejected", function () {
  pm.response.to.have.status(401);
  pm.expect(pm.response.json().detail).to.eql("The access token is invalid.");
});
```

```http
# Security: a wrong password, after many wrong passwords
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "guess-eleven" }
```

```js
// Pre-request
// ten quick wrong guesses first
for (let i = 1; i <= 10; i++) {
  pm.sendRequest({ url: pm.environment.get("baseUrl") + "/auth/login", method: "POST", header: { "Content-Type": "application/json" },
    body: { mode: "raw", raw: JSON.stringify({ email: pm.environment.get("aliceEmail"), password: "guess-" + i }) } }, function () {});
}
```

```js
// Tests
pm.test("BUG: after ten failed logins the API should slow down or block (expected 429)", function () {
  pm.response.to.have.status(429);
});
```

```http
# Security: a script tag and a SQL-like fragment as data
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "<script>alert(1)</script> '; DROP TABLE books; --", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Tests
pm.test("The strange text is accepted as plain data, returned unchanged, as JSON", function () {
  pm.response.to.have.status(201);
  pm.expect(pm.response.json().title).to.eql("<script>alert(1)</script> '; DROP TABLE books; --");
  pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
  pm.expect(pm.response.headers.get("X-Content-Type-Options")).to.eql("nosniff");
});
```

```http
# Security: the data store is still fine
GET {{baseUrl}}/books?limit=50
```

```js
// Tests
pm.test("The 12 original books are all still there (nothing was dropped)", function () {
  const ids = pm.response.json().items.map(function (b) { return b.id; });
  pm.expect(ids).to.include.members([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});
```

```http
# Security: the profile hides secrets
GET {{baseUrl}}/me
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("The profile shows no password or hash", function () {
  const text = pm.response.text().toLowerCase();
  pm.expect(text).to.not.include("password");
  pm.expect(text).to.not.include("hash");
  pm.expect(Object.keys(pm.response.json()).sort()).to.eql(["email", "id", "name", "role"]);
});
```

```http
# Security: an error that shows internals
GET {{baseUrl}}/books?sort=rating
```

```js
// Tests
pm.test("BUG: error responses must not reveal stack traces or file paths", function () {
  const text = pm.response.text();
  pm.expect(text).to.not.include("node:internal");
  pm.expect(text).to.not.include(".js:");
});
```

Notes. Three of these tests describe real defects found by thinking like an attacker, not by following the specification: the role field accepted at registration, the forged token that skips the signature check, and the missing limit on failed logins. Report them with the exact request, and keep the BUG tests in your known-defects folder. The "script tag" test shows how to check *handling* of dangerous text safely: an API that returns it as JSON data with the right content type has done its part; the screen that displays it must also escape it, which you check in the UI test. Real security testing of injection flaws needs proper authorization and specialist tools.

---

### Day 36: Performance and concurrency basics

**Concept description**

Functional testers are often the first to notice that something is slow, and a few simple checks catch most problems. **Response time**: assert an upper limit on important requests (for example, a list under 500 ms) using `pm.response.responseTime`; keep limits generous so tests do not fail randomly on a busy machine. **A single sample is noisy**, so measure **many** and look at the **average** and the **95th percentile (p95)**, the time that 95 out of 100 requests beat; averages hide the slow tail, while the percentile shows what unlucky users feel. In Postman you can collect samples by running a request for many **iterations** (a data file with one row per sample) and computing the figures in the **last** iteration (`pm.info.iteration === pm.info.iterationCount - 1`). This is a light check only; Postman's **performance testing** feature and dedicated tools (JMeter, k6, Gatling) generate real load from many simulated users, which is a specialist task you should know exists and when to request. **Concurrency** is the other thing functional tests miss: when two people act at the same moment, software that is correct for one at a time can fail, for example selling the same last copy twice (a **race condition**). You can reproduce simple races from a script: `pm.sendRequest` called several times in a row sends the requests at (nearly) the same moment. Check the **result**: how many succeeded, and what the stock is afterwards (it must never be negative).

**How we will learn it**

1. Put a time limit on one request.
2. Collect twenty samples and compute average and p95.
3. Reproduce a race: five customers ordering the last copy at once.
4. Read the result and decide what is correct.

**Practice questions**

1. (Easy) Assert that the full book list comes back in under half a second.
2. (Hard) Run a request twenty times with a data file and test the p95 time in the last iteration.
3. (Hard) Create a book with a stock of one, send five orders for it at the same moment, and check how many succeed.
4. (Medium) Check the stock never becomes negative.
5. (Easy) Say when to ask for a dedicated load test.

**Answers**

```http
# Performance: one time limit
GET {{baseUrl}}/books?limit=50
```

```js
// Tests
pm.test("The full list comes back in under 500 ms", function () { pm.expect(pm.response.responseTime).to.be.below(500); });
```

Save as `samples.csv`:

```csv
sample
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
```

```http
# Performance: twenty samples
# iterations: samples.csv
GET {{baseUrl}}/books?limit=50
```

```js
// Tests
const times = JSON.parse(pm.collectionVariables.get("times") || "[]");
times.push(pm.response.responseTime);
pm.collectionVariables.set("times", JSON.stringify(times));
if (pm.info.iteration === pm.info.iterationCount - 1) {
  const sorted = times.slice().sort(function (a, b) { return a - b; });
  const average = sorted.reduce(function (sum, t) { return sum + t; }, 0) / sorted.length;
  const p95 = sorted[Math.ceil(0.95 * sorted.length) - 1];
  console.log("samples: " + sorted.length + ", average: " + average.toFixed(1) + " ms, p95: " + p95 + " ms");
  pm.test("20 samples were collected", function () { pm.expect(sorted).to.have.lengthOf(20); });
  pm.test("The 95th percentile is under 1000 ms", function () { pm.expect(p95).to.be.below(1000); });
  pm.collectionVariables.unset("times");
}
```

```http
# Concurrency: create a book with a single copy
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "The Last Copy", "author": "A", "price": 20, "genre": "fiction", "stock": 1 }
```

```js
// Tests
pm.test("Created with stock 1", function () { pm.expect(pm.response.json().stock).to.eql(1); });
pm.collectionVariables.set("raceBookId", pm.response.json().id);
```

```http
# Concurrency: five customers order the last copy at the same moment
GET {{baseUrl}}/books/{{raceBookId}}
```

```js
// Pre-request
// five orders sent at the same moment; their status codes are collected
pm.collectionVariables.set("raceStatuses", "[]");
for (let i = 0; i < 5; i++) {
  pm.sendRequest({
    url: pm.environment.get("baseUrl") + "/orders", method: "POST",
    header: { "Content-Type": "application/json", Authorization: "Bearer " + pm.environment.get("aliceToken") },
    body: { mode: "raw", raw: JSON.stringify({ items: [{ bookId: Number(pm.collectionVariables.get("raceBookId")), quantity: 1 }] }) },
  }, function (error, response) {
    const list = JSON.parse(pm.collectionVariables.get("raceStatuses"));
    list.push(error ? "error" : response.code);
    pm.collectionVariables.set("raceStatuses", JSON.stringify(list));
  });
}
```

```js
// Tests
const statuses = JSON.parse(pm.collectionVariables.get("raceStatuses"));
const accepted = statuses.filter(function (code) { return code === 201; }).length;
console.log("order results: " + statuses.join(", ") + "; stock now " + pm.response.json().stock);
pm.test("Five answers were received", function () { pm.expect(statuses).to.have.lengthOf(5); });
pm.test("BUG: exactly one of the five orders should succeed (only one copy exists)", function () {
  pm.expect(accepted).to.eql(1);
});
pm.test("BUG: stock must never be negative", function () {
  pm.expect(pm.response.json().stock).to.be.at.least(0);
});
```

Notes. In this run several orders succeed for a single copy and the stock goes negative: the API checks the stock, then updates it a moment later, and the orders slip in between (the practice API pauses 20 ms to make the race easy to see). Real races are harder to catch, so repeat the run several times and keep it as a regression check once fixed. When to ask for a dedicated load test: before a launch or campaign, when response times grow with data, when a service-level agreement names a target, or when the single-sample p95 is already near the limit.

---

### Day 37: Checkpoint 5, Automation, protocols, security and performance

**Concept description**

No new concepts. You combine Days 31 to 36: running and reporting, GraphQL, security checks, and light performance and concurrency checks. Spend about 20 minutes per problem. Write a short bug report for each failing BUG test you meet.

**How we will learn it**

1. Solve each problem without looking at the answers.
2. Run the set in the Runner and note which tests are marked BUG.
3. Re-read the matching day for any problem that took over 20 minutes.

**Practice questions**

1. (Medium) Query the books of a genre through GraphQL and check the answer matches REST.
2. (Medium) Check that a request with an unsupported id type fails safely with no internal details.
3. (Medium) Check a customer cannot create a webhook and the answer does not mention internal names.
4. (Medium) Check the profile call is fast and the same for ten repeated calls.
5. (Easy) Write the Newman command for the whole collection with an HTML report.

**Answers**

```http
# Checkpoint: GraphQL genre
POST {{baseUrl}}/graphql
Content-Type: application/json

{ "query": "{ books(genre: \"history\") { id title } }" }
```

```js
// Tests
pm.collectionVariables.set("historyTitles", JSON.stringify(pm.response.json().data.books.map(function (b) { return b.title; })));
pm.test("GraphQL returns the two history books", function () { pm.expect(pm.response.json().data.books).to.have.lengthOf(2); });
```

```http
# Checkpoint: REST genre
GET {{baseUrl}}/books?genre=history
```

```js
// Tests
pm.test("REST and GraphQL agree on the history titles", function () {
  const rest = pm.response.json().items.map(function (b) { return b.title; });
  pm.expect(rest).to.have.members(JSON.parse(pm.collectionVariables.get("historyTitles")));
});
```

```http
# Checkpoint: bad id fails safely
GET {{baseUrl}}/books/1%27%20OR%20%271%27=%271
```

```js
// Tests
pm.test("A strange id is a 400 with a clear message and no internals", function () {
  pm.response.to.have.status(400);
  pm.expect(pm.response.text()).to.not.include("node:internal");
});
```

```http
# Checkpoint: customer cannot subscribe to webhooks
POST {{baseUrl}}/webhooks
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "url": "{{baseUrl}}/sink", "secret": "x" }
```

```js
// Tests
pm.test("403 with a plain message", function () {
  pm.response.to.have.status(403);
  pm.expect(pm.response.json().detail).to.eql("This action requires the admin role.");
});
```

```http
# Checkpoint: repeated profile calls
GET {{baseUrl}}/me
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("The profile call is fast", function () { pm.expect(pm.response.responseTime).to.be.below(500); });
pm.test("The profile is the same on every call", function () { pm.expect(pm.response.json()).to.eql({ id: 1, email: "alice@example.com", name: "Alice", role: "customer" }); });
```

```bash
# 5
newman run Bookshop_API_Course.postman_collection.json -e Bookshop_API_Local.postman_environment.json -r cli,htmlextra --reporter-htmlextra-export report.html
```

---

## Module 6: Strategy, capstones and interview preparation

### Day 38: API test strategy and planning

**Concept description**

Tools are the easy part; deciding **what to test, how much and when** is the skill that makes a tester valuable. The **test pyramid** idea: many fast low-level tests (developers' unit tests), a good number of **API tests**, and few slow screen tests; API tests sit in the middle and give the best mix of speed, stability and coverage of business rules. Use the API for rules, data, permissions and error handling; use the screen for appearance and complete user journeys. Choose what to automate by **risk and value**: how often a feature is used, how costly a failure is, how often it changes, and how many times the test will run. Organise your suites in **levels**: **smoke** (a handful of requests that prove the service is alive and the main path works, minutes, on every deployment), **sanity** (a quick check of one area after a fix), **regression** (everything important, on merge or nightly), and **exploratory** sessions (unscripted investigation with a goal, called a **charter**). Define **entry criteria** (when testing may start: the environment is up, the specification and test data exist) and **exit criteria** (when you may stop: all high-risk cases run, no open critical defects, pass rate agreed). Keep **traceability**: each test points to a requirement, so you can answer "is every requirement covered?". The OpenAPI document gives a ready-made **coverage measure**: every operation and every documented response status should have at least one test. Finally, treat the suite as a product: name things clearly, review each other's tests, remove tests that are obsolete or flaky, and report a few honest numbers (pass rate, defects found, run time).

**How we will learn it**

1. Place scenarios into smoke, regression and exploratory.
2. Measure coverage and documentation quality with the OpenAPI document.
3. Write an exploratory charter.
4. Define entry and exit criteria.
5. Agree naming rules for requests and tests.

**Practice questions**

1. (Easy) Put eight scenarios into smoke, regression or exploratory.
2. (Hard) List every documented operation with its response codes from the OpenAPI document, and check each write operation documents at least one error response.
3. (Medium) Write a charter for exploring the order endpoints.
4. (Medium) Write entry and exit criteria for a release of the bookshop API.
5. (Easy) Propose naming rules for folders, requests and tests.

**Answers**

Question 1, one possible split: **Smoke**: the health check answers; a book can be read; a user can sign in; an order can be placed. **Regression**: all validation rules; all error responses; permission matrix; order state rules; pagination invariants; contract checks. **Exploratory**: odd combinations of filters and sorting; what happens with unusual text in titles; how orders behave when two people act at once. Rule of thumb: smoke is small enough to run in under two minutes and covers the one path that must never break.

```http
# Coverage: operations and documented responses
GET {{baseUrl}}/openapi.json
```

```js
// Tests
const paths = pm.response.json().paths;
const operations = [];
Object.keys(paths).forEach(function (path) {
  Object.keys(paths[path]).forEach(function (method) {
    operations.push({ name: method.toUpperCase() + " " + path, statuses: Object.keys(paths[path][method].responses) });
  });
});
console.log(operations.map(function (o) { return o.name + " -> " + o.statuses.join(", "); }).join("\n"));
pm.test("The description lists 8 operations", function () { pm.expect(operations).to.have.lengthOf(8); });
pm.test("Every operation documents a success response", function () {
  operations.forEach(function (o) {
    pm.expect(o.statuses.some(function (s) { return s[0] === "2"; }), o.name).to.be.true;
  });
});
const writes = operations.filter(function (o) { return !o.name.startsWith("GET"); });
const withoutErrors = writes.filter(function (o) { return !o.statuses.some(function (s) { return s[0] === "4"; }); }).map(function (o) { return o.name; });
pm.test("BUG (documentation): every write operation documents at least one error response; missing for: " + withoutErrors.join(", "), function () {
  pm.expect(withoutErrors).to.eql([]);
});
```

Question 2's last test reports a **documentation defect**: `PUT /books/{id}`, `PATCH /books/{id}` and `DELETE /books/{id}` document no error response at all, although they can return 401, 403, 404 and 422; `POST /orders` documents only 409 and omits 401 and 422. A specification that hides error behaviour is itself something to test and report.

Question 3, a charter: **Explore** the order endpoints **with** two customers and an administrator **to discover** problems in ownership, state changes and stock handling. Time-box: 60 minutes. Notes to take: what you tried, what surprised you, questions for the team. Ideas to try: cancel someone else's order, ship a cancelled order, order the same book twice quickly, order a book with zero stock, send quantities at the edges, replay with the same idempotency key but a different body.

Question 4. **Entry criteria**: the test environment is deployed and reachable; the OpenAPI document of this version is available; seed data and the three test accounts exist; open blocker defects from the previous cycle are closed. **Exit criteria**: all smoke and regression tests ran; no open critical or high defects; 100 percent of documented operations and success statuses covered and at least 90 percent of documented error statuses covered; performance checks within agreed limits; known defects listed in the release notes.

Question 5. Folders by feature, numbered (`01 Books`, `02 Orders`). Requests named `Area - action - case` (`Books - create - price zero`). Tests named as requirements ("A price of zero is rejected with 422"). Tags in square brackets at the start of the name for suite membership (`[SMOKE] Health check`). Defect tests start with `BUG:` and the ticket number when one exists (`BUG-123: ...`).

---

### Day 39: Capstone A, a complete regression collection

**Concept description**

You now build the kind of collection a team would keep: organised into folders, driven by an environment, signed in automatically, with shared checks at folder level, data-driven cases, contract checks, a smoke tier and a clear naming scheme. The reference solution below is deliberately compact; build your own version first and make it **bigger and better**. Standards to hold yourself to: every request has a status check and a body check; every change is verified by a follow-up request; shared checks live at folder level; data that must be unique is generated; secrets stay in the environment; tests are named as requirements; and the whole collection runs from top to bottom in the Runner with **no manual steps** after the Setup folder. When it works, export the collection and environment and run it with Newman (Day 31).

**How we will learn it**

1. Write the list of requirements you will cover.
2. Build the folder structure.
3. Add shared folder-level checks.
4. Add smoke, CRUD, validation, order and security requests.
5. Run the folder in the Runner and then export it for Newman.

**Practice questions**

1. (Easy) Write a requirements list of twelve statements for the bookshop API.
2. (Medium) Design the folder structure.
3. (Medium) Write folder-level checks that every response has a request id and the security header, and every response is under a second.
4. (Hard) Build a smoke folder of at least eight requests that covers sign-in, reading, creating, ordering and cleaning up.
5. (Easy) Write the definition of done for the capstone.

**Answers**

Question 1, the requirements: **R1** the service reports its health. **R2** anyone can read the book list and a single book. **R3** list endpoints filter, sort and page correctly. **R4** users sign in with email and password. **R5** only admins can create, change or delete books. **R6** book data is validated (title, author, price, genre, ISBN, stock). **R7** customers can place orders for books in stock. **R8** an order's total is correct and stock changes accordingly. **R9** customers see only their own orders. **R10** orders follow the states created, shipped, cancelled. **R11** errors use one standard format. **R12** every response carries a request id and a security header.

Question 2, the structure:

```text
Bookshop regression
  00 Setup                (reset, login admin / alice / bob)
  01 Smoke                (the eight requests below)
  02 Books - validation   (data-driven, books-validation.csv)
  03 Books - listing      (filters, sorting, paging)
  04 Orders - workflow    (place, ship, cancel, stock)
  05 Security             (permission matrix, token checks)
  06 Known defects        (tests named BUG, run separately)
```

```js
// Folder tests
pm.test("Every response carries a request id", function () { pm.expect(pm.response.headers.get("X-Request-ID")).to.be.a("string").and.not.empty; });
pm.test("Every response has the nosniff header", function () { pm.expect(pm.response.headers.get("X-Content-Type-Options")).to.eql("nosniff"); });
pm.test("Every response arrives in under a second", function () { pm.expect(pm.response.responseTime).to.be.below(1000); });
```

```http
# [SMOKE] 1 Health
GET {{baseUrl}}/health
```

```js
// Tests
pm.test("R1: the service is healthy", function () { pm.response.to.have.status(200); pm.expect(pm.response.json().status).to.eql("ok"); });
```

```http
# [SMOKE] 2 Read the book list
GET {{baseUrl}}/books?limit=5
```

```js
// Tests
pm.test("R2: the list returns five books and the total", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().items).to.have.lengthOf(5);
  pm.expect(pm.response.json().total).to.eql(12);
});
```

```http
# [SMOKE] 3 Sign in
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "{{alicePassword}}" }
```

```js
// Tests
pm.test("R4: sign-in returns a bearer token", function () {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().tokenType).to.eql("Bearer");
});
pm.environment.set("aliceToken", pm.response.json().accessToken);
```

```http
# [SMOKE] 4 Create a book as admin
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Capstone Book", "author": "C. Stone", "price": 14, "genre": "history", "stock": 3 }
```

```js
// Tests
pm.test("R5, R6: the admin created a valid book", function () { pm.response.to.have.status(201); });
pm.collectionVariables.set("capBookId", pm.response.json().id);
```

```http
# [SMOKE] 5 Read it back
GET {{baseUrl}}/books/{{capBookId}}
```

```js
// Tests
pm.test("R2: the new book can be read", function () { pm.expect(pm.response.json()).to.include({ title: "Capstone Book", stock: 3 }); });
```

```http
# [SMOKE] 6 Place an order
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": {{capBookId}}, "quantity": 2 } ] }
```

```js
// Tests
pm.test("R7, R8: the order is created with the right total", function () {
  pm.response.to.have.status(201);
  pm.expect(pm.response.json().total).to.eql(28);
});
pm.collectionVariables.set("capOrderId", pm.response.json().id);
```

```http
# [SMOKE] 7 Stock went down
GET {{baseUrl}}/books/{{capBookId}}
```

```js
// Tests
pm.test("R8: stock is 3 minus 2", function () { pm.expect(pm.response.json().stock).to.eql(1); });
```

```http
# [SMOKE] 8 Clean up: cancel the order, delete the book
POST {{baseUrl}}/orders/{{capOrderId}}/cancel
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("R10: the order is cancelled", function () { pm.expect(pm.response.json().status).to.eql("cancelled"); });
```

```http
# [SMOKE] 9 Delete the book
DELETE {{baseUrl}}/books/{{capBookId}}
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("R5: the admin deleted the book", function () { pm.response.to.have.status(204); });
```

```http
# [SMOKE] 10 An error uses the standard format
GET {{baseUrl}}/books/{{capBookId}}
```

```js
// Tests
pm.test("R11: the deleted book is a 404 in the standard error format", function () {
  pm.response.to.have.status(404);
  pm.expect(pm.response.json()).to.include({ title: "Not Found", status: 404 });
});
```

Question 5, definition of done: the folder runs green in the Runner from a fresh reset with no manual action; every requirement R1 to R12 has at least one test naming it; known defects are in their own folder; the collection and environment are exported and run with Newman; a one-page README explains how to run it; and a colleague has reviewed it.

---

### Day 40: Capstone B, the bug hunt

**Concept description**

The practice API contains **thirteen known defects**, the kind real systems hide. Your job today is to **find as many as you can** with the skills of the past 39 days, then write professional bug reports. Method: work in short **charters** (a goal and a time-box), and for each endpoint apply a checklist. **Happy path** (does it work?). **Boundaries and invalid input** (empty, zero, negative, huge, wrong type, wrong case). **Permissions** (every role, and other people's data). **Consistency** (do similar endpoints behave alike? does the specification match the behaviour?). **Errors** (right status, clear message, no internals). **Concurrency and repetition** (two at once, the same request twice). **Data exposure** (does the response show more than it should?). Keep notes of what you try; defects hide in the things you almost skipped. Do this **before** reading the answers: reading the list first spoils the exercise. Appendix B lists the defects and where each is explained.

**How we will learn it**

1. Spend 90 minutes exploring with the charters below, writing a note for every suspicious behaviour.
2. For every defect, write a request and a BUG test that states the correct behaviour.
3. Write a bug report for the three most serious ones.
4. Compare your findings with the answers.

**Practice questions**

1. (Hard) Explore the books endpoints (listing, sorting, validation, update, delete) for defects. Charter: 45 minutes.
2. (Hard) Explore authentication and authorization. Charter: 45 minutes.
3. (Hard) Explore orders (totals, stock, concurrency). Charter: 30 minutes.
4. (Medium) Turn each defect you found into a repeatable request with a BUG test.
5. (Medium) Write the bug report for the most serious defect.

**Answers**

The thirteen defects, each as a repeatable request with a BUG test (all of them are marked red until the API is fixed):

```http
# Defect 1: self-assigned role at registration
POST {{baseUrl}}/auth/register
Content-Type: application/json

{ "email": "{{hunt1Email}}", "password": "secret1", "name": "Hunter", "role": "admin" }
```

```js
// Pre-request
pm.collectionVariables.set("hunt1Email", pm.variables.replaceIn("{{$randomEmail}}"));
```

```js
// Tests
pm.test("BUG: a role sent at registration must be ignored (mass assignment)", function () { pm.expect(pm.response.json().role).to.eql("customer"); });
```

```http
# Defect 2: bob places an order
POST {{baseUrl}}/orders
Authorization: Bearer {{bobToken}}
Content-Type: application/json

{ "items": [ { "bookId": 9, "quantity": 1 } ] }
```

```js
// Tests
pm.collectionVariables.set("huntOrderId", pm.response.json().id);
pm.test("Bob's order exists", function () { pm.response.to.have.status(201); });
```

```http
# Defect 2: alice reads bob's order
GET {{baseUrl}}/orders/{{huntOrderId}}
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("BUG: another customer's order must not be readable (broken object-level authorization)", function () { pm.expect(pm.response.code).to.be.oneOf([403, 404]); });
```

```http
# Defects 3 and 4: sorting by an unknown field
GET {{baseUrl}}/books?sort=rating
```

```js
// Tests
pm.test("BUG: an unsupported sort field is a 422, not a 500 server error", function () { pm.response.to.have.status(422); });
pm.test("BUG: errors must not show stack traces", function () { pm.expect(pm.response.text()).to.not.include("node:internal"); });
```

```http
# Defect 5: page size zero
GET {{baseUrl}}/books?limit=0
```

```js
// Tests
pm.test("BUG: limit=0 must be rejected, not return the whole list", function () { pm.response.to.have.status(422); });
```

```http
# Defect 6: PATCH skips price validation
PATCH {{baseUrl}}/books/2
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "price": -5 }
```

```js
// Tests
pm.test("BUG: PATCH must apply the same price rules as POST (negative price rejected)", function () { pm.response.to.have.status(422); });
```

```http
# Defect 7: a token without a signature
POST {{baseUrl}}/books
Authorization: Bearer {{forgedToken}}
Content-Type: application/json

{ "title": "Forged", "author": "A", "price": 5, "genre": "tech" }
```

```js
// Pre-request
function encode(object) { return btoa(JSON.stringify(object)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_"); }
pm.variables.set("forgedToken", encode({ alg: "none", typ: "JWT" }) + "." + encode({ sub: 3, role: "admin", exp: Math.floor(Date.now() / 1000) + 600 }) + ".");
```

```js
// Tests
pm.test("BUG: unsigned tokens (alg none) must be rejected", function () { pm.response.to.have.status(401); });
```

```http
# Defect 8: create the last copy
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "Hunt Last Copy", "author": "A", "price": 20, "genre": "fiction", "stock": 1 }
```

```js
// Tests
pm.collectionVariables.set("huntBookId", pm.response.json().id);
pm.test("Created with stock 1", function () { pm.response.to.have.status(201); });
```

```http
# Defect 8: three orders for the last copy at the same moment
GET {{baseUrl}}/books/{{huntBookId}}
```

```js
// Pre-request
pm.collectionVariables.set("huntStatuses", "[]");
for (let i = 0; i < 3; i++) {
  pm.sendRequest({ url: pm.environment.get("baseUrl") + "/orders", method: "POST",
    header: { "Content-Type": "application/json", Authorization: "Bearer " + pm.environment.get("aliceToken") },
    body: { mode: "raw", raw: JSON.stringify({ items: [{ bookId: Number(pm.collectionVariables.get("huntBookId")), quantity: 1 }] }) } },
  function (error, response) {
    const list = JSON.parse(pm.collectionVariables.get("huntStatuses")); list.push(error ? "error" : response.code);
    pm.collectionVariables.set("huntStatuses", JSON.stringify(list));
  });
}
```

```js
// Tests
const accepted = JSON.parse(pm.collectionVariables.get("huntStatuses")).filter(function (c) { return c === 201; }).length;
pm.test("BUG: only one of the concurrent orders may succeed, and stock must not go negative", function () {
  pm.expect(accepted).to.eql(1);
  pm.expect(pm.response.json().stock).to.be.at.least(0);
});
```

```http
# Defect 9: guessing passwords
POST {{baseUrl}}/auth/login
Content-Type: application/json

{ "email": "{{aliceEmail}}", "password": "guess-eleven" }
```

```js
// Pre-request
for (let i = 1; i <= 10; i++) {
  pm.sendRequest({ url: pm.environment.get("baseUrl") + "/auth/login", method: "POST", header: { "Content-Type": "application/json" },
    body: { mode: "raw", raw: JSON.stringify({ email: pm.environment.get("aliceEmail"), password: "guess-" + i }) } }, function () {});
}
```

```js
// Tests
pm.test("BUG: repeated failed logins must be slowed or blocked (429)", function () { pm.response.to.have.status(429); });
```

```http
# Defect 10: money rounding
POST {{baseUrl}}/orders
Authorization: Bearer {{aliceToken}}
Content-Type: application/json

{ "items": [ { "bookId": 3, "quantity": 3 } ] }
```

```js
// Tests
pm.test("BUG: the order total must be rounded to cents (3 x 1.10 = 3.30)", function () { pm.expect(pm.response.json().total).to.eql(3.3); });
```

```http
# Defect 11: sorting by title ignores letter case
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json

{ "title": "apple guide", "author": "A", "price": 11, "genre": "tech" }
```

```js
// Tests
pm.test("Created", function () { pm.response.to.have.status(201); });
```

```http
# Defect 11: where does it sort?
GET {{baseUrl}}/books?sort=title&limit=50
```

```js
// Tests
pm.test("BUG: title sorting must ignore case", function () {
  const titles = pm.response.json().items.map(function (b) { return b.title; });
  pm.expect(titles.indexOf("apple guide")).to.be.below(titles.indexOf("Brave New World"));
});
```

```http
# Defect 12: an undocumented field leaks
GET {{baseUrl}}/books/1
```

```js
// Tests
pm.test("BUG: the response must not contain undocumented fields such as the internal cost", function () {
  pm.expect(pm.response.json()).to.not.have.property("internalCost");
});
```

```http
# Defect 13: wrong status for an unsupported method
DELETE {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
```

```js
// Tests
pm.test("BUG: an unsupported method on a known path is 405 with an Allow header, not 404", function () { pm.response.to.have.status(405); });
```

Question 5, the report for defect 7 (the most serious): **Title**: The API accepts a JWT with `alg: none` and no signature, allowing anyone to act as an administrator. **Severity**: critical. **Steps**: (1) build a token whose header is `{"alg":"none","typ":"JWT"}` and whose payload is `{"sub":3,"role":"admin","exp":<future>}`, joined as `header.payload.` with an empty signature; (2) send `POST /books` with `Authorization: Bearer <that token>` and a valid book body. **Expected**: 401, because the token has no valid signature. **Actual**: 201 and the book is created. **Impact**: full administrator access without credentials. **Evidence**: the request and response, and the X-Request-ID. **Suggested fix**: never accept `none`; verify every token's signature with the expected algorithm.

---

### Day 41: Interview preparation and your roadmap

**Concept description**

API testing interviews mix **explanations** ("what is the difference between 401 and 403?"), **scenario questions** ("how would you test a login API?") and **live tasks** ("write a test for this response"). Prepare by saying each model answer aloud in under a minute and by solving the tasks from a blank request. Interviewers listen for your **method**: you ask about requirements, you cover valid, invalid, boundary, permission and error cases, you verify side effects, and you mention data and cleanup. Use real examples from this course (the defects you found) to show experience. Be honest about what you have not used yet; a plan to learn it is a good answer. After the interview skills, the **roadmap** below shows how to grow from Postman user to API test engineer.

**How we will learn it**

1. Answer the twenty questions aloud and compare with the model answers.
2. Solve the three live tasks from a blank request.
3. Write your own 30-60-90 day plan.

**Practice questions**

1. (Easy) Answer the twenty interview questions below, each in under a minute.
2. (Medium) Live task: check that the signed-in user's profile has exactly the four documented fields and the right role.
3. (Medium) Live task: prove two pages of a list do not overlap, in a single request.
4. (Medium) Live task: validate an order response against a schema.
5. (Easy) Write a 30-60-90 day learning plan.

**Answers**

Question 1, model answers (short forms; say them in your own words):

- **What is an API test?** A test that sends requests straight to the service and checks status, body, headers and side effects, without the screen.
- **REST versus SOAP?** REST uses simple HTTP methods and usually JSON on resource URLs; SOAP uses XML messages with a strict contract and one endpoint.
- **PUT versus PATCH?** PUT replaces the whole resource; PATCH changes only the fields sent.
- **Idempotent methods?** GET, PUT, DELETE (and HEAD): repeating gives the same end state. POST is not, unless protected by an idempotency key.
- **401 versus 403?** 401: not authenticated (missing or invalid credentials). 403: authenticated but not allowed.
- **400 versus 422?** 400: the request cannot be understood (malformed). 422: understood but the data is invalid.
- **Name five things you check in a response.** Status code, body fields and types, headers, response time, and error format; plus side effects through a follow-up request.
- **Environment versus collection variable?** Environment variables belong to a target (Local, Staging) and switch with it; collection variables belong to the collection and travel with it.
- **How do you pass a token to the next request?** Save it from the login response with `pm.environment.set` and use `{{token}}` in the next request.
- **How do you do data-driven testing in Postman?** Prepare a CSV or JSON file, run the collection in the Runner or Newman with it, and use the columns as variables and `pm.iterationData`.
- **How do you run Postman tests in CI?** Export collection and environment, run Newman in the pipeline, publish JUnit or HTML reports, fail the build on a non-zero exit code.
- **How do you test pagination?** Check page sizes, that pages do not overlap or skip, the total, the last short page, and invalid or boundary values.
- **How do you test a login API?** Valid credentials; wrong password; unknown user; empty and missing fields; token format, expiry and use; no private data in the answer; limit on repeated failures.
- **What is contract testing?** Checking that responses keep matching the agreed schema (types, required fields, no undocumented fields), so clients do not break.
- **What do you do when the API is slow?** Measure with several samples (average and 95th percentile), compare with the agreed limit, report with evidence, and ask for a proper load test if needed.
- **What is a mock server?** A stand-in that returns prepared responses, so work can proceed before the real service exists or for hard-to-create situations.
- **What is BOLA/IDOR?** Reading or changing another user's data by changing an identifier; test by using one user's data with another user's token.
- **How do you handle flaky tests?** Find the cause (shared data, timing, rate limits), make data unique and independent, add controlled waits or retries, and quarantine until fixed.
- **GraphQL versus REST testing?** One endpoint, queries name fields, errors come in the body with HTTP 200, so tests must check the `errors` list.
- **What would you automate first?** The smoke path, then the highest-risk business rules and permissions, then regression for stable features.

```http
# Task 1: the profile has exactly four fields
GET {{baseUrl}}/me
Authorization: Bearer {{aliceToken}}
```

```js
// Tests
pm.test("The profile has exactly the four documented fields", function () {
  pm.expect(Object.keys(pm.response.json()).sort()).to.eql(["email", "id", "name", "role"]);
});
pm.test("The role is customer", function () { pm.expect(pm.response.json().role).to.eql("customer"); });
```

```http
# Task 2: two pages do not overlap
GET {{baseUrl}}/books?sort=id&limit=4&offset=0
```

```js
// Tests
const firstPage = pm.response.json().items.map(function (b) { return b.id; });
pm.sendRequest(pm.environment.get("baseUrl") + "/books?sort=id&limit=4&offset=4", function (error, response) {
  const secondPage = response.json().items.map(function (b) { return b.id; });
  pm.test("Page 1 and page 2 have no book in common", function () {
    pm.expect(firstPage.filter(function (id) { return secondPage.includes(id); })).to.eql([]);
  });
  pm.test("Page 2 continues exactly where page 1 stopped", function () {
    pm.expect(secondPage[0]).to.eql(firstPage[firstPage.length - 1] + 1);
  });
});
```

```http
# Task 3: an order matches its schema
POST {{baseUrl}}/orders
Authorization: Bearer {{bobToken}}
Content-Type: application/json

{ "items": [ { "bookId": 10, "quantity": 1 } ] }
```

```js
// Tests
pm.test("The order response matches the schema", function () {
  pm.response.to.have.jsonSchema({
    type: "object",
    required: ["id", "userId", "items", "total", "status", "createdAt"],
    properties: {
      id: { type: "integer" },
      userId: { type: "integer" },
      status: { type: "string", enum: ["created", "shipped", "cancelled"] },
      total: { type: "number", exclusiveMinimum: 0 },
      createdAt: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}T" },
      items: { type: "array", minItems: 1, items: { type: "object", required: ["bookId", "quantity", "unitPrice"] } },
    },
  });
});
```

Question 5, a sample plan. **Days 1 to 30**: finish this guide and build a collection for a public practice API of your choice (see Appendix A) with a smoke folder, a regression folder and a Newman run. **Days 31 to 60**: learn to write the same tests in code (Playwright's request fixture, REST Assured, or Python with requests and pytest) and compare; learn basic SQL to verify data (see the SQL guide); put your tests in version control and a pipeline. **Days 61 to 90**: add contract testing (OpenAPI validation, or Pact), a first load test with k6 or JMeter, and security testing basics with the OWASP API Security Top 10 and a proxy tool; publish a portfolio (your collection with a README and your bug reports).

---

## Appendix A: Practice method, interview explanations, cheat sheets and free resources

**The daily loop**

1. **Predict** the status code and body before you send a request.
2. **Send**, read the whole response (status, headers, body), and compare with your prediction.
3. **Break it**: change one thing (a type, a header, an id, a role) and see what happens.
4. **Assert**: turn what you learned into a test with a clear name.
5. **Explain** the idea aloud in two sentences. If you cannot, re-read the day.

**Postman scripting cheat sheet**

| Task | Code |
| --- | --- |
| A test | `pm.test("name", function () { ... })` |
| Check the status | `pm.response.to.have.status(200)` |
| Read the JSON body | `pm.response.json()` |
| Read a header | `pm.response.headers.get("Content-Type")` |
| Response time | `pm.response.responseTime` |
| Equal / deep equal | `pm.expect(a).to.equal(b)` / `.to.eql(b)` |
| Type | `pm.expect(x).to.be.a("string")` |
| Contains | `pm.expect(text).to.include("abc")` |
| Number checks | `.to.be.above(1)`, `.below(9)`, `.within(1, 9)` |
| One of | `pm.expect(code).to.be.oneOf([200, 201])` |
| Has property | `pm.expect(obj).to.have.property("id")` |
| Schema | `pm.response.to.have.jsonSchema(schema)` |
| Set / get an environment variable | `pm.environment.set("k", v)` / `pm.environment.get("k")` |
| Collection variable | `pm.collectionVariables.set("k", v)` |
| Local variable (one run) | `pm.variables.set("k", v)` |
| Data-file value | `pm.iterationData.get("column")` |
| Send a request from a script | `pm.sendRequest({ url, method, header, body }, function (error, response) { ... })` |
| Jump to a request / stop the run | `pm.execution.setNextRequest("Name")` / `pm.execution.setNextRequest(null)` |
| Delay (in a script) | `setTimeout(function () {}, 1000)` |
| Log | `console.log(value)` |
| Dynamic values | `{{$guid}}`, `{{$timestamp}}`, `{{$randomInt}}`, `{{$randomEmail}}` |

**Status code cheat sheet**

| Code | Meaning | Typical test |
| --- | --- | --- |
| 200 | OK | a read or update worked |
| 201 | Created | a create worked; check Location and a follow-up read |
| 202 | Accepted | asynchronous job started; poll the Location |
| 204 | No Content | delete worked; no body |
| 304 | Not Modified | ETag matched |
| 400 | Bad Request | malformed JSON, invalid id format |
| 401 | Unauthorized | missing, invalid or expired credentials |
| 403 | Forbidden | known user, not allowed |
| 404 | Not Found | no such resource |
| 405 | Method Not Allowed | wrong method; check the Allow header |
| 406 | Not Acceptable | unsupported Accept |
| 409 | Conflict | duplicate or forbidden state change |
| 413 | Payload Too Large | body above the limit |
| 415 | Unsupported Media Type | wrong Content-Type |
| 422 | Unprocessable Content | validation failed |
| 429 | Too Many Requests | rate limit; read Retry-After |
| 500 | Internal Server Error | always a defect when caused by client input |
| 503 | Service Unavailable | transient; retry honouring Retry-After |

**Interview-style explanations** (practise saying each in under 30 seconds)

| Question | Short model answer |
| --- | --- |
| Why test at API level? | It is faster, earlier and more stable than screen tests and checks the business rules directly. |
| What makes a good API test? | A clear name, a status check, body and header checks, a follow-up check for side effects, independent data and cleanup. |
| Negative testing? | Sending invalid, missing, oversized and unauthorised requests and checking the right 4xx, a clear message and no data change. |
| Test data strategy? | Reset to a known state, create what each test needs with unique values, clean up, never use real personal data. |
| Chaining requests? | Save values from a response into variables and use them in later requests, run in order by the Runner. |
| Authentication tests? | Valid, missing, wrong, expired and insufficient-permission credentials, plus refresh and logout behaviour. |
| Schema validation? | One JSON Schema checks types, required fields and forbidden extras for the whole response. |
| Async APIs? | Check 202 and Location, poll until done with a maximum number of tries, assert the final state. |
| Rate limiting? | Exceed the limit, expect 429 with Retry-After, wait, and confirm recovery. |
| Newman? | Postman's command-line runner for CI; outputs reports and a pass or fail exit code. |

**Free resources by topic** (names are as of writing; availability and URLs change, so search for the name)

| Topic | Resources |
| --- | --- |
| Postman itself | The Postman Learning Center and official documentation (learning.postman.com); Postman's free training courses and certification programme; the Postman blog and YouTube channel |
| HTTP and REST | MDN Web Docs: HTTP guide and HTTP status codes; restfulapi.net; the OpenAPI Initiative and Swagger documentation |
| JSON and schemas | json.org; the JSON Schema website (json-schema.org); jwt.io for reading JSON Web Tokens |
| Practice APIs on the internet | Postman Echo, JSONPlaceholder, Reqres and Restful-Booker are public services made for practice; use them for extra practice once you finish the course |
| Test design | The ISTQB Foundation syllabus (free); Test Automation University free courses on API testing |
| Security | OWASP API Security Top 10 and the OWASP API Security Project pages |
| Newman and CI | The Newman project on GitHub and the Postman documentation on command-line runs; your CI system's documentation (for example GitHub Actions) |
| Next skills | The JavaScript and TypeScript guide, the Playwright guide and the SQL for QA guide that accompany this course |

---

## Appendix B: The practice API source and its known defects

**The source of bookshop-server.js.** Save this as bookshop-server.js and run `node bookshop-server.js`. Read it only if you are curious how the API works; it deliberately contains no hints about the defects.

```javascript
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
```

**The known defects (spoilers: read after Day 40)**

| Number | Defect | Where it shows | Correct behaviour |
| --- | --- | --- | --- |
| 1 | Registration accepts a `role` field, so anyone can become an admin | Days 35 and 40 | The role is always customer |
| 2 | Any signed-in user can read any order | Days 25 and 40 | 403 or 404 for orders that are not yours |
| 3 | Server errors return a stack trace in the body | Days 18, 35 and 40 | A generic message; details only in server logs |
| 4 | Sorting by an unsupported field crashes with 500 | Days 18 and 40 | 422 with the field named |
| 5 | `limit=0` returns every book | Days 18 and 40 | 422, like the other invalid sizes |
| 6 | PATCH does not apply the price range check | Day 40 | Same rules as POST: 422 for a negative price |
| 7 | Tokens that declare `alg: none` are accepted | Days 35 and 40 | 401 for any token without a valid signature |
| 8 | Concurrent orders can oversell the last copy | Days 36 and 40 | One order succeeds, the rest get 409; stock never below 0 |
| 9 | No limit on failed login attempts | Days 35 and 40 | Slow down or block after repeated failures (429) |
| 10 | Order totals are not rounded to cents | Days 20 and 40 | Totals rounded to two decimals |
| 11 | Sorting by title is case-sensitive | Days 18 and 40 | Case-insensitive ordering |
| 12 | Book responses include an undocumented `internalCost` field | Days 24 and 40 | Only the documented fields |
| 13 | DELETE on the books collection answers 404 instead of 405 | Days 13 and 40 | 405 with an Allow header |

Documentation defect found on Day 38: the OpenAPI document omits the error responses (401, 403, 404, 422) of PUT, PATCH and DELETE on a book, and the 401 and 422 responses of creating an order.

---

## Where you stand now

If you completed the course, you can explain what an API is and read any request and response; send and organise requests in Postman with environments and variables; write assertions, scripts, schema checks and chained flows; design API test cases with partitions, boundaries, decision tables and state models; automate with the Runner, data files and Newman, and report with evidence; test authentication, authorization, asynchronous behaviour, rate limits, versions, GraphQL, security basics, performance and concurrency; and plan a test strategy and explain your work in an interview. Two capstones prove it: a regression collection and a bug hunt. Re-do one checkpoint (Days 7, 14, 22, 30, 37) every two weeks, and keep the Known defects folder as a living example of what good bug evidence looks like.
