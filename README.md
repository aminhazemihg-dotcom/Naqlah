# Naqlah Gift Project

## Database Schema

### Users Table

The `users` table contains the following fields:

- **user_id** (INT, AUTO_INCREMENT, PRIMARY KEY) - Unique identifier for each user
- **full_name** (VARCHAR(255), NOT NULL) - User's full name
- **phone_number** (VARCHAR(20), NOT NULL, UNIQUE) - User's phone number (unique)
- **country** (VARCHAR(100), NOT NULL) - User's country
- **city** (VARCHAR(100), NOT NULL) - User's city
- **password_hash** (VARCHAR(255), NOT NULL) - Hashed password for authentication
- **created_at** (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP) - Account creation timestamp
- **wallet_balance** (DECIMAL(10, 2), DEFAULT 0.00) - Current wallet balance
- **wallet_pending** (DECIMAL(10, 2), DEFAULT 0.00) - Pending wallet transactions
- **wallet_bonus** (DECIMAL(10, 2), DEFAULT 0.00) - Bonus wallet balance

## Installation

1. Make sure you have MySQL or MariaDB installed
2. Run the database script:
   ```bash
   mysql -u root -p < database.sql
   ```

## Database Connection

Update your application configuration with the following database credentials:
- Database: `naqlah_gift`
- Table: `users`
