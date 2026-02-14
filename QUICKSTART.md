# 🚀 Quick Start Guide

## Computer Business Center Management System

This guide will help you set up and run the application in just a few minutes.

---

## ⚡ Prerequisites

Make sure you have these installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v5 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager

---

## 📦 Installation Steps

### 1. Navigate to Project Directory
```bash
cd "/home/umary2019/Desktop/Confidential"
```

### 2. Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env file and configure your settings
# At minimum, set:
# - MONGODB_URI (default: mongodb://localhost:27017/business-center)
# - JWT_SECRET (use a strong random string)

# Seed the database with sample data
npm run seed
```

### 3. Setup Frontend

```bash
# Navigate to frontend folder (from project root)
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# No changes needed if backend runs on port 5000
```

---

## 🎯 Running the Application

### Option 1: Run Both Servers (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will start on: `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will start on: `http://localhost:5173`

### Option 2: Production Build

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

---

## 🔑 Default Login Credentials

After running `npm run seed` in the backend:

### Admin Account
```
Email: admin@businesscenter.com
Password: admin123
```

### Staff Account
```
Email: staff@businesscenter.com
Password: staff123
```

⚠️ **Important:** Change these passwords immediately after first login!

---

## 🌐 Access Points

- **Frontend (User Interface):** http://localhost:5173
- **Backend API:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

---

## 📱 First Steps After Login

### For Admin:
1. ✅ Change your password (Top right menu → Update Password)
2. ✅ Update business settings (Settings page)
3. ✅ Review and customize services (Services page)
4. ✅ Create staff accounts (Users page)
5. ✅ Start creating transactions (Billing page)

### For Staff:
1. ✅ Change your password
2. ✅ Familiarize with services (Services page)
3. ✅ Create transactions (Billing page)
4. ✅ View transaction history (Transactions page)
5. ✅ Generate reports (Reports page)

---

## 🎨 Key Features Overview

### 1. **Smart Billing System**
- Select multiple services
- Auto-calculate totals
- Apply discounts (fixed or percentage)
- Multiple payment methods

### 2. **Transaction Management**
- Complete transaction history
- Filter by date, payment method, status
- Download receipts (PDF)
- Admin can delete transactions

### 3. **Reports & Analytics**
- Dashboard with key metrics
- Revenue trends (charts)
- Top services analysis
- Export to PDF/CSV
- Custom date ranges

### 4. **User Management** (Admin Only)
- Create staff accounts
- Activate/deactivate users
- Role-based access control
- Track user activity

### 5. **Services Management** (Admin Only)
- Add/edit/delete services
- Set pricing per unit
- Categorize services
- Enable/disable services

### 6. **Settings** (Admin Only)
- Business information
- Currency configuration
- Receipt customization
- Social media links

---

## 🔧 Troubleshooting

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
# On Linux:
sudo systemctl start mongod
# On macOS:
brew services start mongodb-community
# On Windows: Start MongoDB service from Services
```

### Port Already in Use
```bash
# Change port in .env file
# Backend: PORT=5001
# Frontend: Update in vite.config.js
```

### Dependencies Installation Failed
```bash
# Clear npm cache
npm cache clean --force
# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 API Endpoints Quick Reference

### Authentication
- POST `/api/auth/login` - Login
- POST `/api/auth/register` - Register (Admin)
- GET `/api/auth/me` - Get current user

### Services
- GET `/api/services` - Get all services
- POST `/api/services` - Create service (Admin)
- PUT `/api/services/:id` - Update service (Admin)
- DELETE `/api/services/:id` - Delete service (Admin)

### Transactions
- GET `/api/transactions` - Get all transactions
- POST `/api/transactions` - Create transaction
- GET `/api/transactions/:id` - Get single transaction
- DELETE `/api/transactions/:id` - Delete (Admin)

### Reports
- GET `/api/reports/summary` - Get summary
- GET `/api/reports/export/pdf` - Export PDF
- GET `/api/reports/export/csv` - Export CSV
- GET `/api/reports/receipt/:id` - Download receipt

### Users (Admin Only)
- GET `/api/users` - Get all users
- PUT `/api/users/:id` - Update user
- DELETE `/api/users/:id` - Delete user

### Settings (Admin Only)
- GET `/api/settings` - Get settings
- PUT `/api/settings` - Update settings

---

## 🆘 Need Help?

1. Check the main README.md for detailed documentation
2. Review error messages in console/terminal
3. Ensure MongoDB is running
4. Verify all environment variables are set correctly
5. Check that ports 5000 and 5173 are available

---

## 🎓 Learning Resources

### Technologies Used:
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Frontend:** React 18, Vite, Tailwind CSS
- **Authentication:** JWT (JSON Web Tokens)
- **Charts:** Recharts
- **PDF Generation:** PDFKit
- **CSV Export:** csv-writer

---

## ✅ Quick Checklist

Before starting, make sure:
- [ ] Node.js is installed (`node --version`)
- [ ] MongoDB is installed and running (`mongod --version`)
- [ ] Backend .env file is configured
- [ ] Backend dependencies are installed
- [ ] Frontend dependencies are installed
- [ ] Database is seeded with initial data
- [ ] Both servers are running

---

**🎉 Enjoy your Computer Business Center Management System!**

Built with ❤️ for the business community
