# Capstone 2 VaulTech Overview

## Application Name: VaulTech
## Team Members:
  - Joe Calpito (@calpito.jp)
  - Seth Cruzat (@sethscruzat)
  
## User Credentials:
  - Admin User
    - email: admin@email.com
    - password: admin123
  - Dummy Customer
    - email: customer@mail.com
    - password: customer1234

## Features

### Features by Joe Calpito
**Server** (`index.js`)
- Express app setup, CORS, `/users`, `/products`, and `/cart` routes, server listen

**Config** (`.env`)
- Environment variables (`PORT`, `JWT_SECRET_KEY`, database URI, and related secrets)

**Models** (`models/Product.js`)
- Product schema (`name`, `description`, `price`, `isActive`, `createdOn`)

**Models** (`models/Cart.js`)
- Cart schema (`userId`, `cartItems`, `totalPrice`, `orderedOn`)

**Routes** (`routes/user.js`)
- `GET /users/details` — get authenticated user profile
- `PATCH /users/update-password` — update password
- `PATCH /users/:id/set-as-admin` — set user as admin (admin only)

**Routes** (`routes/product.js`)
- `GET /products/all` — retrieve all products (admin only)
- `GET /products/active` — retrieve all active products
- `GET /products/:productId` — retrieve single product

**Routes** (`routes/cart.js`)
- `GET /cart/get-cart` — get user cart
- `PATCH /cart/update-cart-quantity` — update product quantity in cart

**Routes** (`routes/orders.js`)
- `POST /orders/create-order` - create order

**Controllers** (`controllers/user.js`)
- `getProfile`
- `updatePassword`
- `setAsAdmin`

**Controllers** (`controllers/product.js`)
- `getAllProducts`
- `getAllActiveProducts`
- `getProduct`

**Controllers** (`controllers/cart.js`)
- `getUserCart`
- `changeProductQuantity`
- `removeProductFromCart`

**Controllers** (`controllers/orders.js`)
- `createOrder`

**Email Authenticate**
-`Stretch goal - google email verify`

### Features by Seth Cruzat
**Models** (`models/User.js`)
- User schema (`firstName`, `lastName`, `email`, `mobileNo`, `password`, `isAdmin`)

**Local setup**
- Fixed project files so the app runs locally (including MongoDB connection)

**Auth** (`auth.js`)
- `createAccessToken` — sign JWT with user `id`, `email`, `isAdmin`
- `verify` — validate Bearer token and attach `req.user`
- `verifyAdmin` — restrict route to admin users
- `errorHandler` — Express error middleware (`app.use(errorHandler)`); controllers use `.catch(next)`

**Routes** (`routes/user.js`)
- `POST /users/register` — register a new user
- `POST /users/login` — login and return access token

**Routes** (`routes/product.js`)
- `POST /products` — create product (admin only)
- `PATCH /products/:productId/update` — update product details (admin only)
- `PATCH /products/:productId/archive` — archive product (admin only)
- `PATCH /products/:productId/activate` — activate product (admin only)

**Routes** (`routes/cart.js`)
- `POST /cart/add-to-cart` — add product to cart

**Routes** (`routes/orders.js`)
- `GET orders/get-orders` - get orders of user
- `GET /orders/get-all` - get all orders (admin only)

**Controllers** (`controllers/user.js`)
- `registerUser`
- `loginUser`

**Controllers** (`controllers/product.js`)
- `createProduct`
- `updateProduct`
- `archiveProduct`
- `activateProduct`

**Controllers** (`controllers/cart.js`)
- `addToCart`
- `clearCart`

**Controllers** (`controllers/orders.js`)
- `getOrders`
- `getAllOrders`

**Email Authenticate**
-`Stretch goal - User Email Verify`