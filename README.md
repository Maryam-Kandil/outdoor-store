# Outdoor Store

Outdoor Store is a full-stack e-commerce project designed for an online store specializing in camping, beach, and travel products.

The project aims to provide a complete shopping experience, including product browsing, category management, user accounts, authentication, and order management.

The backend development has been completed using Node.js, Express.js, and PostgreSQL, providing RESTful APIs and the core functionality required to support the application. Frontend development is planned as the next stage of the project.

## Tech Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** PostgreSQL
- **Database Client:** node-postgres (`pg`)
- **Authentication:** JSON Web Tokens (JWT)
- **Password Hashing:** bcryptjs
- **Security:** Helmet, CORS
- **Environment Configuration:** dotenv

## Features

- User registration and login.
- Password hashing and JWT-based authentication.
- Role-based authorization for customers and administrators.
- Product and category management.
- User account management.
- Order creation and retrieval.
- PostgreSQL transactions for order creation.
- Input validation and parameterized SQL queries.
- Centralized error handling.
- Database connection verification before server startup.

## Project Status

The backend is implemented, including RESTful APIs, authentication, authorization, and PostgreSQL database integration.

Frontend development and integration with the backend APIs are planned for the next stage.

## Project Structure

```text
outdoor-store/
├── database/
│   └── schema.sql
│
├── docs/
│   ├── project-overview.md
│   ├── requirements.md
│   ├── system-architecture.md
│   ├── database-design.md
│   └── testing-documentation.md
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── categories.js
│   │   ├── orders.js
│   │   ├── products.js
│   │   └── users.js
│   ├── db.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## API Overview

**Base URL:** `http://localhost:3000`

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new customer | Public |
| POST | `/auth/login` | Authenticate a user | Public |

### Products

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/products` | Retrieve all products | Public |
| GET | `/products/:id` | Retrieve a product | Public |
| POST | `/products` | Create a product | Admin |
| PATCH | `/products/:id` | Update a product | Admin |
| DELETE | `/products/:id` | Delete a product | Admin |

### Categories

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/categories` | Retrieve all categories | Public |
| GET | `/categories/:id/products` | Retrieve products in a category | Public |
| POST | `/categories` | Create a category | Admin |
| PATCH | `/categories/:id` | Update a category | Admin |
| DELETE | `/categories/:id` | Delete a category | Admin |

### Users

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/users` | Retrieve all users | Admin |
| GET | `/users/:id` | Retrieve a user account | Owner / Admin |
| PATCH | `/users/:id` | Update a user account | Owner / Admin |
| DELETE | `/users/:id` | Delete a user account | Owner / Admin |

### Orders

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/orders` | Retrieve all orders | Admin |
| GET | `/orders/:id` | Retrieve a specific order | Owner / Admin |
| POST | `/orders` | Create a new order | Authenticated User |

### Health Check

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/health` | Check server availability | Public |

## Database

The application uses PostgreSQL with the following main tables:

- `users`
- `categories`
- `products`
- `product_categories`
- `orders`
- `order_items`

Primary keys, foreign keys, unique constraints, and check constraints help maintain data integrity.

See [Database Design](docs/database-design.md) for more details.

The database schema is available in [`database/schema.sql`](database/schema.sql).

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Maryam_Kandil/outdoor-store.git
cd outdoor-store
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=your_database_connection_string
DB_SSL=false
JWT_SECRET=your_secret_key
CORS_ORIGIN=
```

Use your own PostgreSQL connection string and a secure JWT secret. Do not commit your `.env` file.

### 4. Start the server

```bash
npm start
```

The application verifies the database connection before starting the Express server. Once the connection succeeds, the server listens on the configured port.

## Security

- Passwords are hashed before being stored.
- JWT tokens authenticate protected requests.
- Role-based middleware restricts administrative operations.
- SQL queries use parameterized values.
- Helmet sets additional HTTP security headers.
- CORS controls allowed browser origins.
- Sensitive environment variables are kept outside the source code.

## Testing

API endpoints are tested using Postman.

Test cases and their results are documented in [Testing Documentation](docs/testing-documentation.md).

## Future Development

- Develop a responsive frontend for customers and administrators.
- Integrate the frontend with the existing backend APIs.
- Expand API testing and integration coverage.

## Documentation

- [Project Overview](docs/project-overview.md)
- [Requirements](docs/requirements.md)
- [System Architecture](docs/system-architecture.md)
- [Database Design](docs/database-design.md)
- [Testing Documentation](docs/testing-documentation.md)

## Author

**Maryam Kandil**  
Curious and driven **software engineer** exploring the intersection of **AI**, **web apps**, and **IoT innovation**.  
Passionate about turning ideas into **interactive, intelligent systems** that make technology more human.