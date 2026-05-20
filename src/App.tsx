import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ReactLenis } from 'lenis/react';
import { ShopProvider } from './context/ShopContext';
import { StorefrontShell } from './components/StorefrontShell';
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetail } from './pages/ProductDetail';
import { Wishlist } from './pages/Wishlist';
import { Checkout } from './pages/Checkout';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminSections } from './pages/admin/AdminSections';
import { Auth } from './pages/Auth';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Blogs } from './pages/Blogs';

import { useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <ReactLenis root>
        <ShopProvider>
          <Router>
            <div className="flex flex-col min-h-screen bg-brand-cream text-brand-charcoal overflow-x-hidden">
              <StorefrontShell>
                <main className="flex-grow w-full min-w-0 overflow-x-hidden">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/blogs" element={<Blogs />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/auth" element={<Auth />} />

                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminDashboard />} />
                      <Route path="products" element={<AdminProducts />} />
                      <Route path="categories" element={<AdminCategories />} />
                      <Route path="sections" element={<AdminSections />} />
                    </Route>
                  </Routes>
                </main>
              </StorefrontShell>
            </div>
          </Router>
        </ShopProvider>
      </ReactLenis>
    </QueryClientProvider>
  );
}

export default App;
