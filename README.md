# 🌟 Digital Literacy Buddy - Complete Flask Web Application

> **Bridging the Digital Divide, One Person at a Time**

A comprehensive web platform connecting non-tech savvy people with compassionate volunteers for personalized digital literacy support in multiple languages.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/python-3.8+-green)
![Flask](https://img.shields.io/badge/flask-3.0.0-orange)
![MySQL](https://img.shields.io/badge/mysql-8.0+-blue)
![License](https://img.shields.io/badge/license-Educational-yellow)

---

## 📚 Table of Contents
- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Quick Start](#-quick-start)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Documentation](#-documentation)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**Digital Literacy Buddy** is a human-powered helpdesk platform that connects elderly and non-tech savvy individuals with patient, multilingual volunteers who guide them through digital tasks step-by-step.

### 🎨 Key Highlights
- ✨ Beautiful, modern UI with Bootstrap 5
- 🔒 Secure authentication with password hashing
- 💬 Real-time messaging system
- 📱 Fully responsive design (mobile, tablet, desktop)
- 🌐 Multi-language support (English, Hindi, Marathi, Bengali, Tamil)
- 👥 Role-based dashboards (Help Seekers & Volunteers)
- 📊 MySQL database with proper relationships
- 🚀 RESTful API architecture
- 📖 Comprehensive documentation

---

## ✨ Features

### For Help Seekers (Elderly/Non-Tech Savvy Users)
- 📝 **Create Help Requests** - Describe what you need help with
- 🔍 **Browse Volunteers** - Find helpers who speak your language
- 💬 **Chat System** - Communicate with volunteers in real-time
- 📚 **Learning Resources** - Access step-by-step guides
- ⚙️ **Accessibility Settings** - Large fonts, voice mode options
- 📊 **Track Progress** - View all your requests and sessions

### For Volunteers (Helpers)
- 📋 **View Help Requests** - See who needs assistance
- ✅ **Accept Requests** - Choose people to help
- 💬 **Guide Users** - Chat and provide step-by-step guidance
- 🏆 **Earn Badges** - Get recognized for your contributions
- ⭐ **Build Reputation** - Receive ratings and reviews
- 📊 **Track Impact** - Monitor hours volunteered and people helped

### For Everyone
- 🏠 **Beautiful Homepage** - Engaging landing page
- ℹ️ **About Page** - Learn about our mission
- 📞 **Contact Form** - Get in touch easily
- 👤 **Profile Management** - Manage your account
- 🔐 **Secure Login** - Protected authentication system
- 📱 **Mobile Friendly** - Works on all devices

---

## 📸 Screenshots

### Homepage
![Homepage](https://via.placeholder.com/800x400/667eea/ffffff?text=Digital+Literacy+Buddy+Homepage)

### Dashboard
![Dashboard](https://via.placeholder.com/800x400/0d6efd/ffffff?text=Help+Seeker+Dashboard)

### Chat Interface
![Chat](https://via.placeholder.com/800x400/198754/ffffff?text=Conversation+Interface)

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- MySQL 8.0 or higher
- pip (Python package manager)

### Installation in 3 Steps

#### 1️⃣ Setup Database
```sql
-- Open MySQL and run:
CREATE DATABASE LP2;
USE LP2;
-- Then execute the database.sql file
```

#### 2️⃣ Install Dependencies
```powershell
cd C:\Users\Asus\Downloads\LP2_new
pip install flask flask-cors mysql-connector-python werkzeug
```

#### 3️⃣ Run Application
```powershell
python app.py
```

**🎉 Open browser: http://localhost:5000**

### 📖 Detailed Setup
For complete setup instructions, see:
- **[QUICKSTART.md](QUICKSTART.md)** - Get running in 5 minutes
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Comprehensive setup guide
- **[HOW_TO_RUN.md](HOW_TO_RUN.md)** - Detailed run instructions

---

## 🛠️ Technology Stack

### Backend
- **Flask 3.0.0** - Python web framework
- **MySQL 8.0+** - Relational database
- **Werkzeug** - Password hashing & security

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with animations
- **JavaScript (ES6+)** - Interactive features
- **Bootstrap 5.3.2** - Responsive UI framework
- **Bootstrap Icons** - Icon library

### Tools & Libraries
- **Flask-CORS** - Cross-origin requests
- **MySQL Connector** - Database connectivity

---

## 📁 Project Structure

```
LP2_new/
│
├── 📄 app.py                          # Flask backend (330+ lines)
├── 📄 requirements.txt                # Python dependencies
├── 📄 database.sql                    # Complete database schema
│
├── 📁 templates/                      # 13 HTML pages
│   ├── index.html                     # Homepage
│   ├── login.html                     # Login page
│   ├── register.html                  # Registration
│   ├── seeker_dashboard.html          # Help Seeker dashboard
│   ├── volunteer_dashboard.html       # Volunteer dashboard
│   ├── new_request.html               # Create help request
│   ├── profile.html                   # User profile
│   ├── browse_volunteers.html         # Browse helpers
│   ├── conversation.html              # Chat interface
│   ├── onboarding.html                # Role selection
│   ├── about.html                     # About page
│   ├── contact.html                   # Contact form
│   └── events.html                    # Learning resources
│
├── 📁 static/
│   ├── 📁 css/
│   │   ├── main.css                   # Main styles (350+ lines)
│   │   └── dashboard.css              # Dashboard styles (300+ lines)
│   └── 📁 js/
│       ├── login.js                   # Login functionality
│       └── register.js                # Registration logic
│
└── 📁 docs/
    ├── README.md                      # This file
    ├── QUICKSTART.md                  # Quick start guide
    ├── SETUP_GUIDE.md                 # Detailed setup
    ├── HOW_TO_RUN.md                  # Run instructions
    └── PROJECT_SUMMARY.md             # Complete summary
```

**Total: 25+ files, 4,500+ lines of code**

---

## 📚 Documentation

Comprehensive documentation is provided:

| Document | Description | Lines |
|----------|-------------|-------|
| [README.md](README.md) | Project overview | 400+ |
| [QUICKSTART.md](QUICKSTART.md) | 5-minute setup | 200+ |
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Detailed installation | 350+ |
| [HOW_TO_RUN.md](HOW_TO_RUN.md) | Complete run guide | 400+ |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Full feature list | 400+ |

---

## 🔌 API Reference

### Authentication Endpoints

#### Register User
```http
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "role": "Help Seeker",
  "language": "English",
  "password": "password123"
}
```

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Logout
```http
GET /api/logout
```

### User Endpoints

#### Get Profile
```http
GET /api/profile
```

#### Update Profile
```http
POST /api/profile
Content-Type: application/json

{
  "name": "Updated Name",
  "mobile": "9876543210",
  "city": "Mumbai",
  "language": "English,Hindi",
  "bio": "Updated bio"
}
```

### Request Endpoints

#### Get Help Requests
```http
GET /api/requests
```

#### Create Help Request
```http
POST /api/requests
Content-Type: application/json

{
  "title": "Help with Email",
  "category": "Email",
  "description": "Need help setting up email",
  "preferred_language": "English",
  "device_type": "Android Phone",
  "help_mode": "Remote",
  "urgency": "Medium",
  "preferred_time": "Mornings"
}
```

### Volunteer Endpoints

#### Get All Volunteers
```http
GET /api/volunteers
```

### Messaging Endpoints

#### Get Messages
```http
GET /api/messages/<request_id>
```

#### Send Message
```http
POST /api/messages/<request_id>
Content-Type: application/json

{
  "message": "Hello, how can I help you?"
}
```

### Other Endpoints

#### Contact Form
```http
POST /api/contact
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "I'd like to volunteer"
}
```

---

## 🗄️ Database Schema

### Step 1: Create Database and Tables

Run these SQL commands in MySQL Workbench or MySQL command line:

```sql
-- Create Database
CREATE DATABASE IF NOT EXISTS LP2;
USE LP2;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mobile VARCHAR(15),
    role ENUM('Help Seeker', 'Volunteer', 'Admin') NOT NULL,
    language VARCHAR(50),
    password VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    devices VARCHAR(255),
    preferred_contact ENUM('Call', 'WhatsApp', 'Email') DEFAULT 'Call',
    help_mode ENUM('Remote', 'In-Person', 'Both') DEFAULT 'Remote',
    bio TEXT,
    skills VARCHAR(255),
    rating DECIMAL(3,2) DEFAULT 0.00,
    volunteer_hours INT DEFAULT 0,
    onboarding_completed TINYINT(1) DEFAULT 0,
    last_active DATETIME,
    created_at DATETIME NOT NULL,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Help Requests Table
CREATE TABLE IF NOT EXISTS help_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seeker_id INT NOT NULL,
    volunteer_id INT,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50),
    description TEXT,
    preferred_language VARCHAR(50),
    device_type VARCHAR(50),
    help_mode ENUM('Remote', 'In-Person') DEFAULT 'Remote',
    preferred_time VARCHAR(100),
    urgency ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
    status ENUM('Open', 'Assigned', 'In Progress', 'Resolved', 'Cancelled') DEFAULT 'Open',
    created_at DATETIME NOT NULL,
    updated_at DATETIME,
    FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_seeker (seeker_id)
);

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    sender_id INT NOT NULL,
    message TEXT NOT NULL,
    message_type ENUM('Text', 'Image', 'Voice') DEFAULT 'Text',
    created_at DATETIME NOT NULL,
    FOREIGN KEY (request_id) REFERENCES help_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_request (request_id)
);

-- Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    status ENUM('Unread', 'Read', 'Replied') DEFAULT 'Unread'
);

-- Sessions/Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    seeker_id INT NOT NULL,
    volunteer_id INT NOT NULL,
    scheduled_time DATETIME NOT NULL,
    duration INT DEFAULT 30,
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
    notes TEXT,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (request_id) REFERENCES help_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_scheduled_time (scheduled_time)
);

-- Ratings Table
CREATE TABLE IF NOT EXISTS ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    volunteer_id INT NOT NULL,
    seeker_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (request_id) REFERENCES help_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Step 2: Insert Sample Data (Optional)

```sql
-- Sample Help Seeker
INSERT INTO users (name, email, mobile, role, language, password, created_at) 
VALUES ('Sunita Sharma', 'sunita@example.com', '9876543210', 'Help Seeker', 'Hindi', 
'scrypt:32768:8:1$aBcDeFgH$hashedpassword', NOW());

-- Sample Volunteer
INSERT INTO users (name, email, mobile, role, language, password, bio, skills, created_at) 
VALUES ('Rohit Kumar', 'rohit@example.com', '9876543211', 'Volunteer', 'English,Hindi', 
'scrypt:32768:8:1$aBcDeFgH$hashedpassword', 'Passionate about helping elders learn technology', 
'Email,WhatsApp,Video Calls', NOW());
```

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- MySQL 8.0 or higher
- pip (Python package manager)

### Step 1: Install Python Dependencies

```bash
pip install flask flask-cors mysql-connector-python werkzeug
```

### Step 2: Configure Database Connection

The database credentials are already configured in `app.py`:
```python
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': 'root',
    'database': 'LP2'
}
```

If your MySQL credentials are different, update these values in `app.py`.

### Step 3: Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

## Project Structure

```
LP2_new/
├── app.py                          # Flask backend server
├── requirements.txt                # Python dependencies
├── README.md                       # This file
├── templates/                      # HTML templates
│   ├── index.html                 # Home page
│   ├── about.html                 # About page
│   ├── events.html                # Events page
│   ├── contact.html               # Contact page
│   ├── register.html              # Registration page
│   ├── login.html                 # Login page
│   ├── onboarding.html            # Role selection & onboarding
│   ├── seeker_dashboard.html      # Help Seeker dashboard
│   ├── volunteer_dashboard.html   # Volunteer dashboard
│   ├── profile.html               # User profile
│   ├── new_request.html           # Create help request
│   ├── browse_volunteers.html     # Browse volunteers
│   └── conversation.html          # Chat/conversation
├── static/                        # Static files
│   ├── css/                      # Stylesheets
│   │   ├── main.css
│   │   ├── dashboard.css
│   │   └── profile.css
│   └── js/                       # JavaScript files
│       ├── register.js
│       ├── login.js
│       ├── dashboard.js
│       └── conversation.js
└── database.sql                   # SQL schema

```

## Features Implemented

### Public Pages
- ✅ Home page with hero section
- ✅ About page with mission & vision
- ✅ Events/Learning resources page
- ✅ Contact page with form
- ✅ Registration page
- ✅ Login page

### After Login
- ✅ Role Selection & Onboarding
- ✅ Role-Specific Dashboards (Help Seeker & Volunteer)
- ✅ User Profile (editable)
- ✅ Start New Help Request
- ✅ Browse Volunteers
- ✅ Conversation/Chat System
- ✅ Session Management

### Backend Features
- ✅ User Authentication (Login/Logout)
- ✅ Password Hashing (secure)
- ✅ MySQL Database Integration
- ✅ RESTful API endpoints
- ✅ Session management
- ✅ CORS enabled

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `GET /api/logout` - User logout

### User Management
- `GET /api/profile` - Get user profile
- `POST /api/profile` - Update user profile
- `POST /api/complete_onboarding` - Complete onboarding

### Help Requests
- `GET /api/requests` - Get all requests
- `POST /api/requests` - Create new request

### Volunteers
- `GET /api/volunteers` - Get all volunteers

### Messages
- `GET /api/messages/<request_id>` - Get messages
- `POST /api/messages/<request_id>` - Send message

### Contact
- `POST /api/contact` - Submit contact form

## Usage

1. **Start the application**: Run `python app.py`
2. **Access the app**: Open `http://localhost:5000` in your browser
3. **Register**: Create an account as Help Seeker or Volunteer
4. **Login**: Use your credentials to login
5. **Complete Onboarding**: Select your role and preferences
6. **Use Dashboard**: Access role-specific features

## Security Features
- Password hashing with Werkzeug
- Session-based authentication
- SQL injection protection
- CORS configuration
- Login required decorators

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Verify credentials in `app.py`
- Check if database 'LP2' exists

### Port Already in Use
```bash
# Change port in app.py
app.run(debug=True, port=5001)
```

### Module Not Found
```bash
pip install -r requirements.txt
```

## 🚀 Deployment to Render

### Quick Deploy Guide

**See complete instructions in [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)**

#### Prerequisites
- GitHub account
- Render account (https://render.com)
- MySQL database (PlanetScale/Railway recommended)

#### Quick Steps:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Create Render Web Service**
   - Connect GitHub repository
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`

3. **Add Environment Variables**
   - `SECRET_KEY` - Random secret key
   - `DB_HOST` - Your MySQL host
   - `DB_USER` - Database username
   - `DB_PASSWORD` - Database password
   - `DB_NAME` - LP2
   - `DB_PORT` - 3306

4. **Deploy!**

**📋 Use [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) for step-by-step deployment**

---

## Future Enhancements
- Real-time chat with WebSockets
- Video call integration
- Calendar/scheduling system
- Push notifications
- Mobile app
- Multi-language support UI
- Admin dashboard

## Support
For issues or questions, contact us through the contact form on the website.

---
**Digital Literacy Buddy** - Bridging the Digital Divide
