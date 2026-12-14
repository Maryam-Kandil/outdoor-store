# System Architecture

## 1. Architecture Overview

Outdoor Store follows a modular backend architecture based on separation of concerns.

The application is divided into separate layers, where each layer has a specific responsibility. This structure improves code organization, maintainability, and scalability.

The project is being developed in phases. The current implementation includes the backend API and PostgreSQL database, while the React frontend is planned for a future phase.

## 2. High-Level Architecture

The system consists of the following main components:

- **Frontend (Planned):** A React application that provides the user interface for customers and administrators.
- **Backend:** A Node.js and Express.js application that handles HTTP requests, business logic, authentication, and authorization.
- **Database:** PostgreSQL, which stores user accounts, products, categories, and orders.

The frontend will communicate with the backend through RESTful APIs using HTTP requests and JSON responses.

## 3. Backend Architecture

The backend is organized into the following layers:

### 3.1 Routes

Routes define API endpoints and HTTP methods, then direct incoming requests to the appropriate controller functions.

Examples:
- `GET /products`
- `GET /products/:id`
- `POST /orders`

### 3.2 Middleware

Middleware functions execute during the request-response cycle.

They are responsible for tasks such as:
- Authenticating users using JWT tokens.
- Checking user roles and permissions.
- Processing requests before they reach controllers.

### 3.3 Controllers

Controllers handle incoming requests and generate HTTP responses.

Their responsibilities include:
- Reading request parameters and body data.
- Validating incoming data.
- Calling the appropriate model functions.
- Returning responses with suitable HTTP status codes.
- Handling errors.

### 3.4 Models

Models handle database operations and interact with PostgreSQL.

Their responsibilities include:
- Executing SQL queries.
- Retrieving, inserting, updating, and deleting records.
- Handling database transactions where required.

### 3.5 Database Connection

The `db.js` module configures the PostgreSQL connection pool using the `pg` library.

It provides database query methods and connection verification before the server starts.

## 4. Database Architecture

The application uses a relational PostgreSQL database.

The main database tables are:

- `users`
- `categories`
- `products`
- `product_categories`
- `orders`
- `order_items`

Primary keys, foreign keys, and database constraints maintain relationships and data integrity.

Database transactions are used during order creation to ensure that related database operations are handled consistently.

See [Database Design](database-design.md) for more details.

## 5. Request-Response Flow

A typical API request follows these steps:

1. The client sends an HTTP request to an API endpoint.
2. Express routes match the request to the appropriate route handler.
3. Relevant middleware performs authentication and authorization checks.
4. The controller processes the request and calls the required model function.
5. The model executes the necessary SQL query against PostgreSQL.
6. The database returns the requested data or operation result.
7. The controller sends an HTTP response to the client.

## 6. Application Entry Point

The `server.js` file is the main entry point of the backend application.

Its responsibilities include:

- Loading environment variables.
- Configuring Express middleware.
- Registering API routes.
- Configuring centralized error handling.
- Verifying the database connection before starting the server.
- Starting the HTTP server on the configured port.

## 7. Frontend Integration (Planned)

The planned React frontend will communicate with the backend through RESTful APIs.

The frontend will:
- Send HTTP requests to backend endpoints.
- Receive and display JSON responses.
- Provide customer and administrator interfaces.
- Handle authentication and protected user operations.

## 8. Architecture Benefits

- **Separation of Concerns:** Each layer has a clearly defined responsibility.
- **Maintainability:** Changes can be made within individual layers without unnecessarily affecting the entire application.
- **Reusability:** Model functions and middleware can be reused across different routes.
- **Scalability:** The modular structure supports future features and frontend integration.
- **Data Integrity:** PostgreSQL constraints and transactions help maintain consistent data.