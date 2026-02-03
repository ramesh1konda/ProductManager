# Development Guide - F5 Debugging

## Quick Start: Press F5 to Debug

This project is configured for Visual Studio Code debugging. Simply press **F5** to start debugging!

## Debug Configurations Available

### 1. Launch Backend (Node.js) - Default
**Press F5** or select this from the debug dropdown

- Starts the backend API on port 5000
- Enables Node.js debugging
- Hot reload with `nodemon` (install separately)
- Breakpoints work in backend code
- Console output in VS Code

**Access**: http://localhost:5000/api/health

### 2. Launch Frontend (Webpack Dev Server)
**Select from debug dropdown, then press F5**

- Starts webpack dev server on port 3000
- Hot module replacement enabled
- Automatic browser refresh
- Source maps for debugging React code

**Access**: http://localhost:3000

### 3. Full Stack (Backend + Frontend) - Compound
**Select "Full Stack (Backend + Frontend)" from debug dropdown**

- Launches both backend and frontend simultaneously
- Both running with debugging enabled
- Frontend proxies API calls to backend
- Best for full-stack development

**Access**: 
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## First Time Setup

Before pressing F5 for the first time:

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

Or use VS Code Task (Ctrl+Shift+P → "Tasks: Run Task" → "Install All Dependencies")

### 2. Configure Database
Edit `backend/.env`:
```env
DB_SERVER=localhost\SQLEXPRESS
DB_DATABASE=YourDatabaseName
DB_USER=your_username
DB_PASSWORD=your_password
NODE_ENV=development
```

### 3. Optional: Install nodemon for auto-restart
```bash
cd backend
npm install --save-dev nodemon
```

Update `backend/package.json`:
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

## Using F5 Debugging

### Starting Debug Session

1. **Open VS Code** in the project folder
2. **Press F5** (or click the green play button in Debug panel)
3. Choose configuration if prompted
4. Backend starts on port 5000

### Setting Breakpoints

**Backend (Node.js)**:
- Click left of line numbers in any `.js` file in `backend/`
- Red dot appears
- Execution pauses when code hits breakpoint
- Inspect variables, call stack, etc.

**Frontend (React)**:
- Use Chrome DevTools (F12 in browser)
- Or use VS Code Chrome debugger extension

### Debug Controls

| Key | Action |
|-----|--------|
| **F5** | Start debugging / Continue |
| **F10** | Step Over |
| **F11** | Step Into |
| **Shift+F11** | Step Out |
| **Ctrl+Shift+F5** | Restart |
| **Shift+F5** | Stop |

## Development Workflow

### Option A: Full Stack Development
```bash
# Terminal 1 - Backend with auto-restart
cd backend
npm run dev  # Uses nodemon

# Terminal 2 - Frontend with hot reload
cd frontend
npm start
```

### Option B: VS Code Integrated (Recommended)
1. Press **F5**
2. Select "Full Stack (Backend + Frontend)"
3. Both start automatically
4. Debug both simultaneously

### Option C: Backend Only
1. Press **F5**
2. Use default "Launch Backend (Node.js)"
3. Test APIs with Postman or browser

## Testing the Application

### Backend API Endpoints
```bash
# Health check
curl http://localhost:5000/api/health

# Get all products
curl http://localhost:5000/api/products

# Get specific product
curl http://localhost:5000/api/products/21001303

# Create product (requires JSON body)
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{"CPI_IDLink_XRP":"TEST001","CPI_Description":"Test Product"}'
```

### Frontend
Open browser: http://localhost:3000

## Common Issues & Solutions

### Issue: "Cannot find module"
**Solution**: Install dependencies
```bash
npm install
```

### Issue: "Port 5000 already in use"
**Solutions**:
1. Stop other process using port 5000
2. Or change port in `.env`:
   ```env
   PORT=5001
   ```
3. Update frontend API URL in `src/services/api.js`

### Issue: "Cannot connect to database"
**Solution**: 
1. Verify SQL Server is running
2. Check `.env` credentials
3. Test connection with SQL Server Management Studio

### Issue: Frontend can't reach backend
**Solution**: 
- Backend must be running on port 5000
- Check `frontend/src/services/api.js` API_BASE_URL
- In development: `http://localhost:5000/api`

### Issue: Breakpoints not working
**Solution**:
1. Make sure you're using the debug configuration (F5), not just running node
2. Check source maps are enabled
3. Reload VS Code window (Ctrl+Shift+P → "Reload Window")

## Debugging Tips

### Backend Debugging
```javascript
// Add console.log for quick debugging
console.log('Variable value:', myVariable);

// Or use the debugger statement
debugger; // Execution will pause here when debugging

// View request details
console.log('Request body:', req.body);
console.log('Request params:', req.params);
```

### Frontend Debugging
```javascript
// Console logging
console.log('State:', formData);

// React DevTools (install Chrome extension)
// View component props and state

// Network tab in Chrome DevTools
// Monitor API calls and responses
```

### SQL Debugging
```javascript
// In backend/routes/products.js
// Log the SQL query
console.log('Executing query:', query);

// Log the result
console.log('Query result:', result.recordset);
```

## Environment Variables

Development uses `backend/.env`:
```env
# Database
DB_USER=dev_user
DB_PASSWORD=dev_password
DB_SERVER=localhost\SQLEXPRESS
DB_DATABASE=DevDatabase

# Environment
NODE_ENV=development

# Port (optional, defaults to 5000)
PORT=5000
```

## VS Code Extensions (Recommended)

Install these for better development experience:

1. **ESLint** - Code linting
2. **Prettier** - Code formatting
3. **ES7+ React/Redux/React-Native snippets** - React snippets
4. **SQL Server (mssql)** - SQL Server integration
5. **Path Intellisense** - Autocomplete file paths
6. **Auto Rename Tag** - Rename HTML tags

## Project Structure for Development

```
product-manager-iis/
├── .vscode/
│   ├── launch.json          # F5 debug configurations
│   ├── tasks.json           # Build tasks
│   └── settings.json        # Editor settings
├── backend/
│   ├── server.js            # Main entry (set breakpoints here)
│   ├── .env                 # Local dev configuration
│   ├── config/
│   │   └── database.js      # DB connection (debug here)
│   └── routes/
│       └── products.js      # API routes (debug here)
└── frontend/
    ├── src/
    │   ├── App.js           # Main React component
    │   ├── components/      # React components
    │   └── services/
    │       └── api.js       # API calls (check endpoints)
    └── webpack.config.js    # Build configuration
```

## Quick Commands

| Task | Command |
|------|---------|
| Start backend | `cd backend && npm start` |
| Start frontend | `cd frontend && npm start` |
| Install all deps | `npm install` in both folders |
| Build frontend | `cd frontend && npm run build` |
| Debug backend | **F5** in VS Code |
| View backend logs | Check VS Code Debug Console |

## Production vs Development

| Feature | Development | Production (IIS) |
|---------|-------------|------------------|
| Backend Port | 5000 | 5000 |
| Frontend Port | 3000 | 80 |
| Frontend Build | Live reload | Static files in dist/ |
| Backend | Node.js direct | iisnode |
| Hot Reload | Yes | No |
| Source Maps | Yes | Optional |
| NODE_ENV | development | production |

## Next Steps

1. **Press F5** to start backend
2. Open http://localhost:5000/api/health in browser
3. Set a breakpoint in `backend/server.js`
4. Refresh the browser - execution pauses at breakpoint
5. Inspect variables, step through code
6. Start building features!

## Switching Between Dev and Production

### Development (F5 Debugging)
```bash
# Use this for daily development
cd backend
npm run dev  # or press F5
```

### Production (IIS)
```bash
# Use this to test IIS deployment
.\setup-iis.ps1
# Access at http://localhost
```

---

**Happy Debugging! Press F5 to get started! 🚀**
