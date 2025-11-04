from dotenv import load_dotenv
import os
import mysql.connector

# Load environment variables
load_dotenv()

print("=" * 60)
print("TESTING CLEVER CLOUD DATABASE CONNECTION")
print("=" * 60)
print()

# Display credentials (hiding password)
print("Database Credentials:")
print(f"  Host: {os.getenv('DB_HOST')}")
print(f"  User: {os.getenv('DB_USER')}")
print(f"  Database: {os.getenv('DB_NAME')}")
print(f"  Port: {os.getenv('DB_PORT')}")
print(f"  Password: {'*' * len(os.getenv('DB_PASSWORD', ''))}")
print()

# Test connection
try:
    print("Attempting to connect...")
    conn = mysql.connector.connect(
        host=os.getenv('DB_HOST'),
        user=os.getenv('DB_USER'),
        password=os.getenv('DB_PASSWORD'),
        database=os.getenv('DB_NAME'),
        port=int(os.getenv('DB_PORT', 3306))
    )
    
    print("✅ SUCCESS! Database connected successfully!")
    print(f"✅ Connection status: {conn.is_connected()}")
    print()
    
    # Get database name
    cursor = conn.cursor()
    cursor.execute('SELECT DATABASE()')
    db_name = cursor.fetchone()
    print(f"✅ Connected to database: {db_name[0]}")
    print()
    
    # Get tables
    cursor.execute('SHOW TABLES')
    tables = cursor.fetchall()
    print(f"✅ Tables found: {len(tables)}")
    
    if tables:
        print("\nTables in database:")
        for table in tables:
            print(f"  - {table[0]}")
            
        # Check if required tables exist
        print()
        required_tables = ['users', 'events', 'help_requests', 'messages', 
                          'contact_messages', 'event_registrations']
        existing_tables = [t[0] for t in tables]
        
        print("Required tables check:")
        for req_table in required_tables:
            if req_table in existing_tables:
                print(f"  ✅ {req_table} - exists")
            else:
                print(f"  ⚠️  {req_table} - MISSING (need to import database.sql)")
    else:
        print("\n⚠️  No tables found! You need to import database.sql")
    
    cursor.close()
    conn.close()
    print()
    print("=" * 60)
    print("DATABASE CONNECTION TEST SUCCESSFUL!")
    print("=" * 60)
    
except mysql.connector.Error as e:
    print(f"❌ DATABASE CONNECTION ERROR:")
    print(f"   {e}")
    print()
    print("Possible issues:")
    print("  - Check if database credentials are correct")
    print("  - Verify network connection")
    print("  - Ensure Clever Cloud database is active")
    
except Exception as e:
    print(f"❌ UNEXPECTED ERROR: {e}")
