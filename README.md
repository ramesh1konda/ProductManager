# Product Manager

A React Native mobile application with SQL Server backend for managing product information (AMAL_Control_ProductInfo).

## Project Structure

```
ProductManager/
├── backend/               # Node.js Express API
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Error handling
│   │   ├── models/       # Data models
│   │   ├── routes/       # API routes
│   │   └── index.js      # Entry point
│   ├── .env.example      # Environment template
│   └── package.json
│
└── mobile/               # React Native (Expo) App
    ├── src/
    │   ├── components/   # Reusable components
    │   ├── navigation/   # Navigation setup
    │   ├── screens/      # App screens
    │   ├── services/     # API service
    │   └── types/        # TypeScript types
    ├── App.tsx           # Entry point
    └── package.json
```

## Backend Setup

### Prerequisites
- Node.js 18+
- SQL Server with the AMAL_Control_ProductInfo table

### Installation

```bash
cd backend
npm install
```

### Configuration

Copy `.env.example` to `.env` and configure:

```env
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=your_password
DB_NAME=ARMnet_Dev03A_Main
PORT=3000
```

### Run

```bash
# Development
npm run dev

# Production
npm start
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | Get all products (paginated) |
| GET | /api/products/:id | Get product by CPI_IDLink_XRP |
| GET | /api/products/auto/:cpiId | Get product by CPI_ID |
| POST | /api/products | Create new product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /health | Health check |

#### Query Parameters (GET /api/products)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 50)
- `search` - Search by description, internal name, or product type

## Mobile App Setup

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator / Expo Go app

### Installation

```bash
cd mobile
npm install
```

### Configuration

Update the API base URL in `src/services/api.ts`:

```typescript
// For Android emulator
const API_BASE_URL = 'http://10.0.2.2:3000/api';

// For iOS simulator
const API_BASE_URL = 'http://localhost:3000/api';

// For physical device (use your computer's IP)
const API_BASE_URL = 'http://192.168.1.x:3000/api';
```

### Run

```bash
# Start Expo
npm start

# Or directly
expo start
```

### Features

- View all products with search and pagination
- View detailed product information
- Create new products
- Edit existing products
- Delete products
- Pull-to-refresh functionality

## Database Schema

The application uses the `AMAL_Control_ProductInfo` table with the following key fields:

| Field | Type | Description |
|-------|------|-------------|
| CPI_IDLink_XRP | VARCHAR(40) | Primary Key |
| CPI_ID | INT | Auto-increment ID |
| CPI_Description | NVARCHAR(500) | Product description |
| CPI_ProductType | VARCHAR(50) | Product type |
| CPI_ProductClass | VARCHAR(50) | Product class |
| CPI_FeeApplicable | BIT | Fee applicable flag |
| CPI_FeeAmount | DECIMAL(18,2) | Fee amount |
| ... | ... | (100+ fields total) |

## Technologies Used

### Backend
- Node.js
- Express.js
- mssql (SQL Server driver)
- dotenv
- cors
- uuid

### Mobile
- React Native
- Expo
- TypeScript
- React Navigation
- Axios
