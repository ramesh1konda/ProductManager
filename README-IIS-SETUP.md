# Product Manager - IIS Deployment Guide

Complete guide for deploying the Product Manager application on Windows 11 with IIS.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Installation Steps](#installation-steps)
- [Manual Configuration](#manual-configuration-if-setup-script-fails)
- [Troubleshooting](#troubleshooting)
- [Updating the Application](#updating-the-application)
- [Security Best Practices](#security-best-practices)
- [Production Checklist](#production-checklist)

## Prerequisites

Before you begin, ensure you have:

1. **Windows 11** (Pro, Enterprise, or Education edition)
2. **Administrator access** to the system
3. **SQL Server** installed and accessible
4. **Node.js** (v18 or higher) - Download from https://nodejs.org/
5. **iisnode** - Download from https://github.com/azure/iisnode/releases

## Installation Steps

### Step 1: Install Node.js

1. Download Node.js LTS from https://nodejs.org/
2. Run the installer and follow the wizard
3. **Important**: Check the box to "Automatically install the necessary tools"
4. Verify installation by opening PowerShell and running:
   ```powershell
   node --version
   npm --version
   ```
   You should see version numbers like `v18.x.x` and `9.x.x`

### Step 2: Install iisnode

1. Visit https://github.com/azure/iisnode/releases
2. Download the appropriate version:
   - For Node.js 18+: `iisnode-full-v0.2.26-x64.msi`
3. Run the installer and follow the wizard
4. **Important**: Restart IIS after installation by opening PowerShell as Administrator and running:
   ```powershell
   iisreset
   ```

### Step 3: Extract the Application

1. Extract the `product-manager-iis.zip` to a permanent location like:
   ```
   C:\inetpub\product-manager\
   ```
2. **Important**: Do not place it in a temporary folder or your Downloads folder

### Step 4: Configure Database Connection

1. Navigate to the backend folder:
   ```
   C:\inetpub\product-manager\backend\
   ```
2. You'll find a file named `.env.example`
3. Copy this file and rename the copy to `.env` (remove the .example)
4. Edit `.env` with your SQL Server credentials:
   ```env
   DB_USER=your_sql_username
   DB_PASSWORD=your_sql_password
   DB_SERVER=localhost
   DB_DATABASE=your_database_name
   NODE_ENV=production
   ```

   **Common SQL Server configurations:**
   - For SQL Server Express: `DB_SERVER=localhost\SQLEXPRESS`
   - For Windows Authentication: Use your Windows username and leave password blank
   - For SQL Authentication: Use the SQL username and password you created

### Step 5: Run the Setup Script

1. Open PowerShell **as Administrator** (Right-click PowerShell → Run as Administrator)
2. Navigate to the application directory:
   ```powershell
   cd C:\inetpub\product-manager
   ```
3. Enable script execution (if you get an error about execution policy):
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```
4. Run the setup script:
   ```powershell
   .\setup-iis.ps1
   ```
5. Follow the on-screen instructions
6. The script will:
   - Install IIS features
   - Check Node.js and iisnode
   - Install dependencies
   - Build the frontend
   - Create IIS websites and app pools
   - Set proper permissions

### Step 6: Verify Installation

1. Open a web browser and navigate to:
   - **Frontend**: http://localhost
   - **Backend API Health Check**: http://localhost:5000/api/health

2. You should see:
   - **Frontend**: The Product Manager application interface
   - **Backend**: JSON response like:
     ```json
     {
       "status": "OK",
       "message": "Server is running",
       "environment": "production"
     }
     ```

3. If you see any errors, check the [Troubleshooting](#troubleshooting) section below

## Manual Configuration (If Setup Script Fails)

If the automated setup script encounters issues, follow these manual steps:

### Configure Backend API

1. Open IIS Manager (press Windows + R, type `inetmgr`, press Enter)

2. **Create Application Pool:**
   - Right-click "Application Pools" → "Add Application Pool"
   - Name: `ProductManagerBackend`
   - .NET CLR version: "No Managed Code"
   - Click OK

3. **Create Website:**
   - Right-click "Sites" → "Add Website"
   - Site name: `ProductManager-API`
   - Application pool: `ProductManagerBackend`
   - Physical path: `C:\inetpub\product-manager\backend`
   - Port: `5000`
   - Click OK

4. **Install Backend Dependencies:**
   ```powershell
   cd C:\inetpub\product-manager\backend
   npm install --production
   ```

### Configure Frontend

1. **Build Frontend:**
   ```powershell
   cd C:\inetpub\product-manager\frontend
   npm install
   npm run build
   ```

2. **Create Application Pool in IIS Manager:**
   - Name: `ProductManagerFrontend`
   - .NET CLR version: "v4.0"
   - Click OK

3. **Create Website:**
   - Site name: `ProductManager-Web`
   - Application pool: `ProductManagerFrontend`
   - Physical path: `C:\inetpub\product-manager\frontend\dist`
   - Port: `80`
   - Click OK

### Set Folder Permissions

1. Right-click the backend folder → Properties → Security
2. Click "Edit" → "Add"
3. Enter: `IIS AppPool\ProductManagerBackend`
4. Click "Check Names" → OK
5. Grant "Read & Execute" permissions
6. Click OK
7. Repeat for frontend/dist folder with `IIS AppPool\ProductManagerFrontend`

## Troubleshooting

### Issue: "Cannot GET /" or 404 errors

**Solution:**
1. Verify the `web.config` file exists in both backend and frontend/dist folders
2. Restart IIS:
   ```powershell
   iisreset
   ```
3. Check that the websites are started in IIS Manager

### Issue: "Module not found" errors

**Solution:**
1. Ensure Node.js is in the system PATH
2. Reinstall dependencies:
   ```powershell
   cd C:\inetpub\product-manager\backend
   npm install --production
   ```

### Issue: Cannot connect to SQL Server

**Solution:**
1. Verify SQL Server is running:
   - Open Services (services.msc)
   - Look for "SQL Server (MSSQLSERVER)" or "SQL Server (SQLEXPRESS)"
   - Ensure it's running

2. Check `.env` file credentials are correct

3. Test connection using SQL Server Management Studio

4. Ensure SQL Server allows TCP/IP connections:
   - Open SQL Server Configuration Manager
   - Navigate to SQL Server Network Configuration → Protocols
   - Enable TCP/IP

5. Check Windows Firewall allows SQL Server port (usually 1433):
   ```powershell
   New-NetFirewallRule -DisplayName "SQL Server" -Direction Inbound -Protocol TCP -LocalPort 1433 -Action Allow
   ```

### Issue: 500 Internal Server Error

**Solution:**
1. Enable detailed errors in `backend/web.config`:
   ```xml
   <iisnode devErrorsEnabled="true" loggingEnabled="true" />
   ```
2. Check logs in `backend\iisnode\` folder
3. Restart the application pool in IIS Manager
4. Check that Node.js path is correct in web.config

### Issue: CORS errors in browser console

**Solution:**
1. Verify the backend API is running on port 5000
2. Check browser console for the exact error
3. Test backend API directly: http://localhost:5000/api/health
4. Review CORS configuration in `backend/server.js`

### Issue: Frontend shows "Loading..." forever

**Solution:**
1. Open browser Developer Tools (F12)
2. Check Console tab for JavaScript errors
3. Check Network tab for failed API requests
4. Verify backend API is accessible
5. Clear browser cache and refresh

### Issue: Permission denied errors

**Solution:**
1. Verify IIS App Pool identities have Read & Execute permissions
2. Check that the app pools are running
3. Restart IIS:
   ```powershell
   iisreset
   ```

## Updating the Application

### Update Backend:
```powershell
cd C:\inetpub\product-manager\backend
# Pull latest code or copy new files
npm install --production
# Restart the app pool in IIS Manager
```

### Update Frontend:
```powershell
cd C:\inetpub\product-manager\frontend
# Pull latest code or copy new files
npm install
npm run build
# Copy web.config to dist if it's not there
copy public\web.config dist\web.config
# No restart needed - refresh browser
```

## Security Best Practices

1. **SSL/TLS**: Configure HTTPS in IIS for production use
   - Obtain an SSL certificate
   - Bind it to your website in IIS Manager
   - Update frontend API URL if needed

2. **Firewall**: Restrict access to ports 80 and 5000
   ```powershell
   # Allow only local access
   New-NetFirewallRule -DisplayName "ProductManager-Web" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow
   New-NetFirewallRule -DisplayName "ProductManager-API" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow
   ```

3. **Database**: Use SQL Server authentication with strong passwords
   - Minimum 12 characters
   - Mix of uppercase, lowercase, numbers, and symbols

4. **Permissions**: Grant minimum required permissions to app pools

5. **Backups**: Regularly backup your database and application files
   - Database: Use SQL Server backup tools
   - Files: Copy the entire product-manager folder

## Production Checklist

Before deploying to production:

- [ ] SSL certificate configured in IIS
- [ ] Strong database passwords set
- [ ] Error logging enabled and monitored
- [ ] Backup strategy implemented
- [ ] Firewall rules configured
- [ ] Application pool recycling configured (IIS Manager → App Pools → Advanced Settings)
- [ ] Health monitoring set up
- [ ] Database connection pooling optimized
- [ ] Test all CRUD operations (Create, Read, Update, Delete)
- [ ] Test with multiple users
- [ ] Document recovery procedures

## Application URLs

- **Frontend**: http://localhost
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health
- **Products API**: http://localhost:5000/api/products

## File Structure

```
C:\inetpub\product-manager\
├── backend\
│   ├── server.js              # Main backend server
│   ├── web.config             # IIS configuration for Node.js
│   ├── .env                   # Database credentials (create this)
│   ├── .env.example           # Example env file
│   ├── package.json           # Backend dependencies
│   ├── config\
│   │   └── database.js        # Database connection
│   ├── routes\
│   │   └── products.js        # API routes
│   └── node_modules\          # Backend dependencies (auto-created)
├── frontend\
│   ├── dist\                  # Built frontend (served by IIS)
│   │   ├── index.html
│   │   ├── bundle.*.js
│   │   └── web.config         # IIS configuration for SPA
│   ├── src\                   # Source code
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   ├── components\
│   │   │   ├── ProductList.js
│   │   │   ├── ProductForm.js
│   │   │   └── ProductFilter.js
│   │   └── services\
│   │       └── api.js
│   ├── public\
│   │   ├── index.html
│   │   └── web.config
│   ├── package.json           # Frontend dependencies
│   ├── webpack.config.js      # Build configuration
│   └── node_modules\          # Frontend dependencies (auto-created)
├── setup-iis.ps1              # Automated setup script
└── README-IIS-SETUP.md        # This file
```

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section above
2. Review IIS logs in Event Viewer (Windows Logs → Application)
3. Check application logs in `backend/iisnode/` folder
4. Verify all prerequisites are properly installed

## Common SQL Server Connection Strings

### SQL Server Express (Windows Authentication):
```env
DB_SERVER=localhost\SQLEXPRESS
DB_USER=your_windows_username
DB_PASSWORD=
DB_DATABASE=your_database_name
```

### SQL Server Express (SQL Authentication):
```env
DB_SERVER=localhost\SQLEXPRESS
DB_USER=sa
DB_PASSWORD=your_strong_password
DB_DATABASE=your_database_name
```

### SQL Server Standard (Named Instance):
```env
DB_SERVER=localhost\INSTANCENAME
DB_USER=your_sql_user
DB_PASSWORD=your_password
DB_DATABASE=your_database_name
```

### Remote SQL Server:
```env
DB_SERVER=192.168.1.100
DB_USER=your_sql_user
DB_PASSWORD=your_password
DB_DATABASE=your_database_name
```

## Additional Notes

- The setup script creates two websites: one for the frontend (port 80) and one for the backend API (port 5000)
- If port 80 or 5000 is already in use, you'll need to stop the conflicting service or use different ports
- The frontend automatically proxies API requests to the backend when deployed
- In development mode, the frontend runs on port 3000 and connects to backend on port 5000
- Both frontend and backend have separate application pools for better isolation and management

---

**Version**: 1.0.0
**Last Updated**: January 2026
**Author**: Product Manager Development Team
