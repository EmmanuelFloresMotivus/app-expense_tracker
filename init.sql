-- Habilitar extensión para UUIDs en Postgres
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- TABLA DE GASTOS (Master)
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL CHECK (total_amount >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- TABLA DE PAGOS (Detail)
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expense_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    payment_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Relación (Foreign Key)
    -- ON DELETE RESTRICT: Impide borrar el gasto si tiene pagos (Tu regla de negocio, ahora a nivel DB)
    CONSTRAINT fk_expense
        FOREIGN KEY (expense_id) 
        REFERENCES expenses(id)
        ON DELETE RESTRICT
);

-- ÍNDICES PARA OPTIMIZACIÓN
-- Como siempre buscamos pagos por expense_id, creamos un índice aquí.
CREATE INDEX idx_payments_expense_id ON payments(expense_id);