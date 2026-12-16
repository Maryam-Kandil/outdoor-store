# API Testing Documentation

## 1. Server Health Check

**Test Case ID:** TC-001

**Description:** Verify that the API server is running and responding correctly.

**Method:** GET

**Endpoint:** `/health`

**Request Body:** None

**Expected Result:**
- Status code: `200 OK`
- Response body:
```json
{
  "status": "ok"
}
```

**Actual Result:**
- Status code: `200 OK`
- Response body:
```json
{
  "status": "ok"
}
```

**Test Status:** PASS

---

## 2. User Registration

**Test Case ID:** TC-002

**Description:** Verify that a new user can successfully create an account.

**Method:** POST

**Endpoint:** `/auth/register`

**Request Body:**
```json
{
  "first_name": "Maryam",
  "last_name": "Test",
  "email": "maryam.test.2026@example.com",
  "phone": "01012345678",
  "password": "[REDACTED]"
}
```

**Expected Result:**
- Status code: `201 Created`
- `success` should be `true`.
- Registration success message should be returned.
- User information should be returned without exposing the password or password hash.

**Actual Result:**
- Status code: `201 Created`
- Registration successful.
- User ID: `8`
- Email: `maryam.test.2026@example.com`
- User information returned successfully.
- Password was not included in the response.

**Test Status:** PASS

---

## 3. User Login

**Test Case ID:** TC-003

**Description:** Verify that a registered user can successfully log in using valid credentials.

**Method:** POST

**Endpoint:** `/auth/login`

**Request Body:**
```json
{
  "email": "maryam.test.2026@example.com",
  "password": "[REDACTED]"
}
```

**Expected Result:**
- Status code: `200 OK`
- `success` should be `true`.
- Login success message should be returned.
- A JWT authentication token should be generated.
- User information should be returned without exposing the password.

**Actual Result:**
- Status code: `200 OK`
- Login successful.
- JWT token returned successfully.
- User information returned successfully.
- User role: `customer`
- Password was not included in the response.

**Test Status:** PASS

---

## 4. Unauthorized Access

**Test Case ID:** TC-004

**Description:** Verify that unauthenticated users cannot create products.

**Method:** POST

**Endpoint:** `/products`

**Authorization:** No Auth

**Request Body:**
```json
{
  "name": "Test Tent",
  "description": "A test product for API authorization",
  "price": 99,
  "stock_quantity": 10
}
```

**Expected Result:**
- Status code: `401 Unauthorized`
- Request should be rejected because an authentication token is required.

**Actual Result:**
- Status code: `401 Unauthorized`
- Response message: `Authentication token is required`
- Product creation was rejected.

**Test Status:** PASS