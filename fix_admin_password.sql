

USE LP2;

-- Update admin user password with correct hash for 'admin123'
UPDATE users 
SET password = 'pbkdf2:sha256:600000$9lxxGRuBNvEFI2Dc$c219b433da1552165864868a9e5332284940130e2cca9f59a62308aaebaf5e90'
WHERE email = 'admin@digitalliteracy.com' AND role = 'Admin';

-- Verify the update
SELECT id, name, email, role, 
       CONCAT(LEFT(password, 30), '...') as password_preview 
FROM users 
WHERE email = 'admin@digitalliteracy.com';


SELECT 'Admin password successfully updated to: admin123' as Status;
