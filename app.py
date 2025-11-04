from flask import Flask, render_template, request, jsonify, session, redirect, url_for, flash
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import os
from functools import wraps
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'your-secret-key-change-this-in-production')
CORS(app)

# Database Configuration - Using Environment Variables
db_config = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', 'root'),
    'database': os.getenv('DB_NAME', 'LP2'),
    'port': int(os.getenv('DB_PORT', 3306))
}

# Database Connection Helper
def get_db_connection():
    try:
        connection = mysql.connector.connect(**db_config)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

# Login Required Decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/events')
def events():
    return render_template('events.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/register_page')
def register_page():
    return render_template('register.html')

@app.route('/login_page')
def login_page():
    return render_template('login.html')

# API Routes
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        mobile = data.get('mobile')
        role = data.get('role')
        language = data.get('language')
        password = data.get('password')
        
        # Hash password
        hashed_password = generate_password_hash(password)
        
        connection = get_db_connection()
        if connection:
            cursor = connection.cursor()
            
            # Check if email already exists
            cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
            if cursor.fetchone():
                return jsonify({'success': False, 'message': 'Email already registered!'}), 400
            
            # Insert new user
            query = """INSERT INTO users (name, email, mobile, role, language, password, created_at) 
                      VALUES (%s, %s, %s, %s, %s, %s, %s)"""
            cursor.execute(query, (name, email, mobile, role, language, hashed_password, datetime.now()))
            connection.commit()
            
            cursor.close()
            connection.close()
            
            return jsonify({'success': True, 'message': 'Registration successful! Please login.'})
        else:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
            
    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        connection = get_db_connection()
        if connection:
            cursor = connection.cursor(dictionary=True)
            cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()
            
            cursor.close()
            connection.close()
            
            if user and check_password_hash(user['password'], password):
                session['user_id'] = user['id']
                session['user_name'] = user['name']
                session['user_role'] = user['role']
                session['user_email'] = user['email']
                
                # Check if user has completed onboarding
                return jsonify({
                    'success': True, 
                    'message': 'Login successful!',
                    'role': user['role'],
                    'onboarding_completed': user.get('onboarding_completed', 0)
                })
            else:
                return jsonify({'success': False, 'message': 'Invalid email or password'}), 401
        else:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
            
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

@app.route('/dashboard')
@login_required
def dashboard():
    user_role = session.get('user_role')
    if user_role == 'Help Seeker':
        return render_template('seeker_dashboard.html')
    elif user_role == 'Volunteer':
        return render_template('volunteer_dashboard.html')
    else:
        return redirect(url_for('onboarding'))

@app.route('/onboarding')
@login_required
def onboarding():
    return render_template('onboarding.html')

@app.route('/api/complete_onboarding', methods=['POST'])
@login_required
def complete_onboarding():
    try:
        data = request.get_json()
        role = data.get('role')
        languages = data.get('languages', [])
        
        connection = get_db_connection()
        if connection:
            cursor = connection.cursor()
            cursor.execute(
                "UPDATE users SET role = %s, language = %s, onboarding_completed = 1 WHERE id = %s",
                (role, ','.join(languages), session['user_id'])
            )
            connection.commit()
            cursor.close()
            connection.close()
            
            session['user_role'] = role
            return jsonify({'success': True, 'message': 'Onboarding completed!'})
        else:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
            
    except Exception as e:
        print(f"Onboarding error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/profile')
@login_required
def profile():
    return render_template('profile.html')

@app.route('/api/profile', methods=['GET', 'POST'])
@login_required
def profile_api():
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    if request.method == 'GET':
        cursor.execute("SELECT * FROM users WHERE id = %s", (session['user_id'],))
        user = cursor.fetchone()
        cursor.close()
        connection.close()
        
        if user:
            user.pop('password', None)  # Remove password from response
            return jsonify({'success': True, 'user': user})
        else:
            return jsonify({'success': False, 'message': 'User not found'}), 404
    
    elif request.method == 'POST':
        data = request.get_json()
        
        # Update user profile
        query = """UPDATE users SET 
                   name = %s, mobile = %s, language = %s, 
                   city = %s, devices = %s, preferred_contact = %s,
                   help_mode = %s, bio = %s
                   WHERE id = %s"""
        
        cursor.execute(query, (
            data.get('name'), data.get('mobile'), data.get('language'),
            data.get('city'), data.get('devices'), data.get('preferred_contact'),
            data.get('help_mode'), data.get('bio'), session['user_id']
        ))
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Profile updated successfully!'})

@app.route('/new_request')
@login_required
def new_request():
    return render_template('new_request.html')

@app.route('/api/requests', methods=['GET', 'POST'])
@login_required
def requests_api():
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    if request.method == 'GET':
        user_role = session.get('user_role')
        
        if user_role == 'Help Seeker':
            # Get all requests for the seeker
            cursor.execute("""
                SELECT r.*, u.name as volunteer_name 
                FROM help_requests r 
                LEFT JOIN users u ON r.volunteer_id = u.id 
                WHERE r.seeker_id = %s 
                ORDER BY r.created_at DESC
            """, (session['user_id'],))
        elif user_role == 'Volunteer':
            # Get all open requests or requests assigned to this volunteer
            cursor.execute("""
                SELECT r.*, u.name as seeker_name, u.mobile as seeker_mobile, u.email as seeker_email
                FROM help_requests r 
                JOIN users u ON r.seeker_id = u.id 
                WHERE r.status = 'Open' OR r.volunteer_id = %s 
                ORDER BY 
                    CASE WHEN r.urgency = 'High' THEN 1 
                         WHEN r.urgency = 'Medium' THEN 2 
                         ELSE 3 END,
                    r.created_at DESC
            """, (session['user_id'],))
        
        requests_list = cursor.fetchall()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'requests': requests_list})
    
    elif request.method == 'POST':
        data = request.get_json()
        
        query = """INSERT INTO help_requests 
                   (seeker_id, title, category, description, preferred_language, 
                    device_type, help_mode, preferred_time, urgency, status, created_at) 
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'Open', %s)"""
        
        cursor.execute(query, (
            session['user_id'], data.get('title'), data.get('category'),
            data.get('description'), data.get('preferred_language'),
            data.get('device_type'), data.get('help_mode'),
            data.get('preferred_time'), data.get('urgency'),
            datetime.now()
        ))
        connection.commit()
        request_id = cursor.lastrowid
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Help request created successfully!', 'request_id': request_id})

@app.route('/browse_volunteers')
@login_required
def browse_volunteers():
    return render_template('browse_volunteers.html')

@app.route('/api/accept_request/<int:request_id>', methods=['POST'])
@login_required
def accept_request(request_id):
    """Volunteer accepts a help request"""
    if session.get('user_role') != 'Volunteer':
        return jsonify({'success': False, 'message': 'Only volunteers can accept requests'}), 403
    
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    # Check if request is still open
    cursor.execute("SELECT * FROM help_requests WHERE id = %s AND status = 'Open'", (request_id,))
    req = cursor.fetchone()
    
    if not req:
        cursor.close()
        connection.close()
        return jsonify({'success': False, 'message': 'Request not available'}), 404
    
    # Update request with volunteer
    cursor.execute("""
        UPDATE help_requests 
        SET volunteer_id = %s, status = 'In Progress', updated_at = %s 
        WHERE id = %s
    """, (session['user_id'], datetime.now(), request_id))
    connection.commit()
    cursor.close()
    connection.close()
    
    return jsonify({'success': True, 'message': 'Request accepted successfully!'})

@app.route('/api/complete_request/<int:request_id>', methods=['POST'])
@login_required
def complete_request(request_id):
    """Mark a request as completed"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    # Verify user is involved in this request
    cursor.execute("""
        SELECT * FROM help_requests 
        WHERE id = %s AND (seeker_id = %s OR volunteer_id = %s)
    """, (request_id, session['user_id'], session['user_id']))
    req = cursor.fetchone()
    
    if not req:
        cursor.close()
        connection.close()
        return jsonify({'success': False, 'message': 'Request not found'}), 404
    
    cursor.execute("""
        UPDATE help_requests 
        SET status = 'Resolved', updated_at = %s 
        WHERE id = %s
    """, (datetime.now(), request_id))
    connection.commit()
    cursor.close()
    connection.close()
    
    return jsonify({'success': True, 'message': 'Request marked as completed!'})

@app.route('/api/cancel_request/<int:request_id>', methods=['POST'])
@login_required
def cancel_request(request_id):
    """Cancel a help request"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    # Verify user is the seeker
    cursor.execute("""
        SELECT * FROM help_requests 
        WHERE id = %s AND seeker_id = %s
    """, (request_id, session['user_id']))
    req = cursor.fetchone()
    
    if not req:
        cursor.close()
        connection.close()
        return jsonify({'success': False, 'message': 'Request not found'}), 404
    
    cursor.execute("""
        UPDATE help_requests 
        SET status = 'Cancelled', updated_at = %s 
        WHERE id = %s
    """, (datetime.now(), request_id))
    connection.commit()
    cursor.close()
    connection.close()
    
    return jsonify({'success': True, 'message': 'Request cancelled successfully!'})

@app.route('/api/volunteers')
@login_required
def volunteers_api():
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    cursor.execute("""
        SELECT id, name, email, language, city, bio, skills, 
               rating, volunteer_hours, last_active 
        FROM users 
        WHERE role = 'Volunteer'
        ORDER BY rating DESC, volunteer_hours DESC
    """)
    volunteers = cursor.fetchall()
    cursor.close()
    connection.close()
    
    return jsonify({'success': True, 'volunteers': volunteers})

@app.route('/api/user_stats')
@login_required
def user_stats():
    """Get user statistics for dashboard"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    user_role = session.get('user_role')
    user_id = session['user_id']
    
    stats = {}
    
    if user_role == 'Volunteer':
        # Get volunteer stats
        cursor.execute("""
            SELECT 
                COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) as people_helped,
                COALESCE(SUM(CASE WHEN status IN ('In Progress', 'Resolved') THEN 1 ELSE 0 END), 0) as total_sessions,
                COALESCE(AVG(CASE WHEN status = 'Resolved' THEN 2 ELSE 0 END), 0) as total_hours
            FROM help_requests 
            WHERE volunteer_id = %s
        """, (user_id,))
        volunteer_stats = cursor.fetchone()
        
        cursor.execute("SELECT rating FROM users WHERE id = %s", (user_id,))
        user_data = cursor.fetchone()
        
        stats = {
            'people_helped': volunteer_stats['people_helped'],
            'total_hours': int(volunteer_stats['total_hours']),
            'rating': user_data['rating'] if user_data and user_data['rating'] else 0.0,
            'badges': 5,
            'total_sessions': volunteer_stats['total_sessions']
        }
    
    elif user_role == 'Help Seeker':
        # Get seeker stats
        cursor.execute("""
            SELECT 
                COALESCE(SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END), 0) as active_requests,
                COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) as completed_requests,
                COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) as in_progress_requests
            FROM help_requests 
            WHERE seeker_id = %s
        """, (user_id,))
        seeker_stats = cursor.fetchone()
        
        stats = {
            'active_requests': seeker_stats['active_requests'],
            'completed_requests': seeker_stats['completed_requests'],
            'in_progress_requests': seeker_stats['in_progress_requests'],
            'total_requests': seeker_stats['active_requests'] + seeker_stats['completed_requests'] + seeker_stats['in_progress_requests']
        }
    
    cursor.close()
    connection.close()
    
    return jsonify({'success': True, 'stats': stats})

@app.route('/conversation/<int:request_id>')
@login_required
def conversation(request_id):
    return render_template('conversation.html', request_id=request_id)

@app.route('/api/messages/<int:request_id>', methods=['GET', 'POST'])
@login_required
def messages_api(request_id):
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    if request.method == 'GET':
        cursor.execute("""
            SELECT m.*, u.name as sender_name 
            FROM messages m 
            JOIN users u ON m.sender_id = u.id 
            WHERE m.request_id = %s 
            ORDER BY m.created_at ASC
        """, (request_id,))
        messages = cursor.fetchall()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'messages': messages})
    
    elif request.method == 'POST':
        data = request.get_json()
        
        query = """INSERT INTO messages (request_id, sender_id, message, created_at) 
                   VALUES (%s, %s, %s, %s)"""
        cursor.execute(query, (
            request_id, session['user_id'], data.get('message'), datetime.now()
        ))
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Message sent!'})

@app.route('/api/request_details/<int:request_id>')
@login_required
def request_details_api(request_id):
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    # Fetch request details with seeker and volunteer information
    query = """
        SELECT 
            r.*,
            seeker.name as seeker_name,
            seeker.email as seeker_email,
            seeker.mobile as seeker_mobile,
            seeker.city as seeker_city,
            vol.name as volunteer_name,
            vol.email as volunteer_email,
            vol.mobile as volunteer_mobile,
            vol.rating as volunteer_rating,
            vol.skills as volunteer_skills
        FROM help_requests r
        LEFT JOIN users seeker ON r.seeker_id = seeker.id
        LEFT JOIN users vol ON r.volunteer_id = vol.id
        WHERE r.id = %s
    """
    
    cursor.execute(query, (request_id,))
    request_data = cursor.fetchone()
    cursor.close()
    connection.close()
    
    if request_data:
        return jsonify({'success': True, 'request': request_data})
    else:
        return jsonify({'success': False, 'message': 'Request not found'}), 404

@app.route('/api/contact', methods=['POST'])
def contact_api():
    try:
        data = request.get_json()
        
        connection = get_db_connection()
        if connection:
            cursor = connection.cursor()
            query = """INSERT INTO contact_messages (name, email, message, created_at) 
                      VALUES (%s, %s, %s, %s)"""
            cursor.execute(query, (
                data.get('name'), data.get('email'), 
                data.get('message'), datetime.now()
            ))
            connection.commit()
            cursor.close()
            connection.close()
            
            return jsonify({'success': True, 'message': 'Message sent successfully!'})
        else:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
            
    except Exception as e:
        print(f"Contact error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================
# ADMIN PANEL ROUTES - EVENT MANAGEMENT CRUD
# ============================================

def admin_required(f):
    """Decorator to check if user is admin"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect('/admin_login')
        
        connection = get_db_connection()
        if connection:
            cursor = connection.cursor(dictionary=True)
            cursor.execute("SELECT role FROM users WHERE id = %s", (session['user_id'],))
            user = cursor.fetchone()
            cursor.close()
            connection.close()
            
            if user and user['role'] == 'Admin':
                return f(*args, **kwargs)
        
        flash('Access denied. Admin privileges required.', 'error')
        return redirect('/')
    return decorated_function

@app.route('/admin_login')
def admin_login_page():
    """Admin login page"""
    if 'user_id' in session:
        connection = get_db_connection()
        if connection:
            cursor = connection.cursor(dictionary=True)
            cursor.execute("SELECT role FROM users WHERE id = %s", (session['user_id'],))
            user = cursor.fetchone()
            cursor.close()
            connection.close()
            if user and user['role'] == 'Admin':
                return redirect('/admin_dashboard')
    return render_template('admin_login.html')

@app.route('/admin_dashboard')
@admin_required
def admin_dashboard():
    """Comprehensive admin dashboard with full management"""
    return render_template('admin_dashboard_new.html')

# ============================================
# ADMIN API ROUTES - EVENTS CRUD OPERATIONS
# ============================================

@app.route('/api/admin/events', methods=['GET'])
@admin_required
def get_all_events():
    """READ - Get all events"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    # Get events with registration count
    query = """
        SELECT e.*, 
               COUNT(er.id) as actual_registrations,
               u.name as created_by_name
        FROM events e 
        LEFT JOIN event_registrations er ON e.id = er.event_id 
        LEFT JOIN users u ON e.created_by = u.id
        GROUP BY e.id 
        ORDER BY e.event_date DESC
    """
    cursor.execute(query)
    events = cursor.fetchall()
    
    # Convert datetime/timedelta objects to strings for JSON serialization
    for event in events:
        for key, value in event.items():
            if hasattr(value, 'isoformat'):  # datetime/date objects
                event[key] = value.isoformat()
            elif hasattr(value, 'total_seconds'):  # timedelta objects
                # Convert timedelta to HH:MM:SS string
                total_seconds = int(value.total_seconds())
                hours = total_seconds // 3600
                minutes = (total_seconds % 3600) // 60
                seconds = total_seconds % 60
                event[key] = f"{hours:02d}:{minutes:02d}:{seconds:02d}"
    
    cursor.close()
    connection.close()
    
    return jsonify({'success': True, 'events': events})

@app.route('/api/admin/events/<int:event_id>', methods=['GET'])
@admin_required
def get_event(event_id):
    """READ - Get single event by ID"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM events WHERE id = %s", (event_id,))
    event = cursor.fetchone()
    cursor.close()
    connection.close()
    
    if event:
        # Convert datetime/timedelta objects to strings for JSON serialization
        for key, value in event.items():
            if hasattr(value, 'isoformat'):  # datetime/date objects
                event[key] = value.isoformat()
            elif hasattr(value, 'total_seconds'):  # timedelta objects
                # Convert timedelta to HH:MM:SS string
                total_seconds = int(value.total_seconds())
                hours = total_seconds // 3600
                minutes = (total_seconds % 3600) // 60
                seconds = total_seconds % 60
                event[key] = f"{hours:02d}:{minutes:02d}:{seconds:02d}"
        
        return jsonify({'success': True, 'event': event})
    else:
        return jsonify({'success': False, 'message': 'Event not found'}), 404

@app.route('/api/admin/events', methods=['POST'])
@admin_required
def create_event():
    """CREATE - Add new event"""
    try:
        data = request.get_json()
        
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        
        query = """
            INSERT INTO events (
                title, description, event_type, event_date, event_time, duration, 
                location, mode, max_participants, instructor_name, instructor_email, 
                category, difficulty_level, language, meeting_link, image_url, 
                status, created_at, created_by
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        cursor.execute(query, (
            data.get('title'),
            data.get('description'),
            data.get('event_type', 'Workshop'),
            data.get('event_date'),
            data.get('event_time'),
            data.get('duration', 60),
            data.get('location'),
            data.get('mode', 'Online'),
            data.get('max_participants', 50),
            data.get('instructor_name'),
            data.get('instructor_email'),
            data.get('category'),
            data.get('difficulty_level', 'Beginner'),
            data.get('language', 'English'),
            data.get('meeting_link'),
            data.get('image_url'),
            data.get('status', 'Upcoming'),
            datetime.now(),
            session['user_id']
        ))
        
        connection.commit()
        event_id = cursor.lastrowid
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Event created successfully!', 'event_id': event_id})
        
    except Exception as e:
        print(f"Create event error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/events/<int:event_id>', methods=['PUT'])
@admin_required
def update_event(event_id):
    """UPDATE - Edit existing event"""
    try:
        data = request.get_json()
        
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        
        query = """
            UPDATE events SET 
                title = %s, description = %s, event_type = %s, event_date = %s, 
                event_time = %s, duration = %s, location = %s, mode = %s, 
                max_participants = %s, instructor_name = %s, instructor_email = %s, 
                category = %s, difficulty_level = %s, language = %s, 
                meeting_link = %s, image_url = %s, status = %s, updated_at = %s
            WHERE id = %s
        """
        
        cursor.execute(query, (
            data.get('title'),
            data.get('description'),
            data.get('event_type'),
            data.get('event_date'),
            data.get('event_time'),
            data.get('duration'),
            data.get('location'),
            data.get('mode'),
            data.get('max_participants'),
            data.get('instructor_name'),
            data.get('instructor_email'),
            data.get('category'),
            data.get('difficulty_level'),
            data.get('language'),
            data.get('meeting_link'),
            data.get('image_url'),
            data.get('status'),
            datetime.now(),
            event_id
        ))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Event updated successfully!'})
        
    except Exception as e:
        print(f"Update event error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/events/<int:event_id>', methods=['DELETE'])
@admin_required
def delete_event(event_id):
    """DELETE - Remove event"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("DELETE FROM events WHERE id = %s", (event_id,))
        connection.commit()
        
        if cursor.rowcount > 0:
            cursor.close()
            connection.close()
            return jsonify({'success': True, 'message': 'Event deleted successfully!'})
        else:
            cursor.close()
            connection.close()
            return jsonify({'success': False, 'message': 'Event not found'}), 404
            
    except Exception as e:
        print(f"Delete event error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/stats')
@admin_required
def get_admin_stats():
    """Get admin dashboard statistics"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    cursor = connection.cursor(dictionary=True)
    
    # Event statistics
    cursor.execute("""
        SELECT 
            COUNT(*) as total_events,
            SUM(CASE WHEN status = 'Upcoming' THEN 1 ELSE 0 END) as upcoming_events,
            SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_events,
            SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled_events,
            SUM(registered_count) as total_registrations
        FROM events
    """)
    event_stats = cursor.fetchone()
    
    # User statistics
    cursor.execute("""
        SELECT 
            COUNT(*) as total_users,
            SUM(CASE WHEN role = 'Help Seeker' THEN 1 ELSE 0 END) as help_seekers,
            SUM(CASE WHEN role = 'Volunteer' THEN 1 ELSE 0 END) as volunteers,
            SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as admins
        FROM users
    """)
    user_stats = cursor.fetchone()
    
    # Request statistics
    cursor.execute("""
        SELECT 
            COUNT(*) as total_requests,
            SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) as open_requests,
            SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress_requests,
            SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved_requests
        FROM help_requests
    """)
    request_stats = cursor.fetchone()
    
    cursor.close()
    connection.close()
    
    return jsonify({
        'success': True,
        'stats': {
            'events': event_stats,
            'users': user_stats,
            'requests': request_stats
        }
    })

# ============================================
# ADMIN API ROUTES - USER MANAGEMENT CRUD
# ============================================

@app.route('/api/admin/users', methods=['GET'])
@admin_required
def get_all_users():
    """GET - Retrieve all users"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT u.id, u.name, u.email, u.mobile, u.role, u.language, 
                   u.city, u.devices, u.bio, u.skills, u.rating, 
                   u.volunteer_hours, u.onboarding_completed, u.last_active, u.created_at,
                   (SELECT COUNT(*) FROM help_requests WHERE seeker_id = u.id) as requests_created,
                   (SELECT COUNT(*) FROM help_requests WHERE volunteer_id = u.id) as requests_handled
            FROM users u
            ORDER BY u.created_at DESC
        """)
        users = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'users': users})
        
    except Exception as e:
        print(f"Get users error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user_details(user_id):
    """GET - Retrieve single user details"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        
        cursor.close()
        connection.close()
        
        if user:
            return jsonify({'success': True, 'user': user})
        else:
            return jsonify({'success': False, 'message': 'User not found'}), 404
            
    except Exception as e:
        print(f"Get user error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/users/<int:user_id>', methods=['PUT'])
@admin_required
def update_user(user_id):
    """UPDATE - Update user information"""
    try:
        data = request.get_json()
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        
        # Update user details
        cursor.execute("""
            UPDATE users 
            SET name = %s, email = %s, mobile = %s, role = %s, language = %s,
                city = %s, devices = %s, bio = %s, skills = %s
            WHERE id = %s
        """, (
            data.get('name'),
            data.get('email'),
            data.get('mobile'),
            data.get('role'),
            data.get('language'),
            data.get('city'),
            data.get('devices'),
            data.get('bio'),
            data.get('skills'),
            user_id
        ))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'User updated successfully!'})
        
    except Exception as e:
        print(f"Update user error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """DELETE - Remove user (ban/remove)"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        
        # Don't allow deleting self
        if user_id == session.get('user_id'):
            return jsonify({'success': False, 'message': 'Cannot delete your own account'}), 400
        
        cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
        connection.commit()
        
        if cursor.rowcount > 0:
            cursor.close()
            connection.close()
            return jsonify({'success': True, 'message': 'User deleted successfully!'})
        else:
            cursor.close()
            connection.close()
            return jsonify({'success': False, 'message': 'User not found'}), 404
            
    except Exception as e:
        print(f"Delete user error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================
# ADMIN API ROUTES - HELP REQUESTS MANAGEMENT
# ============================================

@app.route('/api/admin/requests', methods=['GET'])
@admin_required
def get_all_requests():
    """GET - Retrieve all help requests"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT hr.*, 
                   seeker.name as seeker_name, seeker.email as seeker_email,
                   volunteer.name as volunteer_name, volunteer.email as volunteer_email
            FROM help_requests hr
            LEFT JOIN users seeker ON hr.seeker_id = seeker.id
            LEFT JOIN users volunteer ON hr.volunteer_id = volunteer.id
            ORDER BY hr.created_at DESC
        """)
        requests = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'requests': requests})
        
    except Exception as e:
        print(f"Get requests error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/requests/<int:request_id>', methods=['PUT'])
@admin_required
def update_request_status(request_id):
    """UPDATE - Update help request status"""
    try:
        data = request.get_json()
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("""
            UPDATE help_requests 
            SET status = %s, updated_at = NOW()
            WHERE id = %s
        """, (data.get('status'), request_id))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Request status updated successfully!'})
        
    except Exception as e:
        print(f"Update request error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/requests/<int:request_id>', methods=['DELETE'])
@admin_required
def delete_request(request_id):
    """DELETE - Remove help request"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("DELETE FROM help_requests WHERE id = %s", (request_id,))
        connection.commit()
        
        if cursor.rowcount > 0:
            cursor.close()
            connection.close()
            return jsonify({'success': True, 'message': 'Request deleted successfully!'})
        else:
            cursor.close()
            connection.close()
            return jsonify({'success': False, 'message': 'Request not found'}), 404
            
    except Exception as e:
        print(f"Delete request error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================
# ADMIN API ROUTES - MESSAGES MANAGEMENT
# ============================================

@app.route('/api/admin/messages', methods=['GET'])
@admin_required
def get_all_messages():
    """GET - Retrieve all messages"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT m.*, 
                   u.name as sender_name, u.email as sender_email,
                   hr.title as request_title
            FROM messages m
            LEFT JOIN users u ON m.sender_id = u.id
            LEFT JOIN help_requests hr ON m.request_id = hr.id
            ORDER BY m.created_at DESC
            LIMIT 500
        """)
        messages = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'messages': messages})
        
    except Exception as e:
        print(f"Get messages error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/messages/<int:message_id>', methods=['DELETE'])
@admin_required
def delete_message(message_id):
    """DELETE - Remove inappropriate message"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("DELETE FROM messages WHERE id = %s", (message_id,))
        connection.commit()
        
        if cursor.rowcount > 0:
            cursor.close()
            connection.close()
            return jsonify({'success': True, 'message': 'Message deleted successfully!'})
        else:
            cursor.close()
            connection.close()
            return jsonify({'success': False, 'message': 'Message not found'}), 404
            
    except Exception as e:
        print(f"Delete message error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================
# ADMIN API ROUTES - CONTACT MESSAGES MANAGEMENT
# ============================================

@app.route('/api/admin/contact-messages', methods=['GET'])
@admin_required
def get_contact_messages():
    """GET - Retrieve all contact form messages"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT * FROM contact_messages
            ORDER BY created_at DESC
        """)
        messages = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'messages': messages})
        
    except Exception as e:
        print(f"Get contact messages error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/contact-messages/<int:message_id>', methods=['PUT'])
@admin_required
def update_contact_message_status(message_id):
    """UPDATE - Update contact message status"""
    try:
        data = request.get_json()
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("""
            UPDATE contact_messages 
            SET status = %s
            WHERE id = %s
        """, (data.get('status'), message_id))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Status updated successfully!'})
        
    except Exception as e:
        print(f"Update contact message error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/admin/contact-messages/<int:message_id>', methods=['DELETE'])
@admin_required
def delete_contact_message(message_id):
    """DELETE - Remove contact message"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'success': False, 'message': 'Database connection failed'}), 500
        
        cursor = connection.cursor()
        cursor.execute("DELETE FROM contact_messages WHERE id = %s", (message_id,))
        connection.commit()
        
        if cursor.rowcount > 0:
            cursor.close()
            connection.close()
            return jsonify({'success': True, 'message': 'Contact message deleted successfully!'})
        else:
            cursor.close()
            connection.close()
            return jsonify({'success': False, 'message': 'Message not found'}), 404
            
    except Exception as e:
        print(f"Delete contact message error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================
# SIMPLE ADMIN PANEL - SERVER-SIDE RENDERING
# ============================================

@app.route('/admin_simple')
@admin_required
def admin_simple():
    """Simple admin panel with server-side rendering"""
    section = request.args.get('section', 'overview')
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    data = {'section': section}
    
    # Get statistics
    cursor.execute("SELECT COUNT(*) as total_users, SUM(CASE WHEN role='Help Seeker' THEN 1 ELSE 0 END) as help_seekers, SUM(CASE WHEN role='Volunteer' THEN 1 ELSE 0 END) as volunteers FROM users")
    user_stats = cursor.fetchone()
    
    cursor.execute("SELECT COUNT(*) as total_events, SUM(CASE WHEN status='Upcoming' THEN 1 ELSE 0 END) as upcoming_events FROM events")
    event_stats = cursor.fetchone()
    
    cursor.execute("SELECT COUNT(*) as total_requests, SUM(CASE WHEN status='Open' THEN 1 ELSE 0 END) as open_requests, SUM(CASE WHEN status='In Progress' THEN 1 ELSE 0 END) as in_progress, SUM(CASE WHEN status='Resolved' THEN 1 ELSE 0 END) as resolved FROM help_requests")
    req_stats = cursor.fetchone()
    
    data['stats'] = {**user_stats, **event_stats, **req_stats}
    
    # Load section data
    if section == 'users':
        cursor.execute("SELECT * FROM users ORDER BY created_at DESC")
        data['users'] = cursor.fetchall()
    elif section == 'requests':
        cursor.execute("SELECT hr.*, u.name as seeker_name FROM help_requests hr LEFT JOIN users u ON hr.seeker_id = u.id ORDER BY hr.created_at DESC")
        data['requests'] = cursor.fetchall()
    elif section == 'events':
        cursor.execute("SELECT * FROM events ORDER BY event_date DESC")
        data['events'] = cursor.fetchall()
    elif section == 'messages':
        cursor.execute("SELECT m.*, u.name as sender_name, hr.title as request_title FROM messages m LEFT JOIN users u ON m.sender_id = u.id LEFT JOIN help_requests hr ON m.request_id = hr.id ORDER BY m.created_at DESC LIMIT 100")
        data['messages'] = cursor.fetchall()
    elif section == 'contact':
        cursor.execute("SELECT * FROM contact_messages ORDER BY created_at DESC")
        data['contact_messages'] = cursor.fetchall()
    
    cursor.close()
    connection.close()
    
    return render_template('admin_simple.html', **data)

@app.route('/admin_simple/user/<int:user_id>/delete')
@admin_required
def delete_user_simple(user_id):
    """Delete user"""
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
    connection.commit()
    cursor.close()
    connection.close()
    flash('User deleted successfully!', 'success')
    return redirect('/admin_simple?section=users')

@app.route('/admin_simple/request/<int:request_id>/delete')
@admin_required
def delete_request_simple(request_id):
    """Delete request"""
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute("DELETE FROM help_requests WHERE id = %s", (request_id,))
    connection.commit()
    cursor.close()
    connection.close()
    flash('Request deleted successfully!', 'success')
    return redirect('/admin_simple?section=requests')

@app.route('/admin_simple/event/<int:event_id>/delete')
@admin_required
def delete_event_simple(event_id):
    """Delete event"""
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute("DELETE FROM events WHERE id = %s", (event_id,))
    connection.commit()
    cursor.close()
    connection.close()
    flash('Event deleted successfully!', 'success')
    return redirect('/admin_simple?section=events')

@app.route('/admin_simple/message/<int:message_id>/delete')
@admin_required
def delete_message_simple(message_id):
    """Delete message"""
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute("DELETE FROM messages WHERE id = %s", (message_id,))
    connection.commit()
    cursor.close()
    connection.close()
    flash('Message deleted successfully!', 'success')
    return redirect('/admin_simple?section=messages')

@app.route('/admin_simple/contact/<int:contact_id>/delete')
@admin_required
def delete_contact_simple(contact_id):
    """Delete contact message"""
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute("DELETE FROM contact_messages WHERE id = %s", (contact_id,))
    connection.commit()
    cursor.close()
    connection.close()
    flash('Contact message deleted successfully!', 'success')
    return redirect('/admin_simple?section=contact')

@app.route('/admin_simple/contact/<int:contact_id>/read')
@admin_required
def mark_contact_read(contact_id):
    """Mark contact as read"""
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute("UPDATE contact_messages SET status='Read' WHERE id = %s", (contact_id,))
    connection.commit()
    cursor.close()
    connection.close()
    flash('Marked as read!', 'success')
    return redirect('/admin_simple?section=contact')

@app.route('/admin_simple/user/<int:user_id>')
@admin_required
def view_user_simple(user_id):
    """View user details"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    cursor.close()
    connection.close()
    return render_template('user_view.html', user=user)

@app.route('/admin_simple/request/<int:request_id>')
@admin_required
def view_request_simple(request_id):
    """View request details"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT hr.*, u1.name as seeker_name, u2.name as volunteer_name FROM help_requests hr LEFT JOIN users u1 ON hr.seeker_id = u1.id LEFT JOIN users u2 ON hr.volunteer_id = u2.id WHERE hr.id = %s", (request_id,))
    req = cursor.fetchone()
    cursor.close()
    connection.close()
    return render_template('request_view.html', request=req)

@app.route('/admin_simple/event/<int:event_id>')
@admin_required
def view_event_simple(event_id):
    """View event details"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM events WHERE id = %s", (event_id,))
    event = cursor.fetchone()
    cursor.close()
    connection.close()
    return render_template('event_view.html', event=event)

@app.route('/admin_simple/event/create', methods=['GET', 'POST'])
@admin_required
def create_event_simple():
    """Create event"""
    if request.method == 'POST':
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO events (title, description, event_type, event_date, event_time, 
                              mode, max_participants, location, status, created_by)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            request.form['title'],
            request.form['description'],
            request.form['event_type'],
            request.form['event_date'],
            request.form.get('event_time'),
            request.form['mode'],
            request.form['max_participants'],
            request.form.get('location'),
            request.form['status'],
            session['user_id']
        ))
        connection.commit()
        cursor.close()
        connection.close()
        flash('Event created successfully!', 'success')
        return redirect('/admin_simple?section=events')
    return render_template('event_create.html')

@app.route('/admin_simple/user/<int:user_id>/edit', methods=['GET', 'POST'])
@admin_required
def edit_user_simple(user_id):
    """Edit user"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    if request.method == 'POST':
        cursor.execute("""
            UPDATE users SET name=%s, email=%s, mobile=%s, role=%s, city=%s
            WHERE id=%s
        """, (
            request.form['name'],
            request.form['email'],
            request.form['mobile'],
            request.form['role'],
            request.form['city'],
            user_id
        ))
        connection.commit()
        cursor.close()
        connection.close()
        flash('User updated successfully!', 'success')
        return redirect('/admin_simple?section=users')
    
    cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    cursor.close()
    connection.close()
    return render_template('user_edit.html', user=user)

@app.route('/admin_simple/event/<int:event_id>/edit', methods=['GET', 'POST'])
@admin_required
def edit_event_simple(event_id):
    """Edit event"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    if request.method == 'POST':
        cursor.execute("""
            UPDATE events SET title=%s, description=%s, event_type=%s, event_date=%s,
                            event_time=%s, mode=%s, max_participants=%s, location=%s, status=%s
            WHERE id=%s
        """, (
            request.form['title'],
            request.form['description'],
            request.form['event_type'],
            request.form['event_date'],
            request.form.get('event_time'),
            request.form['mode'],
            request.form['max_participants'],
            request.form.get('location'),
            request.form['status'],
            event_id
        ))
        connection.commit()
        cursor.close()
        connection.close()
        flash('Event updated successfully!', 'success')
        return redirect('/admin_simple?section=events')
    
    cursor.execute("SELECT * FROM events WHERE id = %s", (event_id,))
    event = cursor.fetchone()
    cursor.close()
    connection.close()
    return render_template('event_edit.html', event=event)

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('DEBUG', 'False').lower() == 'true'
    app.run(host='0.0.0.0', debug=debug, port=port)
