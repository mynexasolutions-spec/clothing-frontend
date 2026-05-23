import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X, User, Truck, ChevronDown } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import { useCategories } from '../hooks/useProducts';
import { FREE_SHIPPING_MIN_INR } from '../lib/formatCurrency';

export const Navbar: React.FC = () => {
  const { wishlist, cartCount, setIsCartOpen } = useShop();
  const { user, logout } = useAuthStore();
  const { data: categories } = useCategories();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [shopExpanded, setShopExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setShopExpanded(false);
  };

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShopExpanded(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      closeMobileMenu();
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Blogs', path: '/blogs' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  return (
    <>
      {/* Announcement Bar - Naye Leithe Styling */}
      <div className="bg-[#8b1a2a] text-white text-[9px] sm:text-xs uppercase py-1.5 px-2 sm:px-3 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 font-bold tracking-wider select-none text-center">
        <Truck size={12} className="shrink-0 hidden sm:inline" />
        <span className="leading-tight">FREE SHIPPING OVER ₹{FREE_SHIPPING_MIN_INR.toLocaleString('en-IN')}</span>
        <span className="opacity-60 hidden sm:inline">•</span>
        <Link to="/shop" className="underline hover:text-brand-gold font-bold transition-colors">
          Shop Now
        </Link>
      </div>

      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-100 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
            
            <Link to="/" className="flex items-center gap-2 sm:gap-3 group shrink-0 min-w-0 max-w-[55%] sm:max-w-none" onClick={closeMobileMenu}>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-[#8b1a2a] to-[#d4af37] flex items-center justify-center shadow-inner shrink-0">
                <span className="font-display text-white font-extrabold text-sm sm:text-base">ST</span>
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-display font-extrabold text-sm sm:text-lg md:text-xl tracking-tight text-[#8b1a2a] truncate uppercase">
                  Superior Trends
                </span>
                <span className="hidden sm:block text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.15em] text-[#d4af37] truncate">
                  Al Alisha Collection
                </span>
              </div>
            </Link>

            {/* Center: Main Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => {
                if (link.name === 'Shop') {
                  return (
                    <div key={link.name} className="relative group py-1.5">
                      <Link
                        to={link.path}
                        className={`text-[13px] font-bold uppercase tracking-wider transition-colors relative py-1.5 ${
                          location.pathname.startsWith('/shop')
                            ? 'text-[#8b1a2a]'
                            : 'text-brand-charcoal/70 hover:text-[#8b1a2a]'
                        }`}
                      >
                        {link.name}
                        {location.pathname.startsWith('/shop') && (
                          <motion.div
                            layoutId="nav-underline"
                            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8b1a2a]"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          />
                        )}
                      </Link>

                      {/* Dropdown Mega Menu for Categories */}
                      <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 hidden group-hover:block bg-[#FDFBF7] border border-neutral-100 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-300 w-[720px] p-6 text-left rounded-lg">
                        <div className="grid grid-cols-3 gap-6">
                          {categories?.map((cat) => (
                            <div key={cat.id} className="space-y-3">
                              {/* Parent Category Header */}
                              <h4 className="text-xs uppercase tracking-widest text-[#8b1a2a] font-bold border-b border-[#8b1a2a]/20 pb-2">
                                {cat.name}
                              </h4>
                              {/* Subcategory Links */}
                              <div className="flex flex-col space-y-2">
                                {cat.children && cat.children.length > 0 ? (
                                  cat.children.map((child) => (
                                    <Link
                                      key={child.id}
                                      to={`/shop?category=${child.slug}`}
                                      className="text-xs text-neutral-600 hover:text-[#8b1a2a] tracking-wider transition-colors font-medium"
                                    >
                                      {child.name}
                                    </Link>
                                  ))
                                ) : (
                                  <Link
                                    to={`/shop?category=${cat.slug}`}
                                    className="text-xs text-neutral-600 hover:text-[#8b1a2a] tracking-wider transition-colors font-medium"
                                  >
                                    All {cat.name}
                                  </Link>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Mega Menu Footer */}
                        <div className="mt-6 pt-4 border-t border-neutral-100/60 flex justify-end">
                          <Link
                            to="/shop"
                            className="text-xs font-bold uppercase tracking-widest text-neutral-800 hover:text-[#8b1a2a] transition-colors flex items-center gap-1"
                          >
                            Explore Collections &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`text-[13px] font-bold uppercase tracking-wider transition-colors relative py-1.5 ${
                      location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path))
                        ? 'text-[#8b1a2a]'
                        : 'text-brand-charcoal/70 hover:text-[#8b1a2a]'
                    }`}
                  >
                    {link.name}
                    {(location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path))) && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8b1a2a]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Actions (Search, User Account, Wishlist, Cart) */}
            <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
              {/* Search Box - Built-in Alignment */}
              <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative mr-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Products..."
                  className="bg-gray-50 border border-gray-200 rounded-full pl-4 pr-10 py-1.5 text-xs text-brand-charcoal placeholder-gray-400 focus:outline-none focus:border-[#8b1a2a] focus:bg-white w-48 xl:w-56 transition-all"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#8b1a2a] transition-colors">
                  <Search size={14} />
                </button>
              </form>

              {/* User Account — desktop / tablet */}
              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    to="/orders"
                    className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/70 hover:text-[#8b1a2a] px-2"
                  >
                    Orders
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="text-xs font-bold uppercase tracking-wider text-[#8b1a2a] hover:text-brand-gold transition-colors px-2 py-1 border border-[#8b1a2a] rounded"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={() => logout()}
                    className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/60 hover:text-red-600 transition-colors px-2 py-1 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link to="/auth" className="hidden md:flex text-brand-charcoal hover:text-[#8b1a2a] p-2 transition-colors" aria-label="Account">
                  <User size={18} />
                </Link>
              )}

              <Link to="/wishlist" className="text-brand-charcoal hover:text-[#8b1a2a] p-2 relative transition-colors" aria-label="Wishlist">
                <Heart size={18} className={wishlist.length > 0 ? 'fill-[#8b1a2a] text-[#8b1a2a]' : ''} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#8b1a2a] text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="text-brand-charcoal hover:text-[#8b1a2a] p-2 relative transition-colors"
                aria-label="Cart"
              >
                <ShoppingBag size={18} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand-gold text-brand-charcoal text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden text-[#8b1a2a] p-2 transition-colors"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu — full-screen overlay (does not push page content) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 z-[60] bg-brand-charcoal/50 backdrop-blur-sm md:hidden"
              aria-label="Close menu"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed top-0 right-0 bottom-0 z-[61] w-[min(100%,20rem)] sm:w-80 bg-white shadow-2xl flex flex-col md:hidden font-display"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
                <span className="font-display font-extrabold text-sm uppercase text-[#8b1a2a] tracking-wide">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={closeMobileMenu}
                  className="p-2 text-brand-charcoal hover:text-[#8b1a2a] rounded-full"
                  aria-label="Close menu"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="px-4 py-3 border-b border-gray-50 shrink-0">
                <div className="relative">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-full pl-4 pr-10 py-2.5 text-sm text-brand-charcoal focus:outline-none focus:border-[#8b1a2a]"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#8b1a2a]"
                    aria-label="Search"
                  >
                    <Search size={16} />
                  </button>
                </div>
              </form>

              <nav className="flex-1 overflow-y-auto overscroll-contain px-4 py-2">
                {navLinks.map((link) => {
                  if (link.name === 'Shop') {
                    const shopActive = location.pathname.startsWith('/shop');
                    return (
                      <div key={link.name} className="border-b border-gray-50">
                        <button
                          type="button"
                          onClick={() => setShopExpanded((o) => !o)}
                          className={`w-full flex items-center justify-between py-3.5 text-sm font-extrabold uppercase tracking-wider ${
                            shopActive ? 'text-[#8b1a2a]' : 'text-brand-charcoal'
                          }`}
                        >
                          <span>Shop</span>
                          <ChevronDown
                            size={18}
                            className={`transition-transform ${shopExpanded ? 'rotate-180 text-[#d4af37]' : ''}`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {shopExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden pb-3"
                            >
                              <div className="pl-3 border-l-2 border-[#d4af37]/40 space-y-3">
                                <Link
                                  to="/shop"
                                  onClick={closeMobileMenu}
                                  className="block text-xs font-bold uppercase text-[#8b1a2a] py-1"
                                >
                                  All Garments
                                </Link>
                                {categories?.map((cat) => (
                                  <div key={cat.id}>
                                    <Link
                                      to={`/shop?category=${cat.slug}`}
                                      onClick={closeMobileMenu}
                                      className="block text-xs font-bold uppercase text-brand-charcoal py-1"
                                    >
                                      {cat.name}
                                    </Link>
                                    {cat.children && cat.children.length > 0 && (
                                      <div className="mt-1 space-y-1 pl-2">
                                        {cat.children.map((child) => (
                                          <Link
                                            key={child.id}
                                            to={`/shop?category=${child.slug}`}
                                            onClick={closeMobileMenu}
                                            className="block text-xs text-brand-text-muted py-0.5"
                                          >
                                            {child.name}
                                          </Link>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  const active =
                    location.pathname === link.path ||
                    (link.path !== '/' && location.pathname.startsWith(link.path));
                  return (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={closeMobileMenu}
                      className={`block py-3.5 text-sm font-extrabold uppercase tracking-wider border-b border-gray-50 transition-colors ${
                        active ? 'text-[#8b1a2a]' : 'text-brand-charcoal hover:text-[#8b1a2a]'
                      }`}
                    >
                      {link.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="shrink-0 px-4 py-4 border-t border-gray-100 space-y-2 bg-[#faf8f5]">
                {user ? (
                  <>
                    <Link
                      to="/orders"
                      onClick={closeMobileMenu}
                      className="block text-xs font-bold uppercase text-brand-charcoal py-2"
                    >
                      My Orders
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        onClick={closeMobileMenu}
                        className="block text-center text-xs font-bold uppercase text-[#8b1a2a] py-2.5 border border-[#8b1a2a]/30 rounded-lg"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        closeMobileMenu();
                      }}
                      className="block w-full text-center text-xs font-bold uppercase text-red-600 py-2.5"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 text-xs font-bold uppercase text-brand-charcoal py-2.5"
                  >
                    <User size={16} /> Sign In
                  </Link>
                )}
                <Link
                  to="/shop"
                  onClick={closeMobileMenu}
                  className="block w-full text-center bg-[#8b1a2a] text-white text-xs font-bold uppercase tracking-widest py-3 rounded-full hover:bg-[#6b1420]"
                >
                  Shop Now
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
