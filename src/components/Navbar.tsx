import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X, User, Truck } from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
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
            
            {/* Left: Brand Logo & Title */}
            <Link to="/" className="flex items-center space-x-2 sm:space-x-3 group shrink-0 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-[#8b1a2a] to-[#d4af37] flex items-center justify-center shadow-inner shrink-0">
                <span className="font-serif text-white font-bold text-sm sm:text-base tracking-tighter">ST</span>
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-display font-extrabold text-base sm:text-lg md:text-xl tracking-tight text-[#8b1a2a] group-hover:text-brand-gold transition-colors duration-300 truncate">
                  Superior Trends
                </span>
                <span className="hidden sm:block text-[8px] sm:text-[9px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#d4af37] truncate">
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
            <div className="flex items-center space-x-1 sm:space-x-3">
              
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

              {/* Mobile Search Button */}
              <button 
                onClick={() => navigate('/shop')}
                className="lg:hidden text-brand-charcoal hover:text-[#8b1a2a] p-2 transition-colors"
                aria-label="Search Catalog"
              >
                <Search size={18} />
              </button>

              {/* User Account */}
              {user ? (
                <div className="hidden sm:flex items-center gap-2">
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
                <Link to="/auth" className="text-brand-charcoal hover:text-[#8b1a2a] p-2 transition-colors" aria-label="Account">
                  <User size={18} />
                </Link>
              )}

              {/* Wishlist Indicator */}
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

              {/* Mobile Burger Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden text-[#8b1a2a] hover:text-[#8b1a2a]/80 p-2 transition-colors"
                aria-label="Toggle Navigation Drawer"
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-100 bg-white shadow-inner"
            >
              <div className="px-4 pt-2 pb-6 space-y-2">
                {/* Search in Drawer */}
                <form onSubmit={handleSearchSubmit} className="relative py-2 flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Products..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-full pl-4 pr-10 py-2 text-xs text-brand-charcoal focus:outline-none focus:border-[#8b1a2a] focus:bg-white transition-all"
                  />
                  <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#8b1a2a]">
                    <Search size={14} />
                  </button>
                </form>

                {navLinks.map((link) => {
                  if (link.name === 'Shop') {
                    return (
                      <div key={link.name} className="border-b border-gray-50 pb-2">
                        <Link
                          to={link.path}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block text-sm font-bold tracking-wider uppercase text-brand-charcoal hover:text-[#8b1a2a] py-2.5 transition-colors"
                        >
                          {link.name}
                        </Link>
                        <div className="pl-4 space-y-3 flex flex-col border-l border-neutral-100 ml-1 max-h-[50vh] overflow-y-auto">
                          <Link
                            to="/shop"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="text-xs uppercase font-bold text-[#8b1a2a] transition-colors"
                          >
                            All Garments
                          </Link>
                          {categories?.map((cat) => (
                            <div key={cat.id} className="space-y-1">
                              <Link
                                to={`/shop?category=${cat.slug}`}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="text-xs uppercase font-bold text-brand-charcoal hover:text-[#8b1a2a] transition-colors block"
                              >
                                {cat.name}
                              </Link>
                              {cat.children?.map((child) => (
                                <Link
                                  key={child.id}
                                  to={`/shop?category=${child.slug}`}
                                  onClick={() => setIsMobileMenuOpen(false)}
                                  className="text-[11px] pl-2 text-brand-charcoal/60 hover:text-[#8b1a2a] transition-colors block"
                                >
                                  {child.name}
                                </Link>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-sm font-bold tracking-wider uppercase text-brand-charcoal hover:text-[#8b1a2a] py-2.5 transition-colors border-b border-gray-50"
                    >
                      {link.name}
                    </Link>
                  );
                })}
                {user && (
                  <div className="sm:hidden pt-3 border-t border-gray-100 space-y-2">
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block text-xs font-bold uppercase text-[#8b1a2a] py-2"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="block text-xs font-bold uppercase text-red-600 py-2 text-left w-full"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
