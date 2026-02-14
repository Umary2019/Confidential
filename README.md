# Computer Business Center Management System

A comprehensive, production-ready management system for computer business centers and cafés. Built to automate daily operations, record keeping, billing, and reporting.

## 🚀 Features

### Core Functionality
- **Modern Landing Page** - Professional public-facing website
- **Secure Authentication** - JWT-based with role management (Admin/Staff)
- **Real-time Dashboard** - Overview of daily operations and analytics
- **Services Management** - CRUD operations for business services
- **Smart Billing System** - Multi-service transactions with auto-calculation
- **Comprehensive Records** - Daily, weekly, monthly transaction history
- **Advanced Reports** - Export to PDF and CSV
- **User Management** - Staff account management (Admin only)
- **Settings Management** - Business configuration and customization

### Services Supported
- Printing (Black & White / Color)
- Photocopying
- Document Typing
- Scanning
- Lamination
- Internet Browsing
- Graphic Design
- Binding
- And more...

## 🏗️ Tech Stack

### Backend
- **Node.js** with **Express.js** - RESTful API
- **MongoDB** with **Mongoose** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **PDFKit** - PDF generation
- **csv-writer** - CSV export

### Frontend
- **React 18** with **Vite** - Modern build tool
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Axios** - API communication
- **React Hook Form** - Form management
- **date-fns** - Date manipulation

## 📁 Project Structure

```
├── backend/
│   ├── config/          # Configuration files
│   ├── models/          # MongoDB models
│   ├── controllers/     # Business logic
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Helper functions
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   ├── services/    # API services
│   │   ├── utils/       # Helper functions
│   │   └── App.jsx      # Main app component
│   └── public/          # Static assets
└── package.json
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd "/home/umary2019/Desktop/Confidential"
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Configure environment variables**

Create `.env` file in the `backend` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/business-center
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
NODE_ENV=development
```

5. **Start MongoDB**
```bash
# Make sure MongoDB is running
mongod
```

6. **Run the application**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

7. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs

### Default Admin Account
```
Email: admin@businesscenter.com
Password: admin123
```
**⚠️ Change this password immediately after first login!**

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user (Admin only)
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-password` - Update password

### Services Endpoints
- `GET /api/services` - Get all services
- `POST /api/services` - Create service (Admin only)
- `PUT /api/services/:id` - Update service (Admin only)
- `DELETE /api/services/:id` - Delete service (Admin only)

### Transactions Endpoints
- `GET /api/transactions` - Get all transactions (with filters)
- `POST /api/transactions` - Create transaction
- `GET /api/transactions/:id` - Get single transaction
- `DELETE /api/transactions/:id` - Delete transaction (Admin only)

### Reports Endpoints
- `GET /api/reports/summary` - Get summary statistics
- `GET /api/reports/daily` - Get daily report
- `GET /api/reports/export/pdf` - Export PDF report
- `GET /api/reports/export/csv` - Export CSV report

### Users Endpoints (Admin only)
- `GET /api/users` - Get all users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Settings Endpoints
- `GET /api/settings` - Get business settings
- `PUT /api/settings` - Update settings (Admin only)

## 🎯 Usage Guide

### For Staff Members
1. **Login** with your credentials
2. **Create Transaction**:
   - Navigate to Billing page
   - Select services from the list
   - Enter quantities
   - System automatically calculates total
   - Add discount if applicable
   - Select payment method
   - Save transaction
3. **View Records**: Access transaction history
4. **Generate Reports**: View and export reports

### For Administrators
All staff features plus:
- **Manage Services**: Add, edit, or remove services
- **User Management**: Create staff accounts
- **Settings**: Configure business details
- **Full Reports**: Access comprehensive analytics

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control (RBAC)
- Input validation and sanitization
- Protected API routes
- Secure HTTP headers
- CORS configuration

## 💡 Key Features Explained

### Smart Billing System
- Select multiple services in one transaction
- Real-time price calculation
- Automatic total computation
- Discount support
- Payment method tracking

### Comprehensive Reporting
- Daily, weekly, monthly summaries
- Service usage analytics
- Revenue tracking
- Export capabilities (PDF, CSV)
- Date range filtering

### Dashboard Analytics
- Today's total services
- Today's income
- Monthly income
- Most used services
- Recent transactions
- Visual charts and graphs

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev        # Development with nodemon
npm start          # Production
npm run seed       # Seed sample data
```

### Frontend Development
```bash
cd frontend
npm run dev        # Development server
npm run build      # Production build
npm run preview    # Preview production build
```

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment (e.g., Railway, Render, DigitalOcean)
1. Set environment variables
2. Ensure MongoDB connection string is configured
3. Build and start: `npm start`

### Frontend Deployment (e.g., Vercel, Netlify)
1. Build: `npm run build`
2. Deploy `dist` folder
3. Set API base URL environment variable

## 🤝 Contributing

This is a personal project for learning and business use. Feel free to fork and customize for your needs.

## 📄 License

MIT License - Feel free to use this project for your business.

## 👨‍💻 Developer

**Full-Stack Developer & Computer Science Student**

This system was built to solve real-world problems in computer business centers, improving efficiency, accuracy, and customer service.

### Contact
- 📧 Email: contact@businesscenter.com
- 📱 WhatsApp: +234-XXX-XXX-XXXX
- 🐙 GitHub: github.com/yourusername
- 💼 LinkedIn: linkedin.com/in/yourprofile

## 🎓 About

Built as a practical solution to automate daily operations in computer business centers. This system demonstrates:
- Full-stack development skills
- Database design and optimization
- RESTful API architecture
- Modern frontend development
- Security best practices
- Production-ready code quality

---

**Built with ❤️ for the computer business community**
