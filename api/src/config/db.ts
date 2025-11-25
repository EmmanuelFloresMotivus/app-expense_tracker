import { Pool } from 'pg';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// Validación de seguridad: Fail Fast si no hay URL
if (!process.env.DATABASE_URL) {
    throw new Error('FATAL: DATABASE_URL no está definida en las variables de entorno.');
}

// Configuración del Pool
export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Configuración opcional para producción (SSL)
    // ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Event listeners para monitoreo básico
pool.on('connect', () => {
    // console.log('Base de datos conectada exitosamente'); 
    // Comentado para no ensuciar logs, pero útil para debug
});

pool.on('error', (err) => {
    console.error('Error inesperado en el cliente de PG', err);
    process.exit(-1); // Si la DB se cae, matamos el proceso para que Docker lo reinicie
});

// Función helper para probar conexión al iniciar
export const checkDatabaseConnection = async () => {
    try {
        const res = await pool.query('SELECT NOW()');
        console.log(`✅ Conexión a Base de Datos exitosa: ${res.rows[0].now}`);
    } catch (error) {
        console.error('❌ Error conectando a la Base de Datos:', error);
    }
};