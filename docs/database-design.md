# Database Design

## 1. Database Overview

The Outdoor Store application uses PostgreSQL as its relational database management system. The database consists of six main tables:

- `users`
- `categories`
- `products`
- `product_categories`
- `orders`
- `order_items`

These tables store user accounts, products, categories, and customer orders.

## 2. Database Tables

### 2.1 `users`

The `users` table stores customer and administrator account information.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY`, `NOT NULL` | Unique user identifier. |
| `first_name` | `VARCHAR(100)` | Nullable | User's first name. |
| `last_name` | `VARCHAR(100)` | Nullable | User's last name. |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | User's email address. |
| `phone` | `VARCHAR(20)` | Nullable | User's phone number. |
| `password_hash` | `VARCHAR(255)` | Nullable | Hashed user password. |
| `role` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'customer'`, `CHECK` | User role: `customer` or `admin`. |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Account creation date and time. |

#### Design Notes

- The `id` column uses an automatically generated sequence value.
- The `email` column has a `UNIQUE` constraint to prevent duplicate email addresses.
- The `role` column has a `CHECK` constraint that restricts its values to `customer` and `admin`.
- The default role is `customer`.

#### Relationships

- A user can have multiple orders.
- The `orders.user_id` column references `users.id`.

### 2.2 `categories`

The `categories` table stores the different categories used to organize products.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY`, `NOT NULL` | Unique category identifier. |
| `name` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Category name. |

#### Design Notes

- The `id` column uses an automatically generated sequence value.
- The `name` column is required and has a `UNIQUE` constraint to prevent duplicate category names.

#### Relationships

- A category can be associated with multiple products.
- The `product_categories.category_id` column references `categories.id`.

### 2.3 `products`

The `products` table stores the details of the products available in the store.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY`, `NOT NULL` | Unique product identifier. |
| `name` | `VARCHAR(150)` | `NOT NULL` | Product name. |
| `description` | `TEXT` | `NOT NULL` | Product description. |
| `price` | `NUMERIC(10,2)` | `NOT NULL` | Product price. |
| `stock_quantity` | `INTEGER` | `NOT NULL`, `CHECK` | Available quantity in stock. |
| `image_url` | `TEXT` | Nullable | URL of the product image. |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Product creation date and time. |

#### Design Notes

- The `id` column uses an automatically generated sequence value.
- The `price` column uses `NUMERIC(10,2)` to store monetary values with two decimal places.
- The `stock_quantity` column has a `CHECK` constraint that prevents negative stock quantities.
- The `image_url` column is nullable, allowing products to exist without an image.
- The `created_at` column defaults to the current date and time.

#### Relationships

- A product can belong to multiple categories through the `product_categories` table.
- A product can appear in multiple order items through the `order_items` table.

### 2.4 `product_categories`

The `product_categories` table is a junction table that connects products with categories.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `product_id` | `INTEGER` | `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL` | References the associated product. |
| `category_id` | `INTEGER` | `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL` | References the associated category. |

#### Design Notes

- The table uses a composite primary key consisting of `product_id` and `category_id`.
- The composite primary key prevents duplicate product-category associations.
- Both columns are foreign keys.
- Both foreign keys use `ON DELETE CASCADE`, so deleting a product or category automatically removes its related associations.

#### Relationships

- A product can be associated with multiple categories.
- A category can be associated with multiple products.
- The table implements a many-to-many relationship between `products` and `categories`.

### 2.5 `orders`

The `orders` table stores customer order information.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY`, `NOT NULL` | Unique order identifier. |
| `user_id` | `INTEGER` | `FOREIGN KEY`, Nullable | References the user who placed the order. |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Order creation date and time. |
| `total_amount` | `NUMERIC(10,2)` | `NOT NULL` | Total order amount. |
| `shipping_address` | `TEXT` | `NOT NULL` | Delivery address for the order. |

#### Design Notes

- The `id` column uses an automatically generated sequence value.
- The `user_id` column is a foreign key referencing `users.id`.
- The `user_id` column is nullable, allowing an order record to exist without an associated user.
- The `created_at` column defaults to the current date and time.
- The `total_amount` column stores the total order value with two decimal places.

#### Relationships

- A user can have multiple orders.
- Each order can be associated with zero or one user.
- An order can contain multiple order items through the `order_items` table.

### 2.6 `order_items`

The `order_items` table stores the products included in each order.

| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY`, `NOT NULL` | Unique order item identifier. |
| `order_id` | `INTEGER` | `FOREIGN KEY`, Nullable | References the associated order. |
| `product_id` | `INTEGER` | `FOREIGN KEY`, Nullable | References the associated product. |
| `quantity` | `INTEGER` | `NOT NULL`, `CHECK` | Quantity of the product in the order. |
| `unit_price` | `NUMERIC(10,2)` | `NOT NULL` | Product price per unit at the time of the order. |

#### Design Notes

- The `id` column uses an automatically generated sequence value.
- The `order_id` column is a foreign key referencing `orders.id`.
- The `product_id` column is a foreign key referencing `products.id`.
- The `quantity` column has a `CHECK` constraint that requires its value to be greater than zero.
- The `order_id` column uses `ON DELETE CASCADE`, so deleting an order automatically removes its associated order items.
- The `unit_price` column stores the product price at the time of the order.

#### Relationships

- An order can contain multiple order items.
- Each order item can be associated with zero or one order.
- A product can appear in multiple order items.
- Each order item can reference zero or one product.

## 3. Database Relationships

The database uses primary keys and foreign keys to maintain relationships between its tables.

| Relationship | Type | Description |
| :--- | :--- | :--- |
| `users` → `orders` | One-to-Many | A user can have multiple orders. |
| `orders` → `order_items` | One-to-Many | An order can contain multiple order items. |
| `products` → `order_items` | One-to-Many | A product can appear in multiple order items. |
| `products` → `product_categories` | One-to-Many | A product can be associated with multiple categories through the junction table. |
| `categories` → `product_categories` | One-to-Many | A category can be associated with multiple products through the junction table. |
| `products` ↔ `categories` | Many-to-Many | Products can belong to multiple categories, and categories can contain multiple products. This relationship is implemented through `product_categories`. |

## 4. Entity Relationship Diagram

The following diagram illustrates the relationships between the database tables.

```mermaid

erDiagram
    users {
        INTEGER id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
        VARCHAR phone
        VARCHAR password_hash
        VARCHAR role
        TIMESTAMP created_at
    }

    categories {
        INTEGER id PK
        VARCHAR name UK
    }

    products {
        INTEGER id PK
        VARCHAR name
        TEXT description
        NUMERIC price
        INTEGER stock_quantity
        TEXT image_url
        TIMESTAMP created_at
    }

    product_categories {
        INTEGER product_id PK, FK
        INTEGER category_id PK, FK
    }

    orders {
        INTEGER id PK
        INTEGER user_id FK
        TIMESTAMP created_at
        NUMERIC total_amount
        TEXT shipping_address
    }

    order_items {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER product_id FK
        INTEGER quantity
        NUMERIC unit_price
    }

    users ||--o{ orders : places
    orders ||--o{ order_items : contains
    products ||--o{ order_items : appears_in
    products ||--o{ product_categories : assigned_to
    categories ||--o{ product_categories : includes

```
