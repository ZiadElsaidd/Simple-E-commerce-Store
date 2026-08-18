# NOVA — Simple & Modern E-Commerce Store

NOVA is a full-stack e-commerce web application built for **CodeAlpha Task 1: Simple E-commerce Store**.

The project includes a product catalog, search and filtering, product details, a persistent shopping cart, checkout and order processing, user authentication, and order history. The frontend is built with HTML, CSS, and modular Vanilla JavaScript, while the backend uses Node.js, Express, and SQLite.

---

## Features

### Product Catalog

The store includes products across several categories:

* Audio & Sound
* Wearables
* Computers & Gear
* Cameras & Video
* Smart Home
* Bags & Travel

Products can be searched and filtered directly from the catalog.

Available options include:

* Category filtering
* Debounced search
* Sorting by price
* Sorting by rating
* Sorting by popularity
* Sorting by newest products
* Star ratings
* Product badges such as `BESTSELLER`, `NEW`, `HOT`, and `SALE`

### Product Details

Products can be opened in a quick-view modal without leaving the current page.

The product view includes:

* High-resolution product images
* Thumbnail navigation
* Product specifications
* Feature details
* Quantity selection
* Stock limits

### Shopping Cart

The cart is implemented as a slide-over drawer, so customers can review their items without navigating away from the store.

Cart functionality includes:

* Increase or decrease item quantities
* Remove items
* Automatic subtotal calculation
* Free express shipping progress
* Promo code support
* Persistent cart data using `localStorage`

Orders above **$150** qualify for free express shipping.

The following coupon can be used for testing:

```text
DISCOUNT10
```

It applies a **10% discount**.

### Checkout and Orders

Checkout is handled through a multi-step flow with address validation.

The available payment methods are:

* Credit Card (mock payment)
* Cash on Delivery

When an order is submitted, it is processed on the server and stored in the SQLite database using an atomic transaction.

After checkout, the customer can view, print, or download a receipt containing the order number and tracking information.

### Authentication

Customers can create an account and sign in using their email and password.

Authentication includes:

* User registration
* User login
* Password hashing with `bcryptjs`
* JWT-based authentication
* Authenticated profile information
* Generated user avatars
* Order history

The **My Orders** section allows authenticated users to review their previous orders.

### UI and Responsive Design

The interface uses a dark theme with glassmorphism-based components.

The frontend includes:

* `backdrop-filter: blur(16px)` effects
* CSS keyframe animations
* Toast notifications
* Animated badges
* Interactive UI elements
* Responsive layouts for desktop, tablet, and mobile screens

---

## Tech Stack

### Backend

* Node.js
* Express.js

### Database

* SQLite
* `better-sqlite3`

SQLite keeps the application simple to run locally without requiring a separate database server. The database also supports atomic transactions for order processing.

### Authentication

* JWT (JSON Web Tokens)
* `bcryptjs`

### Frontend

* HTML5
* CSS3
* Vanilla JavaScript
* Modular ES modules

### UI

* Remix Icons
* Google Fonts
* Plus Jakarta Sans

---

## Getting Started

### 1. Install Dependencies

From the project directory, install the required packages:

```bash
npm install
```

### 2. Start the Server

Run the application with:

```bash
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

### 3. Open the Application

Once the server is running, open:

```text
http://localhost:3000
```

---

## REST API

### Products

#### Get Products

```http
GET /api/products
```

Returns the available products.

Optional query parameters:

```text
?category=...
&search=...
&sort=...
```

#### Get Categories

```http
GET /api/products/categories
```

Returns the available product categories along with their product counts.

#### Get Product

```http
GET /api/products/:id
```

Returns detailed information about a product, including related products.

---

### Authentication

#### Register

```http
POST /api/auth/register
```

Creates a new customer account.

Request body:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "password": "password"
}
```

#### Login

```http
POST /api/auth/login
```

Authenticates a customer and returns a JWT token.

Request body:

```json
{
  "email": "customer@example.com",
  "password": "password"
}
```

#### Current User

```http
GET /api/auth/me
```

Returns the profile of the currently authenticated customer.

---

### Orders

#### Create Order

```http
POST /api/orders
```

Submits a new order.

The request includes information such as:

```text
customerName
customerEmail
shippingAddress
items
...
```

Orders are processed and stored on the server.

#### My Orders

```http
GET /api/orders/my-orders
```

Returns the order history for the authenticated customer.

#### Order Details

```http
GET /api/orders/:orderNumber
```

Returns the receipt and details for a specific order.

---

## Project Notes

NOVA is designed to run locally with minimal setup. The backend, database, authentication, product catalog, cart, checkout, and order management are all included in the application.

The project uses Vanilla JavaScript on the frontend rather than a frontend framework, keeping the client-side implementation relatively lightweight while still providing the main functionality expected from a small e-commerce application.
