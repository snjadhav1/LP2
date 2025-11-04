from werkzeug.security import generate_password_hash

# Generate password hash for admin123
password = "admin123"
hashed = generate_password_hash(password)

print("=" * 60)
print("ADMIN PASSWORD HASH GENERATOR")
print("=" * 60)
print(f"\nPlain password: {password}")
print(f"\nHashed password:\n{hashed}")
print("\n" + "=" * 60)
print("\nUse this hash in your database.sql file for the admin user")
print("=" * 60)

# Also generate for the sample users (password123)
password2 = "password123"
hashed2 = generate_password_hash(password2)
print(f"\n\nSample users password: {password2}")
print(f"Hashed password:\n{hashed2}")
print("\n" + "=" * 60)
