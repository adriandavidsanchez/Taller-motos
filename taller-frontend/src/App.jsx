import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import OrderList from './pages/OrderList';
import CreateOrder from './pages/CreateOrder';
import OrderDetail from './pages/OrderDetail';

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/"           element={<OrderList />} />
        <Route path="/new"        element={<CreateOrder />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
      </Routes>
    </div>
  );
}

export default App;