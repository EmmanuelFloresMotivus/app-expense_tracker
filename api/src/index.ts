import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkDatabaseConnection } from './config/db';
import expenseRoutes from './routes/expenseRoutes'; // Importamos las rutas

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --- MIDDLEWARES GLOBALES ---
app.use(cors()); // Habilita conexiones desde React
app.use(express.json()); // Parsea el body de los requests a JSON

// --- RUTAS DE CHEQUEO (Health Check) ---
app.get('/api/health', (req: Request, res: Response) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        service: 'Expense Tracker API' 
    });
});

// --- MONTAJE DE RUTAS ---
// Todas las rutas de gastos y pagos estarán bajo /api/expenses
app.use('/api/expenses', expenseRoutes);

// --- INICIAR SERVIDOR ---
app.listen(PORT, async () => {
    console.log(`🚀 Servidor Backend corriendo en http://localhost:${PORT}`);
    
    // Verificamos conexión a DB al arrancar
    await checkDatabaseConnection();
});