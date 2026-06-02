# Customer Admin Panel - WhatsApp Bot ERP

## Overview
This is the Customer Admin Panel for store owners and employees to manage their store operations through the WhatsApp Bot ERP system.

## Features

### 1. Dashboard
- **Overview Statistics**
  - Total Sales Today
  - Total Orders
  - Total Products
  - Active Customers

- **Quick Stats**
  - Revenue Chart
  - Sales by Category
  - Recent Invoices
  - Top Products

### 2. Inventory Management
- View all products
- Add new products
- Edit product details
- Update stock levels
- View stock history
- Set stock alerts
- Manage product categories

### 3. Invoice Management
- Create new invoices
- View invoice history
- Send invoices via WhatsApp
- Mark invoices as paid
- Print invoices
- Download invoice reports

### 4. Customer Management
- View all customers
- Add new customers
- Edit customer details
- View customer purchase history
- Set credit limits
- Manage customer groups

### 5. Reports
- Sales Reports
- Inventory Reports
- Customer Reports
- Revenue Analytics
- Tax Reports

### 6. Team Management
- Add team members
- Manage user roles
- View team activity
- Set permissions

### 7. Store Settings
- Store Information
- Tax Settings
- Payment Methods
- Notification Settings
- Bot Configuration

## Installation

```bash
cd whatsappbot-customer-admin
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Navigation.jsx
│   ├── Sidebar.jsx
│   ├── Dashboard/
│   ├── Products/
│   ├── Invoices/
│   ├── Customers/
│   ├── Reports/
│   ├── Team/
│   └── Settings/
├── pages/
├── services/
│   └── api.js
├── styles/
├── App.jsx
└── main.jsx
```

## Key Pages

- `/dashboard` - Main dashboard
- `/products` - Inventory management
- `/invoices` - Invoice management
- `/customers` - Customer management
- `/reports` - Reports and analytics
- `/team` - Team management
- `/settings` - Store settings

## API Integration

All API calls are made to the backend:
- Base URL: `http://localhost:5000/api`
- Authentication: JWT token in Authorization header

## User Roles

- **Owner**: Full access to all features
- **Manager**: Access to all features except team and settings
- **Employee**: Limited access to products and invoices
- **Cashier**: Can only create invoices and process payments
