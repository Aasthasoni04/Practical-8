import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Cart from './components/Cart';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Navbar />
        <Cart />
        <main>
          <Routes>
            <Route path="/"               element={<ProductList />} />
            <Route path="/product/:id"    element={<ProductDetail />} />
            <Route path="/cart"           element={<Checkout />} />
            <Route path="/checkout"       element={<Checkout />} />
          </Routes>
        </main>
      </BrowserRouter>
    </CartProvider>
  );
}
