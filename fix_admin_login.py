from dotenv import load_dotenv
import os
import mysql.connector
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

# Load environment variables
load_dotenv()

print("=" * 70)
print("CHECKING ADMIN USER IN CLEVER CLOUD DATABASE")
print("=" * 70)
print()

try:
    # Connect to database
    conn = mysql.connector.connect(
        host=os.getenv('DB_HOST'),
        user=os.getenv('DB_USER'),
        password=os.getenv('DB_PASSWORD'),
        database=os.getenv('DB_NAME'),
        port=int(os.getenv('DB_PORT', 3306))
    )
    
    cursor = conn.cursor(dictionary=True)
    
    # Check if admin user exists
    print("1. Checking for admin user...")
    cursor.execute("SELECT * FROM users WHERE email = %s", ('admin@digitalliteracy.com',))
    admin = cursor.fetchone()
    
    if admin:
        print(f"   ✅ Admin user found!")
        print(f"   - Name: {admin['name']}")
        print(f"   - Email: {admin['email']}")
        print(f"   - Role: {admin['role']}")
        print(f"   - Password Hash: {admin['password'][:50]}...")
        print()
        
        # Test password
        print("2. Testing password 'admin123'...")
        if check_password_hash(admin['password'], 'admin123'):
            print("   ✅ Password 'admin123' is CORRECT!")
        else:
            print("   ❌ Password 'admin123' is INCORRECT!")
            print("   🔧 Need to update password...")
            
            # Generate new password hash
            new_hash = generate_password_hash('admin123')
            print(f"   Generated new hash: {new_hash[:50]}...")
            
            # Update password
            cursor.execute("UPDATE users SET password = %s WHERE email = %s", 
                          (new_hash, 'admin@digitalliteracy.com'))
            conn.commit()
            print("   ✅ Password updated successfully!")
            print()
            print("   You can now login with:")
            print("   Email: admin@digitalliteracy.com")
            print("   Password: admin123")
    else:
        print("   ❌ Admin user NOT found!")
        print()
        print("3. Creating admin user...")
        
        # Create admin user
        hashed_password = generate_password_hash('admin123')
        cursor.execute("""
            INSERT INTO users (name, email, mobile, role, password, created_at)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, ('Admin', 'admin@digitalliteracy.com', '1234567890', 'Admin', 
              hashed_password, datetime.now()))
        conn.commit()
        
        print("   ✅ Admin user created successfully!")
        print()
        print("   Login credentials:")
        print("   Email: admin@digitalliteracy.com")
        print("   Password: admin123")
    
    print()
    print("=" * 70)
    print("ADMIN USER SETUP COMPLETE!")
    print("=" * 70)
    print()
    print("You can now login at: http://localhost:5000/admin_login")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ ERROR: {e}")
    import traceback
    traceback.print_exc()
