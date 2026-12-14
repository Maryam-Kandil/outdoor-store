# System Requirements

## 1. Functional Requirements

Functional requirements describe the operations and features the system is expected to provide.

### 1.1 User Management
- Allow customers to create an account.
- Allow registered users to log in.
- Allow users to retrieve and update their account information.
- Allow users to delete their accounts.
- Restrict access to user management operations based on ownership and administrator privileges.

### 1.2 Authentication and Authorization
- Authenticate users using their email and password.
- Generate JWT tokens for authenticated users.
- Protect restricted API endpoints using authentication middleware.
- Apply role-based access control for customers and administrators.

### 1.3 Product Management
- Allow users to browse and retrieve products.
- Allow administrators to create, update, and delete products.

### 1.4 Category Management
- Allow users to browse product categories.
- Allow users to retrieve products belonging to a specific category.
- Allow administrators to create, update, and delete categories.

### 1.5 Order Management
- Allow authenticated customers to create orders.
- Allow customers to retrieve their own orders.
- Allow administrators to retrieve all store orders.
- Associate each order with its items and the corresponding products.
- Calculate order totals using product prices stored in the database.

### 1.6 Frontend Requirements (Planned)
- Provide a responsive shopping interface.
- Allow customers to browse products and categories.
- Provide registration and login forms.
- Allow customers to manage their accounts and view their orders.
- Provide administrative interfaces for managing store data.
- Communicate with the backend through RESTful APIs.

## 2. Non-Functional Requirements

Non-functional requirements describe the quality attributes and constraints of the system.

### 2.1 Security
- Store passwords as secure hashes rather than plain text.
- Use JWT-based authentication for protected operations.
- Enforce role-based authorization.
- Use parameterized SQL queries to reduce SQL injection risks.
- Keep sensitive configuration values in environment variables.
- Apply appropriate HTTP security headers.

### 2.2 Data Integrity
- Use primary keys and foreign keys to maintain relational consistency.
- Apply database constraints to validate stored data.
- Use database transactions for order creation.

### 2.3 Maintainability
- Organize the backend into separate routes, controllers, models, and middleware.
- Keep database operations separate from request-handling logic.
- Centralize error handling.
- Use environment variables for configuration.

### 2.4 Reliability
- Verify the database connection before starting the server.
- Return appropriate HTTP status codes and error responses.
- Handle invalid requests and unexpected server errors.

### 2.5 Usability (Planned)
- Provide a clear and intuitive shopping interface.
- Support responsive layouts across different screen sizes.
- Provide understandable feedback for user actions and errors.

## 3. Implementation Status
- **Backend:** Core API functionality and database integration implemented.
- **Frontend:** Planned.
- **Full-Stack Integration:** Planned.
- **Testing:** API testing and further test coverage are in progress.