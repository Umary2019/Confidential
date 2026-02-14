# 🔌 API Quick Reference - 51 Endpoints

## 🔑 Authentication
All endpoints require `Authorization: Bearer <JWT_TOKEN>` header except login/register.

---

## 📌 Advanced Authentication (9 endpoints)

### Password Reset
```
POST /api/auth/advanced/forgot-password
Body: { email }
Response: { message: "Reset link sent" }

POST /api/auth/advanced/reset-password
Body: { token, newPassword }
Response: { message: "Password reset successful" }
```

### Two-Factor Authentication
```
POST /api/auth/advanced/setup-2fa
Body: { method: "email|authenticator|sms" }
Response: { secret, qrCode } (if authenticator)

POST /api/auth/advanced/verify-2fa-setup
Body: { code, method }
Response: { backupCodes: [] }

POST /api/auth/advanced/send-2fa-code
Body: {}
Response: { message: "Code sent" }

POST /api/auth/advanced/verify-2fa-code
Body: { code }
Response: { token, sessionToken }

PUT /api/auth/advanced/disable-2fa
Response: { message: "2FA disabled" }
```

### Account Management
```
PUT /api/auth/advanced/update-password
Body: { oldPassword, newPassword }
Response: { message: "Password updated" }

POST /api/auth/advanced/remember-me
Body: {}
Response: { token, expiresIn: 2592000 }
```

---

## 👥 Customers (7 endpoints)

```
GET /api/customers
Query: { search, segment, page, limit }
Response: { customers: [], count, page, totalPages }

GET /api/customers/stats
Response: { 
  totalCustomers,
  activeCustomers,
  totalSpent,
  segmentBreakdown: {},
  topCustomers: []
}

GET /api/customers/:id
Response: { customer, transactionHistory }

POST /api/customers
Body: { name, phone, email, address, city, state, segment }
Response: { customer }

PUT /api/customers/:id
Body: { name, email, phone, ... }
Response: { customer }

PUT /api/customers/:id/loyalty
Body: { operation: "add|subtract|set", points }
Response: { customer, previousPoints, newPoints }

DELETE /api/customers/:id (Admin only)
Response: { message: "Customer deleted" }
```

---

## 📦 Inventory (7 endpoints)

```
GET /api/inventory
Query: { category, status, search, page, limit }
Response: { 
  items: [],
  stats: { totalItems, totalQuantity, totalValue, lowStockCount }
}

GET /api/inventory/:id
Response: { item }

GET /api/inventory/low-stock
Response: { items: [] }

POST /api/inventory
Body: { 
  name, 
  category, 
  quantity, 
  minStockLevel,
  costPerUnit,
  supplier,
  expiryDate
}
Response: { item }

PUT /api/inventory/:id
Body: { name, quantity, minStockLevel, ... }
Response: { item }

PUT /api/inventory/:id/adjust-stock
Body: { amount, reason }
Response: { item, adjustment }

DELETE /api/inventory/:id
Response: { message: "Item deleted" }
```

---

## 📄 Invoices (7 endpoints)

```
GET /api/invoices
Query: { status, customer, startDate, endDate, page, limit }
Response: { invoices: [], count, page }

GET /api/invoices/stats
Response: { 
  byStatus: { draft, sent, paid, overdue, cancelled }
}

GET /api/invoices/:id
Response: { invoice, customer, transactionDetails }

POST /api/invoices
Body: {
  transaction,
  customerName,
  customerEmail,
  dueDate
}
Response: { invoice }

PUT /api/invoices/:id
Body: { status, notes, dueDate, ... }
Response: { invoice }

POST /api/invoices/:id/send
Body: { customerEmail }
Response: { message: "Invoice sent", invoice }

POST /api/invoices/:id/mark-paid
Body: { paymentMethod, paymentDate }
Response: { invoice }

DELETE /api/invoices/:id
Response: { message: "Invoice deleted" }
```

---

## 💰 Expenses (7 endpoints)

```
GET /api/expenses
Query: { category, status, startDate, endDate, page, limit }
Response: { 
  expenses: [],
  summary: { total, byStatus, byCategory }
}

GET /api/expenses/stats
Response: {
  totalExpenses,
  byCategory: {},
  byStatus: {},
  byMonth: []
}

GET /api/expenses/:id
Response: { expense, approver }

POST /api/expenses
Body: {
  title,
  category,
  amount,
  vendor,
  paymentMethod,
  expenseDate,
  notes
}
Response: { expense }

PUT /api/expenses/:id
Body: { title, amount, vendor, ... }
Response: { expense }

PUT /api/expenses/:id/approve
Body: { approvalNotes }
Response: { expense, approver }

PUT /api/expenses/:id/reject
Body: { rejectionReason }
Response: { expense }

DELETE /api/expenses/:id
Response: { message: "Expense deleted" }
```

---

## 💸 Refunds (7 endpoints)

```
GET /api/refunds
Query: { status, reason, startDate, endDate, page, limit }
Response: {
  refunds: [],
  summary: { total, approved, processed }
}

GET /api/refunds/:id
Response: { refund, transaction, customer }

POST /api/refunds
Body: {
  transaction,
  refundAmount,
  reason,
  refundMethod,
  notes
}
Response: { refund }

PUT /api/refunds/:id/approve
Body: { approvalNotes }
Response: { refund, approver }

PUT /api/refunds/:id/process
Body: {}
Response: { refund, processedAmount }

PUT /api/refunds/:id/reject
Body: { rejectionReason }
Response: { refund }

DELETE /api/refunds/:id
Response: { message: "Refund deleted" }
```

---

## 📊 Audit Logs (5 endpoints - Admin Only)

```
GET /api/audit-logs
Query: { action, entity, user, startDate, endDate, page, limit }
Response: { logs: [], count, page }

GET /api/audit-logs/:id
Response: { log, userData }

GET /api/audit-logs/user/:userId
Query: { page, limit }
Response: { logs: [], count }

GET /api/audit-logs/summary
Query: { days: 7 }
Response: {
  actionCounts: {},
  entityCounts: {},
  topUsers: []
}

GET /api/audit-logs/export/csv
Query: { startDate, endDate }
Response: CSV file download
```

---

## 🔍 Frontend API Service Usage

### Import Services
```javascript
import {
  advancedAuthAPI,
  customersAPI,
  inventoryAPI,
  invoicesAPI,
  expensesAPI,
  refundsAPI,
  auditLogsAPI
} from '@/services/api';
```

### Example: Get Customers
```javascript
try {
  const response = await customersAPI.getAll({ 
    search: 'John',
    segment: 'gold',
    page: 1,
    limit: 10
  });
  console.log(response.data.customers);
} catch (error) {
  console.error(error.response.data.message);
}
```

### Example: Create Customer
```javascript
const newCustomer = await customersAPI.create({
  name: 'Jane Smith',
  phone: '+234-800-000-0001',
  email: 'jane@example.com',
  address: '456 Oak Ave',
  segment: 'bronze'
});
```

### Example: Update Loyalty Points
```javascript
await customersAPI.updateLoyalty(customerId, {
  operation: 'add',  // 'add', 'subtract', or 'set'
  points: 100
});
```

### Example: Create Invoice
```javascript
await invoicesAPI.create({
  transaction: transactionId,
  customerName: 'John Doe',
  customerEmail: 'john@example.com',
  dueDate: new Date(Date.now() + 30*24*60*60*1000)
});
```

### Example: Approve Expense
```javascript
await expensesAPI.approve(expenseId, {
  approvalNotes: 'Approved for payment'
});
```

### Example: Process Refund
```javascript
await refundsAPI.process(refundId);
```

---

## 📋 Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

---

## 📝 Common Request/Response Patterns

### Error Response
```json
{
  "message": "Error description",
  "status": 400,
  "details": ["field error 1", "field error 2"]
}
```

### Success Response
```json
{
  "message": "Success message",
  "status": 200,
  "data": { /* endpoint-specific data */ }
}
```

### Paginated Response
```json
{
  "items": [],
  "count": 10,
  "page": 1,
  "totalPages": 5,
  "hasMore": true
}
```

---

## 🔐 Authentication Headers

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

// For API Keys (future)
X-API-Key: your-api-key-here
```

---

## 🧪 Testing with cURL

### Get all customers
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/customers
```

### Create a customer
```bash
curl -X POST http://localhost:5000/api/customers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+234-800-000-0000",
    "email": "john@example.com"
  }'
```

### Reset password
```bash
curl -X POST http://localhost:5000/api/auth/advanced/forgot-password \
  -H "Content-Type: application/json" \
  -d '{ "email": "user@example.com" }'
```

---

## ⚡ Rate Limits

- Default: 100 requests per 15 minutes per IP
- Auth endpoints: 5 requests per 15 minutes per IP
- Update operations: Standard limit

---

## 🌍 Environment Variables

### Backend (.env)
```
MONGO_URI=mongodb://localhost:27017/servicemanagement
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
NODE_ENV=development
PORT=5000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

---

## 📞 API Documentation Files

| File | Purpose |
|------|---------|
| This file | Quick endpoint reference |
| API_DOCUMENTATION.md | Comprehensive documentation |
| IMPLEMENTATION_GUIDE.md | Feature implementation details |
| NEXT_STEPS.md | Frontend implementation guide |

---

## 🎯 Common Workflows

### Customer Onboarding
1. `POST /api/customers` - Create customer
2. `PUT /api/customers/:id/loyalty` - Initialize loyalty points

### Invoice to Payment
1. `POST /api/invoices` - Create invoice
2. `POST /api/invoices/:id/send` - Send email
3. `POST /api/invoices/:id/mark-paid` - Mark as paid

### Expense Approval
1. `POST /api/expenses` - Create expense
2. `PUT /api/expenses/:id/approve` - Approve
3. Monitor in `GET /api/audit-logs`

### Refund Processing
1. `POST /api/refunds` - Create refund request
2. `PUT /api/refunds/:id/approve` - Approve
3. `PUT /api/refunds/:id/process` - Process payment

---

**Last Updated:** [Current Date]
**Total Endpoints:** 51
**Available Versions:** v1
