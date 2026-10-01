// import .env file
import 'dotenv/config'
// for database
import mysql from 'mysql2/promise'

// connection to database
const connection = await mysql.createConnection({
    host: process.env.DB_HOST, 
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
})

export { connection }