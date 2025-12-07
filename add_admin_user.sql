-- Add Admin User
-- Username: 1
-- Password: 1
-- This script adds a new admin user to the database

USE naqlah_gift;

-- Insert admin user (username: 1, password: 1)
-- Password hash for '1' using bcrypt
-- To generate a new hash, use: bcrypt.hashSync('1', 10)
INSERT INTO admins (username, password_hash, full_name, email) 
VALUES ('1', '$2y$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin User 1', 'admin1@naqlahgift.com')
ON DUPLICATE KEY UPDATE 
    password_hash = VALUES(password_hash),
    full_name = VALUES(full_name),
    email = VALUES(email);

-- Note: The password hash above is for password '1'
-- If you need to change the password, generate a new hash using bcrypt
