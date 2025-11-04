"""
Fix Admin Password Script
This script updates the admin user password in the database
to the correct hash for 'admin123'
"""

import mysql.connector
from werkzeug.security import generate_password_hash

def fix_admin_password():
    try:
        # Connect to database
        print("Connecting to database...")
        connection = mysql.connector.connect(
            host="localhost",
            user="root",
            password="root",  # Change this if your MySQL password is different
            database="LP2"
        )
        
        if connection.is_connected():
            cursor = connection.cursor(dictionary=True)
            
            # Generate correct password hash for 'admin123'
            correct_password_hash = generate_password_hash('admin123')
            
            print(f"\nGenerated password hash for 'admin123'")
            print(f"Hash: {correct_password_hash[:50]}...")
            
            # Update admin user
            update_query = """
                UPDATE users 
                SET password = %s 
                WHERE email = 'admin@digitalliteracy.com' AND role = 'Admin'
            """
            
            cursor.execute(update_query, (correct_password_hash,))
            connection.commit()
            
            print(f"\n✅ Updated {cursor.rowcount} admin user(s)")
            
            # Verify the update
            cursor.execute("""
                SELECT id, name, email, role, 
                       CONCAT(LEFT(password, 30), '...') as password_preview 
                FROM users 
                WHERE email = 'admin@digitalliteracy.com'
            """)
            
            admin = cursor.fetchone()
            
            if admin:
                print("\n" + "="*60)
                print("ADMIN USER VERIFIED:")
                print("="*60)
                print(f"ID: {admin['id']}")
                print(f"Name: {admin['name']}")
                print(f"Email: {admin['email']}")
                print(f"Role: {admin['role']}")
                print(f"Password Hash: {admin['password_preview']}")
                print("="*60)
                print("\n✅ Admin password successfully updated!")
                print("\nYou can now login with:")
                print("   Email: admin@digitalliteracy.com")
                print("   Password: admin123")
                print("="*60)
            else:
                print("\n❌ Admin user not found after update!")
            
            cursor.close()
            connection.close()
            
    except mysql.connector.Error as e:
        print(f"\n❌ Database error: {e}")
        print("\nTIP: Make sure MySQL is running and credentials are correct")
        print("If your MySQL password is not 'root', edit line 17 in this script")
    except Exception as e:
        print(f"\n❌ Error: {e}")

if __name__ == "__main__":
    print("="*60)
    print("ADMIN PASSWORD FIX SCRIPT")
    print("="*60)
    fix_admin_password()
