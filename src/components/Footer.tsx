import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-charcoal border-t border-brand-border/40 pt-16 pb-8 text-brand-cream/60 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand Info */}
          <div className="space-y-6">
            <Link
              to="/"
              className="font-serif text-2xl tracking-[0.3em] font-light text-brand-cream hover:text-brand-gold transition-colors"
            >
              SUPERIOR TRENDS
            </Link>
            <p className="text-brand-cream/40 leading-relaxed max-w-xs">
              Meticulously designed wardrobe essentials. Featuring the Al Alisha Collection. Curating premium, sustainable textiles that withstand the test of time.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-brand-gold transition-all text-brand-cream/60 hover:scale-105 transform duration-300">
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a href="#" className="hover:text-brand-gold transition-all text-brand-cream/60 hover:scale-105 transform duration-300">
                <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
                </svg>
              </a>
              <a href="#" className="hover:text-brand-gold transition-all text-brand-cream/60 hover:scale-105 transform duration-300">
                <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Shop Directories */}
          <div>
            <h3 className="font-semibold tracking-[0.2em] text-white uppercase text-xs mb-6">Shop</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/shop?category=women" className="hover:text-brand-gold transition-colors">
                  Women's Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=men" className="hover:text-brand-gold transition-colors">
                  Men's Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=accessories" className="hover:text-brand-gold transition-colors">
                  Accessories
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-brand-gold transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/blogs" className="hover:text-brand-gold transition-colors">
                  Style Journal
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-semibold tracking-[0.2em] text-white uppercase text-xs mb-6">Customer Care</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-brand-gold transition-colors">
                  Shipping & Returns
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-gold transition-colors">
                  Sizing Guide
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-gold transition-colors">
                  Sustainability Policy
                </a>
              </li>
              <li>
                <Link to="/about" className="hover:text-brand-gold transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-gold transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div className="space-y-6">
            <h3 className="font-semibold tracking-[0.2em] text-white uppercase text-xs mb-4">Newsletter</h3>
            <p className="text-white/40 leading-relaxed">
              Subscribe to unlock early collections access and editorial updates.
            </p>
            <form onSubmit={handleSubscribe} className="relative flex items-center border-b border-white/20 focus-within:border-brand-gold transition-all duration-300 pb-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent border-0 text-white placeholder-white/30 focus:outline-none focus:ring-0 text-sm tracking-wide"
                required
              />
              <button
                type="submit"
                className="text-white hover:text-brand-gold transition-colors ml-2"
                aria-label="Subscribe"
              >
                <ArrowRight size={18} />
              </button>
            </form>
            {subscribed && (
              <p className="text-brand-gold text-xs italic tracking-wider">
                Thank you. You have been added to our exclusive list.
              </p>
            )}
          </div>
        </div>

        {/* Legal block */}
        <div className="border-t border-brand-border/10 pt-8 mt-12 flex flex-col md:flex-row justify-between items-center text-xs text-brand-cream/30">
          <p>&copy; {currentYear} SUPERIOR TRENDS. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-brand-gold transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-brand-gold transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
