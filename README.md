# Tony's Market

Modern ecommerce storefront for premium grocery shopping, built with advanced HTML5, CSS3, and vanilla JavaScript.

## Overview

Tony's Market is a high-level front-end ecommerce project focused on:
- premium visual design
- responsive UI/UX
- dynamic product catalog
- interactive cart
- full checkout flow with order confirmation

## Features

- Trend-forward responsive landing page
- Online product images with category filters and search
- Dynamic product rendering from JSON data
- Cart panel with quantity controls and live totals
- Checkout page with:
  - contact and delivery address form
  - payment mode selection (Card, UPI, Cash on Delivery)
  - order summary and confirmation state
- Local storage handoff from cart to checkout

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6+)

## Project Structure

Tony-s-Market/
- index.html
- style.css
- app.js
- checkout.html
- checkout.css
- checkout.js
- data/
  - products.json
  - products.js
- assets/
  - images/

## How To Run

Option 1: Open directly
- Open index.html in your browser.
- The site still works using the JS data fallback if JSON fetch is blocked by file protocol.

Option 2: Use a local server (recommended)
- VS Code Live Server extension, or
- any static server (for example, python -m http.server)

Then open index.html through the local server URL.

## Checkout Flow

1. Add products to cart on the home page.
2. Click Secure checkout in the cart panel.
3. Fill customer, address, and payment details.
4. Place order to view confirmation.

## Repository

Remote: https://github.com/Tony-chauhan/Tony-s-Market.git

## Author

Tony Chauhan
