import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import {
  AnnouncementBar,
  Header,
  SearchModal,
  WishlistDrawer,
  AccountModal,
  ConciergeButton,
  Footer,
  ToastStack,
  PreviewModeBanner,
} from './components/GlobalChrome';
import { CartDrawer, CheckoutModal } from './components/CartDrawer';
import {
  ProductDetailModal,
  CustomizationModal,
  SizeGuideModal,
} from './components/Modals';

import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import KidsPage from './pages/KidsPage';
import AboutPage from './pages/AboutPage';
import LegalPage from './pages/LegalPage';
import AdminPage from './pages/AdminPage';
import WelcomeSplash from './components/WelcomeSplash';

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  const { setActiveProduct, setCustomizeProduct, setCartOpen } = useStore();
  useEffect(() => {
    setActiveProduct(null);
    setCustomizeProduct(null);
    setCartOpen(false);
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
};

export function App() {
  return (
    <HashRouter>
      <StoreProvider>
        <WelcomeSplash />
        <ScrollManager />
        <AnnouncementBar />
        <Header />
        <main id="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menswear" element={<CollectionPage gender="men" />} />
            <Route path="/womenswear" element={<CollectionPage gender="women" />} />
            <Route path="/kids" element={<KidsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/legal" element={<LegalPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <Footer />
        <ConciergeButton />
        <PreviewModeBanner />

        {/* Global Overlays & Drawers */}
        <SearchModal />
        <WishlistDrawer />
        <AccountModal />
        <CartDrawer />
        <CheckoutModal />
        <ProductDetailModal />
        <CustomizationModal />
        <SizeGuideModal />
        <ToastStack />
      </StoreProvider>
    </HashRouter>
  );
}

export default App;
