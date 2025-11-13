// PostgreSQL Database Configuration for Ubuntu
import { Pool } from 'pg';

// Database configuration
const dbConfig = {
  user: process.env.DB_USER || 'backup_user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'backup_management',
  password: process.env.DB_PASSWORD || 'your_password',
  port: parseInt(process.env.DB_PORT || '5432'),
};

// Create connection pool
const pool = new Pool(dbConfig);

// Test connection
export const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('Database connected successfully:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
};

// Database query helper
export const query = async (text: string, params?: any[]) => {
  try {
    const result = await pool.query(text, params);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Close connection pool
export const closePool = async () => {
  await pool.end();
};

export default pool;