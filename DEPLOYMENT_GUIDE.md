# 🚀 Render Deployment Guide - Digital Literacy Buddy

## 📋 Prerequisites

1. **GitHub Account** - Your code must be in a GitHub repository
2. **Render Account** - Sign up at [render.com](https://render.com)
3. **MySQL Database** - You'll need a MySQL database (Render, PlanetScale, or other)

---

## 🗄️ Step 1: Set Up MySQL Database

### Option A: Use Render PostgreSQL (Recommended - Free Tier Available)
**Note:** If you want to stick with MySQL, skip to Option B. For PostgreSQL, you'll need to modify your code.

### Option B: Use External MySQL Database

You can use:
- **PlanetScale** (Free tier available) - https://planetscale.com
- **Railway** (Free tier available) - https://railway.app
- **AWS RDS** (Paid)
- **Azure Database for MySQL** (Paid)

#### Using PlanetScale (Recommended for MySQL):

1. Sign up at https://planetscale.com
2. Create a new database named `LP2`
3. Get your connection details:
   - Host
   - Username
   - Password
   - Database name
   - Port (usually 3306)
4. Import your database schema:
   ```bash
   # Connect to PlanetScale CLI or use their web console
   # Run the database.sql file
   ```

---

## 📦 Step 2: Prepare Your Code

### 1. Push to GitHub

```bash
cd c:\Users\Asus\Downloads\LP2_new

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Digital Literacy Buddy"

# Add remote repository (replace with your GitHub repo URL)
git remote add origin https://github.com/yourusername/digital-literacy-buddy.git

# Push to GitHub
git push -u origin main
```

### 2. Files Already Created ✅

- ✅ `requirements.txt` - All Python dependencies
- ✅ `.env` - Local environment variables (NOT pushed to GitHub)
- ✅ `.env.example` - Template for environment variables
- ✅ `.gitignore` - Ignores sensitive files
- ✅ `Procfile` - Tells Render how to start your app
- ✅ `runtime.txt` - Specifies Python version
- ✅ `app.py` - Updated to use environment variables

---

## 🌐 Step 3: Deploy on Render

### 1. Create New Web Service

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Select your `digital-literacy-buddy` repository

### 2. Configure Web Service

**Build & Deploy Settings:**

| Setting | Value |
|---------|-------|
| **Name** | `digital-literacy-buddy` (or your choice) |
| **Environment** | `Python 3` |
| **Region** | Choose closest to you |
| **Branch** | `main` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `gunicorn app:app` |
| **Instance Type** | `Free` (or paid for better performance) |

### 3. Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these variables:

| Key | Value | Example |
|-----|-------|---------|
| `SECRET_KEY` | Generate a random string | `sKd9#mP2$vL8@qR4!nX7` |
| `FLASK_ENV` | `production` | `production` |
| `DEBUG` | `False` | `False` |
| `DB_HOST` | Your MySQL host | `aws.connect.psdb.cloud` |
| `DB_USER` | Your MySQL username | `your_username` |
| `DB_PASSWORD` | Your MySQL password | `pscale_pw_xxxxx` |
| `DB_NAME` | `LP2` | `LP2` |
| `DB_PORT` | `3306` | `3306` |

**To generate a SECRET_KEY:**
```python
import secrets
print(secrets.token_urlsafe(32))
```

### 4. Deploy

1. Click **"Create Web Service"**
2. Wait 5-10 minutes for deployment
3. Your app will be live at: `https://your-app-name.onrender.com`

---

## 🗃️ Step 4: Import Database Schema

### Using MySQL Workbench or Command Line:

```bash
# Connect to your database
mysql -h your-host -u your-username -p

# Select database
USE LP2;

# Import schema (copy contents from database.sql)
SOURCE c:/Users/Asus/Downloads/LP2_new/database.sql;
```

### Important Tables to Create:

1. `users` - User accounts
2. `events` - Events/workshops
3. `event_registrations` - User registrations
4. `help_requests` - Help requests
5. `messages` - Messages
6. `contact_messages` - Contact form submissions
7. `appointments` - Scheduled appointments
8. `ratings` - User ratings

---

## 🔐 Step 5: Create Admin User

After deployment, create the admin user manually in your database:

```sql
INSERT INTO users (name, email, mobile, role, password, created_at) 
VALUES (
    'Admin',
    'admin@digitalliteracy.com',
    '1234567890',
    'Admin',
    'scrypt:32768:8:1$your_hashed_password_here',
    NOW()
);
```

**To generate password hash:**
```python
from werkzeug.security import generate_password_hash
print(generate_password_hash('admin123'))
```

---

## ✅ Step 6: Test Your Deployment

### 1. Visit Your Website

```
https://your-app-name.onrender.com
```

### 2. Test Pages:

- ✅ Home: `/`
- ✅ About: `/about`
- ✅ Events: `/events`
- ✅ Contact: `/contact`
- ✅ Register: `/register_page`
- ✅ Admin Login: `/admin_login`

### 3. Test Admin Panel:

1. Go to `https://your-app-name.onrender.com/admin_login`
2. Login with:
   - Email: `admin@digitalliteracy.com`
   - Password: `admin123`
3. Test CRUD operations

---

## 🐛 Troubleshooting

### Issue: Application Error

**Check Render Logs:**
1. Go to Render Dashboard
2. Click your service
3. Click "Logs" tab
4. Look for error messages

**Common Issues:**

1. **Database Connection Failed**
   - Verify all DB_ environment variables are correct
   - Check if database allows external connections
   - Verify SSL settings if required

2. **Module Not Found**
   - Check `requirements.txt` is complete
   - Redeploy to reinstall dependencies

3. **Secret Key Error**
   - Ensure `SECRET_KEY` environment variable is set
   - Generate a new random key if needed

### Issue: Static Files Not Loading

Add to `app.py` if needed:
```python
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0
```

### Issue: Database Tables Not Found

1. Connect to your database
2. Run `database.sql` to create tables
3. Verify tables exist:
   ```sql
   SHOW TABLES;
   ```

---

## 🔄 Update Your Deployment

### Method 1: Auto-Deploy (Recommended)

1. Make changes to your code locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update feature X"
   git push
   ```
3. Render will automatically redeploy!

### Method 2: Manual Deploy

1. Go to Render Dashboard
2. Click your service
3. Click "Manual Deploy" → "Deploy latest commit"

---

## 📊 Monitor Your Application

### Render Dashboard Features:

- **Metrics** - CPU, Memory, Response time
- **Logs** - Real-time application logs
- **Events** - Deployment history
- **Shell** - Access terminal (paid plans)

### Enable Alerts:

1. Go to service settings
2. Add your email for deployment notifications
3. Set up health check endpoints

---

## 💰 Pricing

### Free Tier Includes:
- ✅ 750 hours/month
- ✅ 512 MB RAM
- ✅ Automatic SSL
- ✅ Custom domains
- ⚠️ Spins down after 15 min inactivity
- ⚠️ Slow cold starts

### Paid Plans (from $7/month):
- ✅ Always online
- ✅ More RAM/CPU
- ✅ Faster performance
- ✅ No cold starts

---

## 🔒 Security Best Practices

1. ✅ **Never commit `.env` file** (already in `.gitignore`)
2. ✅ **Use strong SECRET_KEY** (32+ random characters)
3. ✅ **Change default admin password** after first login
4. ✅ **Use HTTPS only** (Render provides free SSL)
5. ✅ **Keep dependencies updated**
6. ✅ **Use environment variables** for all secrets

---

## 📱 Custom Domain (Optional)

### Add Your Own Domain:

1. Go to service settings
2. Click "Custom Domain"
3. Add your domain (e.g., `digitalliteracy.com`)
4. Update DNS records:
   ```
   Type: CNAME
   Name: www (or @)
   Value: your-app-name.onrender.com
   ```

---

## 🎉 Success Checklist

- [ ] GitHub repository created and pushed
- [ ] MySQL database set up and tables created
- [ ] Render web service created
- [ ] Environment variables configured
- [ ] Database schema imported
- [ ] Admin user created
- [ ] Website accessible at Render URL
- [ ] All pages loading correctly
- [ ] Admin login working
- [ ] CRUD operations functional
- [ ] Registration form saving to database

---

## 📞 Support

### Render Documentation:
- https://render.com/docs

### Common Commands:

```bash
# View logs locally
gunicorn app:app --log-level debug

# Test database connection
python -c "from app import get_db_connection; print(get_db_connection())"

# Check Python version
python --version

# Install dependencies locally
pip install -r requirements.txt
```

---

## 🎓 Next Steps After Deployment

1. **Test all features thoroughly**
2. **Set up monitoring/analytics**
3. **Create backup strategy for database**
4. **Document API endpoints**
5. **Set up staging environment**
6. **Add custom domain**
7. **Upgrade to paid plan if needed**

---

**Your Digital Literacy Buddy is now live! 🚀**

Share your URL: `https://your-app-name.onrender.com`

---

**Last Updated:** November 4, 2025
