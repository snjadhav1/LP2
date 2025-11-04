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

select * from users;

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
select * from help_requests;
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
select * from messages;
-- Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    status ENUM('Unread', 'Read', 'Replied') DEFAULT 'Unread'
);

-- Sessions/Appointments Table################# not working currently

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
select * from appointments;

-- Ratings Table  ######### currently not working 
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
select * from ratings;
-- ============================================
-- EVENTS TABLE FOR ADMIN CRUD OPERATIONS   ######### currently not working 
-- ============================================
CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_type ENUM('Workshop', 'Training', 'Webinar', 'Community Event', 'Other') DEFAULT 'Workshop',
    event_date DATE NOT NULL,
    event_time TIME,
    duration INT DEFAULT 60 COMMENT 'Duration in minutes',
    location VARCHAR(255),
    mode ENUM('Online', 'Offline', 'Hybrid') DEFAULT 'Online',
    max_participants INT DEFAULT 50,
    registered_count INT DEFAULT 0,
    instructor_name VARCHAR(100),
    instructor_email VARCHAR(100),
    category VARCHAR(100) COMMENT 'e.g., Mobile Apps, Computer Basics, Internet Safety',
    difficulty_level ENUM('Beginner', 'Intermediate', 'Advanced') DEFAULT 'Beginner',
    language VARCHAR(50) DEFAULT 'English',
    meeting_link VARCHAR(500) COMMENT 'Online meeting URL',
    image_url VARCHAR(500),
    status ENUM('Upcoming', 'Ongoing', 'Completed', 'Cancelled') DEFAULT 'Upcoming',
    created_at DATETIME NOT NULL,
    updated_at DATETIME,
    created_by INT COMMENT 'Admin user ID',
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_event_date (event_date),
    INDEX idx_status (status),
    INDEX idx_category (category)
) COMMENT='Events/Workshops/Training sessions for CRUD operations';

select * from events;
-- ============================================
-- EVENT REGISTRATIONS TABLE ############## currently not wokring 
-- ============================================
CREATE TABLE IF NOT EXISTS event_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    registration_date DATETIME NOT NULL,
    attendance_status ENUM('Registered', 'Attended', 'Absent', 'Cancelled') DEFAULT 'Registered',
    feedback TEXT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (event_id, user_id),
    INDEX idx_event (event_id),
    INDEX idx_user (user_id)
) COMMENT='Track user registrations for events';

select * from event_registrations;
-- Insert Sample Data
-- Sample Help Seeker (password: password123)
INSERT INTO users (name, email, mobile, role, language, password, created_at) 
VALUES ('Sunita Sharma', 'sunita@example.com', '9876543210', 'Help Seeker', 'Hindi', 
'scrypt:32768:8:1$JxKGq0FLUXyGNx84$d8c4e8d6f7a8d3c6b1a2e5f8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2', NOW());

-- Sample Volunteer (password: password123)
INSERT INTO users (name, email, mobile, role, language, password, bio, skills, created_at) 
VALUES ('Rohit Kumar', 'rohit@example.com', '9876543211', 'Volunteer', 'English,Hindi', 
'scrypt:32768:8:1$JxKGq0FLUXyGNx84$d8c4e8d6f7a8d3c6b1a2e5f8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2', 
'Passionate about helping elders learn technology', 'Email,WhatsApp,Video Calls', NOW());

-- ============================================
-- ADMIN USER FOR ADMIN PANEL (password: admin123)
-- ============================================
INSERT INTO users (name, email, mobile, role, language, password, bio, created_at) 
VALUES ('Admin User', 'admin@digitalliteracy.com', '9999999999', 'Admin', 'English', 
'scrypt:32768:8:1$JxKGq0FLUXyGNx84$d8c4e8d6f7a8d3c6b1a2e5f8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2', 
'System Administrator - Full Access', NOW());

-- ============================================
-- SAMPLE EVENTS DATA FOR ADMIN CRUD OPERATIONS
-- ============================================
INSERT INTO events (title, description, event_type, event_date, event_time, duration, location, mode, max_participants, 
                    instructor_name, instructor_email, category, difficulty_level, language, status, created_at, created_by) 
VALUES 
('WhatsApp Basics Workshop', 'Learn how to use WhatsApp for messaging, voice calls, and video calls', 
 'Workshop', '2025-10-15', '14:00:00', 90, 'Community Center, Mumbai', 'Offline', 30,
 'Rajesh Patel', 'rajesh@example.com', 'Mobile Apps', 'Beginner', 'Hindi', 'Upcoming', NOW(), 
 (SELECT id FROM users WHERE role = 'Admin' LIMIT 1)),

('Email and Internet Safety', 'Understanding email, creating accounts, and staying safe online', 
 'Training', '2025-10-20', '10:00:00', 120, 'Online via Zoom', 'Online', 50,
 'Priya Singh', 'priya@example.com', 'Internet Safety', 'Beginner', 'English', 'Upcoming', NOW(),
 (SELECT id FROM users WHERE role = 'Admin' LIMIT 1)),

('Smartphone Photography Tips', 'Learn how to take better photos with your smartphone', 
 'Webinar', '2025-10-25', '16:00:00', 60, 'Online via Google Meet', 'Online', 100,
 'Amit Kumar', 'amit@example.com', 'Mobile Apps', 'Intermediate', 'English,Hindi', 'Upcoming', NOW(),
 (SELECT id FROM users WHERE role = 'Admin' LIMIT 1)),

('Digital Payment Methods', 'UPI, Net Banking, and safe online transactions', 
 'Workshop', '2025-11-01', '11:00:00', 90, 'Senior Citizen Center, Delhi', 'Hybrid', 40,
 'Neha Sharma', 'neha@example.com', 'Digital Banking', 'Beginner', 'Hindi', 'Upcoming', NOW(),
 (SELECT id FROM users WHERE role = 'Admin' LIMIT 1)),

('Computer Basics for Seniors', 'Introduction to using computers, keyboard, and mouse', 
 'Training', '2025-11-05', '09:00:00', 180, 'Library, Pune', 'Offline', 25,
 'Suresh Reddy', 'suresh@example.com', 'Computer Basics', 'Beginner', 'English,Marathi', 'Upcoming', NOW(),
 (SELECT id FROM users WHERE role = 'Admin' LIMIT 1));







