// Script to generate bcrypt hash for admin password
const bcrypt = require('bcryptjs');

const password = '1';
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
    if (err) {
        console.error('Error generating hash:', err);
        return;
    }
    
    console.log('Password:', password);
    console.log('Hash:', hash);
    console.log('\nSQL INSERT statement:');
    console.log(`INSERT INTO admins (username, password_hash, full_name, email) VALUES ('1', '${hash}', 'Admin User 1', 'admin1@naqlahgift.com');`);
});
