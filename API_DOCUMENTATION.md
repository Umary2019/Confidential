# API Documentation

## Computer Business Center Management System - REST API

Base URL: `http://localhost:5000/api`

All endpoints (except authentication) require a valid JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "admin@businesscenter.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@businesscenter.com",
    "role": "admin",
    "isActive": true
  }
}
```

### Register User (Admin Only)
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "staff",
  "phone": "+234-800-000-0000"
}
```

### Get Current User
```http
GET /api/auth/me
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@businesscenter.com",
    "role": "admin"
  }
}
```

### Update Password
```http
PUT /api/auth/update-password
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

---

## Services Endpoints

### Get All Services
```http
GET /api/services
GET /api/services?isActive=true
GET /api/services?category=printing
GET /api/services?search=printing
```

**Response:**
```json
{
  "success": true,
  "count": 15,
  "services": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Black & White Printing",
      "description": "Standard B&W printing",
      "price": 50,
      "unit": "page",
      "category": "printing",
      "isActive": true,
      "createdAt": "2026-02-13T10:00:00.000Z"
    }
  ]
}
```

### Get Single Service
```http
GET /api/services/:id
```

### Create Service (Admin Only)
```http
POST /api/services
```

**Request Body:**
```json
{
  "name": "Color Printing",
  "description": "High-quality color printing",
  "price": 100,
  "unit": "page",
  "category": "printing",
  "isActive": true
}
```

### Update Service (Admin Only)
```http
PUT /api/services/:id
```

**Request Body:**
```json
{
  "name": "Color Printing A4",
  "price": 120,
  "isActive": true
}
```

### Delete Service (Admin Only)
```http
DELETE /api/services/:id
```

---

## Transactions Endpoints

### Get All Transactions
```http
GET /api/transactions
GET /api/transactions?startDate=2026-02-01&endDate=2026-02-13
GET /api/transactions?paymentMethod=cash
GET /api/transactions?status=completed
GET /api/transactions?page=1&limit=50
```

**Response:**
```json
{
  "success": true,
  "count": 25,
  "total": 100,
  "page": 1,
  "pages": 4,
  "transactions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "transactionNumber": "TXN-20260213-0001",
      "items": [
        {
          "service": "507f...",
          "serviceName": "Black & White Printing",
          "quantity": 10,
          "pricePerUnit": 50,
          "amount": 500
        }
      ],
      "subtotal": 500,
      "discount": 0,
      "total": 500,
      "paymentMethod": "cash",
      "status": "completed",
      "createdBy": {
        "_id": "507f...",
        "name": "Staff Member"
      },
      "date": "2026-02-13T10:30:00.000Z"
    }
  ]
}
```

### Get Single Transaction
```http
GET /api/transactions/:id
```

### Create Transaction
```http
POST /api/transactions
```

**Request Body:**
```json
{
  "items": [
    {
      "service": "507f1f77bcf86cd799439011",
      "quantity": 10
    },
    {
      "service": "507f1f77bcf86cd799439012",
      "quantity": 5
    }
  ],
  "discount": 50,
  "discountType": "fixed",
  "paymentMethod": "cash",
  "customerName": "John Doe",
  "customerPhone": "+234-800-000-0000",
  "notes": "Urgent order"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "transaction": {
    "_id": "507f1f77bcf86cd799439011",
    "transactionNumber": "TXN-20260213-0001",
    "items": [...],
    "subtotal": 1000,
    "discount": 50,
    "total": 950,
    "paymentMethod": "cash",
    "status": "completed"
  }
}
```

### Get Today's Transactions
```http
GET /api/transactions/today
```

### Delete Transaction (Admin Only)
```http
DELETE /api/transactions/:id
```

---

## Reports Endpoints

### Get Summary
```http
GET /api/reports/summary
GET /api/reports/summary?startDate=2026-02-01&endDate=2026-02-13
```

**Response:**
```json
{
  "success": true,
  "summary": {
    "period": {
      "start": "2026-02-01T00:00:00.000Z",
      "end": "2026-02-13T23:59:59.999Z"
    },
    "totalTransactions": 150,
    "totalRevenue": 75000,
    "totalServices": 450,
    "averageTransaction": 500,
    "todayRevenue": 5000,
    "monthlyRevenue": 75000,
    "paymentMethods": {
      "cash": 50000,
      "transfer": 20000,
      "card": 5000
    },
    "topServices": [
      {
        "name": "Black & White Printing",
        "count": 1000,
        "revenue": 50000
      }
    ]
  }
}
```

### Get Daily Report
```http
GET /api/reports/daily
GET /api/reports/daily?date=2026-02-13
```

### Get Revenue Trends
```http
GET /api/reports/trends
GET /api/reports/trends?days=30
```

**Response:**
```json
{
  "success": true,
  "trends": [
    {
      "date": "2026-02-07",
      "revenue": 3500,
      "transactions": 12,
      "services": 45
    },
    {
      "date": "2026-02-08",
      "revenue": 4200,
      "transactions": 15,
      "services": 52
    }
  ]
}
```

### Export PDF Report
```http
GET /api/reports/export/pdf
GET /api/reports/export/pdf?startDate=2026-02-01&endDate=2026-02-13
```

Returns a PDF file (application/pdf)

### Export CSV Report
```http
GET /api/reports/export/csv
GET /api/reports/export/csv?startDate=2026-02-01&endDate=2026-02-13
```

Returns a CSV file (text/csv)

### Get Transaction Receipt
```http
GET /api/reports/receipt/:transactionId
```

Returns a PDF receipt (application/pdf)

---

## Users Endpoints (Admin Only)

### Get All Users
```http
GET /api/users
GET /api/users?role=staff
GET /api/users?isActive=true
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Staff Member",
      "email": "staff@businesscenter.com",
      "role": "staff",
      "isActive": true,
      "phone": "+234-800-000-0001",
      "lastLogin": "2026-02-13T09:00:00.000Z",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get Single User
```http
GET /api/users/:id
```

### Get User Statistics
```http
GET /api/users/stats/:id
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "user": {
      "name": "Staff Member",
      "email": "staff@businesscenter.com",
      "role": "staff"
    },
    "allTime": {
      "totalTransactions": 250,
      "totalRevenue": 125000
    },
    "today": {
      "transactions": 10,
      "revenue": 5000
    }
  }
}
```

### Update User
```http
PUT /api/users/:id
```

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "role": "admin",
  "isActive": false,
  "phone": "+234-800-000-0002"
}
```

### Delete User
```http
DELETE /api/users/:id
```

---

## Settings Endpoints

### Get Settings
```http
GET /api/settings
```

**Response:**
```json
{
  "success": true,
  "settings": {
    "_id": "507f1f77bcf86cd799439011",
    "businessName": "Computer Business Center",
    "businessEmail": "contact@businesscenter.com",
    "businessPhone": "+234-XXX-XXX-XXXX",
    "businessAddress": "123 Business Street, City",
    "currency": "₦",
    "currencyCode": "NGN",
    "taxRate": 0,
    "receiptFooter": "Thank you for your patronage!",
    "socialMedia": {
      "whatsapp": "+234XXXXXXXXXX",
      "facebook": "businesscenter",
      "twitter": "@businesscenter",
      "instagram": "@businesscenter"
    },
    "theme": {
      "primaryColor": "#3B82F6",
      "secondaryColor": "#10B981"
    },
    "features": {
      "enableCustomerInfo": true,
      "enableDiscount": true,
      "printReceipt": true
    }
  }
}
```

### Update Settings (Admin Only)
```http
PUT /api/settings
```

**Request Body:**
```json
{
  "businessName": "New Business Name",
  "businessEmail": "newemail@example.com",
  "currency": "$",
  "currencyCode": "USD",
  "receiptFooter": "Thank you! Come again."
}
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

The API is rate-limited to 100 requests per 15 minutes per IP address.

---

## Authentication Header Example

```javascript
// JavaScript/Axios example
const config = {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
};

axios.get('/api/services', config);
```

```bash
# cURL example
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     http://localhost:5000/api/services
```

---

## Pagination

Endpoints that return lists support pagination:

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 50)

**Example:**
```http
GET /api/transactions?page=2&limit=25
```

---

For more information, visit the main [README.md](README.md) file.
