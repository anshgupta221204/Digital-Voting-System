const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function checkData() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    });

    try {
        console.log('--- Database Diagnostic ---');
        const [dbs] = await connection.query('SHOW DATABASES');
        console.log('Available Databases:', dbs.map(db => db.Database).join(', '));

        const targetDb = process.env.DB_NAME;
        if (!dbs.some(db => db.Database.toLowerCase() === targetDb.toLowerCase())) {
            console.log(`ERROR: Database "${targetDb}" does not exist!`);
            return;
        }

        await connection.query(`USE ${targetDb}`);
        console.log(`Using database: ${targetDb}`);

        const [tables] = await connection.query('SHOW TABLES');
        const tableNames = tables.map(t => Object.values(t)[0]);
        console.log('Tables in DB:', tableNames.join(', '));

        for (const table of tableNames) {
            const [[{ count }]] = await connection.query(`SELECT COUNT(*) as count FROM \`${table}\``);
            console.log(`Table "${table}" has ${count} rows.`);
        }

        if (tableNames.includes('Users')) {
            const [users] = await connection.query('SELECT name, email, role FROM Users LIMIT 5');
            console.log('\nSample Users:');
            console.table(users);
        }

        process.exit(0);
    } catch (error) {
        console.error('Diagnostic failed:', error.message);
        process.exit(1);
    } finally {
        await connection.end();
    }
}

checkData();
