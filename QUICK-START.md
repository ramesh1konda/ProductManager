# Product Manager - Quick Start Guide

## TL;DR - Get Running in 10 Minutes

### Prerequisites Check
- [ ] Windows 11 with Admin access
- [ ] Node.js installed (https://nodejs.org/)
- [ ] iisnode installed (https://github.com/azure/iisnode/releases)
- [ ] SQL Server running

### Quick Setup

1. **Extract Files**
   ```
   Extract to: C:\inetpub\product-manager\
   ```

2. **Configure Database**
   ```
   Edit: C:\inetpub\product-manager\backend\.env
   
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_SERVER=localhost
   DB_DATABASE=your_database
   ```

3. **Run Setup (As Administrator)**
   ```powershell
   cd C:\inetpub\product-manager
   .\setup-iis.ps1
   ```

4. **Access Application**
   ```
   Frontend: http://localhost
   API: http://localhost:5000/api/health
   ```

### If Something Goes Wrong

**Can't access the app?**
```powershell
iisreset
```

**500 Error?**
- Check `backend\.env` has correct database credentials
- Verify SQL Server is running
- Check logs in `backend\iisnode\` folder

**Can't run setup script?**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Manual Setup (If Script Fails)

1. Install backend dependencies:
   ```powershell
   cd C:\inetpub\product-manager\backend
   npm install --production
   ```

2. Build frontend:
   ```powershell
   cd C:\inetpub\product-manager\frontend
   npm install
   npm run build
   ```

3. Configure IIS manually (see README-IIS-SETUP.md)

### Common Issues

| Issue | Quick Fix |
|-------|-----------|
| "Node not found" | Add Node.js to PATH, restart PowerShell |
| "Cannot connect to SQL" | Check SQL Server service is running |
| "Permission denied" | Run PowerShell as Administrator |
| "Port already in use" | Stop other websites using port 80 or 5000 |

### Need More Help?

See the full guide: **README-IIS-SETUP.md**

### What Gets Created

- **Backend Website**: ProductManager-API (Port 5000)
- **Frontend Website**: ProductManager-Web (Port 80)
- **App Pools**: ProductManagerBackend, ProductManagerFrontend

### Key Files

| File | Purpose |
|------|---------|
| `backend\.env` | Database credentials |
| `backend\web.config` | IIS configuration for Node.js |
| `frontend\dist\web.config` | IIS configuration for React SPA |
| `setup-iis.ps1` | Automated setup script |

### Default Credentials

The app uses your SQL Server credentials from the `.env` file.
No default app credentials - connect with your database user.

### Next Steps After Installation

1. Create your first product
2. Test CRUD operations
3. Configure SSL for production (if needed)
4. Set up regular database backups

---

For detailed troubleshooting, see **README-IIS-SETUP.md**
