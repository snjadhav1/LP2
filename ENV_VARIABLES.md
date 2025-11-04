# 🔐 Environment Variables Reference

## Required Environment Variables

All sensitive configuration is now managed through environment variables for security and portability.

## 📋 Complete List

### Flask Configuration

| Variable | Description | Local Development | Production (Render) | Required |
|----------|-------------|-------------------|---------------------|----------|
| `SECRET_KEY` | Flask session secret key | Any random string | Generate secure key | ✅ Yes |
| `FLASK_ENV` | Environment mode | `development` | `production` | ✅ Yes |
| `DEBUG` | Enable debug mode | `True` | `False` | ✅ Yes |
| `PORT` | Server port | `5000` | `10000` (Render default) | ❌ No |

### Database Configuration

| Variable | Description | Local Development | Production (Render) | Required |
|----------|-------------|-------------------|---------------------|----------|
| `DB_HOST` | MySQL server hostname | `localhost` | Your cloud DB host | ✅ Yes |
| `DB_USER` | Database username | `root` | Your DB username | ✅ Yes |
| `DB_PASSWORD` | Database password | `root` | Your DB password | ✅ Yes |
| `DB_NAME` | Database name | `LP2` | `LP2` | ✅ Yes |
| `DB_PORT` | MySQL port | `3306` | `3306` | ✅ Yes |

### Optional Configuration

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `ADMIN_EMAIL` | Default admin email | `admin@digitalliteracy.com` | ❌ No |
| `ADMIN_PASSWORD` | Default admin password | `admin123` | ❌ No |

---

## 🔧 Setup Instructions

### Local Development

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file:**
   ```bash
   # Use any text editor
   notepad .env
   ```

3. **Set local values:**
   ```env
   SECRET_KEY=my-local-secret-key
   FLASK_ENV=development
   DEBUG=True
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=root
   DB_NAME=LP2
   DB_PORT=3306
   ```

4. **Never commit `.env`:**
   - Already in `.gitignore` ✅
   - Contains sensitive data 🔒

---

### Production (Render)

1. **Go to Render Dashboard**

2. **Select your Web Service**

3. **Click "Environment" tab**

4. **Add each variable:**

   Click "Add Environment Variable" for each:

   ```
   Key: SECRET_KEY
   Value: [Generate using command below]
   ```

   ```
   Key: FLASK_ENV
   Value: production
   ```

   ```
   Key: DEBUG
   Value: False
   ```

   ```
   Key: DB_HOST
   Value: [Your MySQL host from PlanetScale/Railway]
   ```

   ```
   Key: DB_USER
   Value: [Your database username]
   ```

   ```
   Key: DB_PASSWORD
   Value: [Your database password]
   ```

   ```
   Key: DB_NAME
   Value: LP2
   ```

   ```
   Key: DB_PORT
   Value: 3306
   ```

5. **Save and Deploy**

---

## 🔑 Generating Secure SECRET_KEY

### Method 1: Python (Recommended)

```python
import secrets
print(secrets.token_urlsafe(32))
```

Output example: `aB3dE5fG7hI9jK1lM3nO5pQ7rS9tU1vW3xY5zA7bC9`

### Method 2: Online Tool

Visit: https://randomkeygen.com/

Use the "Fort Knox Passwords" section

### Method 3: Command Line (Linux/Mac)

```bash
openssl rand -base64 32
```

### Method 4: PowerShell (Windows)

```powershell
[System.Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

---

## 🗄️ Database Providers

### Option 1: PlanetScale (Recommended)

**Free Tier:** 5GB storage, 1 billion reads/month

1. Sign up: https://planetscale.com
2. Create database: `LP2`
3. Get connection details:
   - Host: `aws.connect.psdb.cloud`
   - Username: Generated
   - Password: Generated
   - Port: `3306`

**Pros:**
- ✅ Free tier
- ✅ Serverless (auto-scaling)
- ✅ Built-in backups
- ✅ Easy to use

### Option 2: Railway

**Free Tier:** $5 credit/month

1. Sign up: https://railway.app
2. Create MySQL database
3. Get connection details from dashboard

**Pros:**
- ✅ Simple setup
- ✅ Good free tier
- ✅ Multiple databases

### Option 3: AWS RDS

**Paid:** Starts ~$15/month

**Pros:**
- ✅ Professional grade
- ✅ High availability
- ✅ Auto backups

**Cons:**
- ❌ No free tier
- ❌ More complex setup

### Option 4: Azure Database for MySQL

**Paid:** Starts ~$10/month

Similar to AWS RDS

---

## ✅ Verification Checklist

### Before Deployment:

- [ ] `.env` file created locally
- [ ] All variables set in `.env`
- [ ] Application runs locally
- [ ] Database connection works
- [ ] `.env` in `.gitignore` (already done ✅)
- [ ] Code pushed to GitHub

### After Deployment:

- [ ] All environment variables added in Render
- [ ] `SECRET_KEY` is secure (32+ characters)
- [ ] `DEBUG` set to `False`
- [ ] Database credentials correct
- [ ] Application deployed successfully
- [ ] Can access website
- [ ] Database connection works
- [ ] Admin login works

---

## 🐛 Troubleshooting

### Error: "No module named 'dotenv'"

**Solution:**
```bash
pip install python-dotenv
```

### Error: "Database connection failed"

**Checklist:**
- [ ] `DB_HOST` is correct
- [ ] `DB_USER` is correct
- [ ] `DB_PASSWORD` is correct
- [ ] `DB_NAME` exists (`LP2`)
- [ ] `DB_PORT` is `3306`
- [ ] Database allows external connections

**Test connection:**
```python
from app import get_db_connection
conn = get_db_connection()
print(conn)
```

### Error: "SECRET_KEY not found"

**Solution:**
1. Check `.env` file exists
2. Check `SECRET_KEY` is set
3. Restart application

### Production: Variables not loading

**Solution:**
1. Go to Render Dashboard
2. Check "Environment" tab
3. Verify all variables are set
4. Click "Manual Deploy" to redeploy

---

## 📝 Example Files

### `.env` (Local Development)

```env
# Flask Configuration
SECRET_KEY=local-development-secret-key-change-in-production
FLASK_ENV=development
DEBUG=True

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=LP2
DB_PORT=3306

# Server
PORT=5000
```

### `.env.example` (Template)

```env
# Flask Configuration
FLASK_APP=app.py
FLASK_ENV=production
SECRET_KEY=your-secret-key-change-this-to-random-string

# Database Configuration (MySQL)
DB_HOST=your-database-host.render.com
DB_USER=your-database-username
DB_PASSWORD=your-database-password
DB_NAME=LP2
DB_PORT=3306

# Server Configuration
PORT=5000
DEBUG=False

# Admin Credentials (Optional)
ADMIN_EMAIL=admin@digitalliteracy.com
ADMIN_PASSWORD=admin123
```

---

## 🔒 Security Best Practices

1. **Never commit `.env`**
   - Already in `.gitignore` ✅
   - Contains sensitive data

2. **Use strong SECRET_KEY**
   - Minimum 32 characters
   - Random characters
   - Mix of letters, numbers, symbols

3. **Rotate credentials**
   - Change after deployment
   - Change if exposed
   - Regular updates

4. **Use different keys per environment**
   - Development key
   - Production key
   - Never reuse

5. **Limit database access**
   - Whitelist IPs if possible
   - Use SSL/TLS
   - Strong passwords

---

## 📚 Related Documentation

- **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Complete deployment instructions
- **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Step-by-step checklist
- **[README.md](README.md)** - Project overview

---

## 🆘 Need Help?

### Resources:
- **Environment Variables in Flask:** https://flask.palletsprojects.com/en/3.0.x/config/
- **python-dotenv Documentation:** https://github.com/theskumar/python-dotenv
- **Render Environment Variables:** https://render.com/docs/environment-variables

### Support:
- Check [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- Review [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
- Open GitHub issue

---

**Last Updated:** November 4, 2025
