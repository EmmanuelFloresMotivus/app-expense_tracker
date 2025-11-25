import { BrowserRouter, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import ExpenseDetail from "./pages/ExpenseDetail";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        {/* Ruta Paramétrica */}
        <Route path="/expense/:id" element={<ExpenseDetail />} />
      </Routes>
    </BrowserRouter>
  );
 
}

export default App
