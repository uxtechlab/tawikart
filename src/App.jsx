import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import OrdersDrawer from './components/OrdersDrawer';
import AIConcierge from './components/AIConcierge';
import SettingsModal from './components/SettingsModal';
import LoginModal from './components/LoginModal';
import RoleGuard from './components/RoleGuard';
import ToastContainer from './components/ToastContainer';
import MarketplacePage from './pages/MarketplacePage';
import StorefrontPage from './pages/StorefrontPage';
import LoginPage from './pages/LoginPage';
import DocsPage from './pages/DocsPage';
import CustomerPortal from './pages/CustomerPortal';
import SellerPortal from './pages/SellerPortal';
import AdminPortal from './pages/AdminPortal';

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1C1917]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<MarketplacePage />} />
              <Route path="/product/:productId" element={<MarketplacePage />} />
              <Route path="/shop/:sellerSlug" element={<StorefrontPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route
                path="/account"
                element={
                  <RoleGuard allowedRoles={['customer', 'seller', 'admin']}>
                    <CustomerPortal />
                  </RoleGuard>
                }
              />
              <Route
                path="/sell"
                element={
                  <RoleGuard allowedRoles={['seller', 'admin']}>
                    <SellerPortal initialTab="studio" />
                  </RoleGuard>
                }
              />
              <Route
                path="/seller"
                element={
                  <RoleGuard allowedRoles={['seller', 'admin']}>
                    <SellerPortal initialTab="studio" />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin"
                element={
                  <RoleGuard allowedRoles={['admin']}>
                    <AdminPortal />
                  </RoleGuard>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
          <MobileBottomNav />
          <CartDrawer />
          <WishlistDrawer />
          <OrdersDrawer />
          <AIConcierge />
          <SettingsModal />
          <LoginModal />
          <ToastContainer />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}
