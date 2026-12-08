# InternCircle Project 05 — Forma Mini E-Commerce App

A responsive mini online shop built with HTML, CSS and vanilla JavaScript. Product data is stored in a JavaScript array, and the shopping cart supports quantity updates, removal, automatic totals, localStorage persistence and a demonstration checkout preview.

## Features

- Eight sample products defined as JavaScript objects.
- Dynamic product cards rendered from the products array.
- Category filters for Desk, Home and Carry.
- Add products to the cart, increase/decrease quantities and remove items.
- Live item count, line totals, subtotal, delivery fee and grand total.
- Delivery fee is ₹40 for non-empty carts below ₹500; free delivery for carts of ₹500 or more.
- Indian Rupee formatting using `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.
- Cart persists after page reload using `localStorage`.
- Checkout preview uses the HTML dialog element. It is a demo only; no payment is collected.
- Responsive layout for desktop, tablet and mobile.
- Friendly empty-cart state.

## Run locally

1. Extract the ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Open `index.html` with the Live Server extension.
4. Add products, change quantities, remove items, reload the page and test the checkout preview.

No API key or backend server is required.

## Project structure

- `index.html` — shop layout, cart area and checkout dialog.
- `style.css` — responsive styles and product artwork.
- `script.js` — product data, dynamic rendering, cart state, totals and checkout preview.

## How totals are calculated

The subtotal is calculated with `reduce()` by adding each product's price multiplied by its quantity. Delivery costs ₹40 when the subtotal is greater than ₹0 and below ₹500. Orders of ₹500 or more receive free delivery. The grand total is subtotal plus delivery.

## Before submitting

- Test adding at least two different products.
- Test increasing and decreasing quantities.
- Test removing an item and clearing the cart.
- Reload the page and confirm the cart is still saved.
- Test the checkout preview and confirm it clearly says no payment is taken.
- Check the layout on a phone-sized screen.
- Publish the app and source code, then submit both links to InternCircle.

## Learning topics

Review the `products` array, `renderProducts()`, `addToCart()`, `changeQuantity()`, `calculateTotals()` and `showCheckoutPreview()` functions to understand JavaScript objects, array methods, state management, DOM rendering and HTML dialog usage.
