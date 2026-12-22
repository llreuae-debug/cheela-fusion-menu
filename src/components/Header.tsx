import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  ChevronDown,
  Search,
  ShoppingBag,
  Menu,
  X,
  MessageCircle,
  Settings,
  Receipt,
} from 'lucide-react';
import { PageView, RESTAURANT_INFO } from '../data/menuData';
import { buildWhatsAppQuickUrl } from '../utils/whatsapp';
import { CheelaLogo } from './Doodles';

interface HeaderProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenOrders: () => void;
  onOrderWhatsApp?: () => void;
  selectedBranchId: string;
  onSelectBranch: (branchId: string) => void;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'deals', label: 'Special Deals' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenSearch,
  onOpenOrders,
  onOrderWhatsApp,
  selectedBranchId,
  onSelectBranch,
}) => {
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const branchRef = useRef<HTMLDivElement>(null);

  const selectedBranch =
    RESTAURANT_INFO.branches.find((b) => b.id === selectedBranchId) ||
    RESTAURANT_INFO.branches[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (branchRef.current && !branchRef.current.contains(e.target as Node)) {
        setBranchMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 md:px-6 pt-2.5 sm:pt-3 pb-1 pointer-events-none">
      <div className="pointer-events-auto max-w-[1280px] mx-auto glass-elevated rounded-[20px] px-3 sm:px-5 h-[64px] md:h-[70px] flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0521f] rounded-[14px] cursor-pointer transition-opacity hover:opacity-90"
          aria-label="Cheela – Fusion of Taste Home"
        >
          <CheelaLogo compact className="md:hidden" />
          <CheelaLogo className="hidden md:inline-flex" />
        </button>

        {/* Center Navigation */}
        <nav
          className="hidden lg:flex items-center gap-1 bg-white/35 border border-white/55 rounded-full px-1.5 py-1"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative px-4 py-1.5 rounded-full text-[13.5px] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                  isActive
                    ? 'bg-[#FFD400] text-[#111111] font-extrabold border border-[#111111] shadow-[2px_2px_0px_#111111]'
                    : 'text-[#111111]/85 hover:text-[#111111] hover:bg-[#5AA9E6]/20 font-semibold'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Utilities + WhatsApp CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Branch / Utility Popover */}
          <div className="relative hidden xl:block" ref={branchRef}>
            <button
              type="button"
              onClick={() => setBranchMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 h-9 rounded-full glass-pill hover:bg-white/75 text-[12px] font-semibold text-[#181412] whitespace-nowrap transition-colors cursor-pointer"
              aria-expanded={branchMenuOpen}
              aria-label="Branch & quick tools"
            >
              <MapPin className="w-3.5 h-3.5 text-[#e0521f] shrink-0" />
              <span>{selectedBranch.shortName}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  branchMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {branchMenuOpen && (
              <div className="absolute right-0 mt-3 w-72 rounded-[20px] glass-elevated text-[#181412] p-2.5 z-50 animate-pop-in space-y-2">
                <div>
                  <p className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#e0521f]">
                    Faisalabad Branches
                  </p>
                  <div className="space-y-1">
                    {RESTAURANT_INFO.branches.map((branch) => {
                      const active = branch.id === selectedBranchId;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => {
                            onSelectBranch(branch.id);
                            setBranchMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-[14px] transition-all duration-200 cursor-pointer border ${
                            active
                              ? 'bg-[#f9e4d8]/80 border-[#e0521f]/45'
                              : 'hover:bg-white/60 border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-[#181412]">
                              {branch.name}
                            </span>
                            <span className="text-[11px] font-bold text-[#15803d]">
                              {branch.deliveryTime}
                            </span>
                          </div>
                          <p className="text-xs text-[#5c534d] mt-0.5 leading-snug">
                            {branch.address}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#181412]/10 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setBranchMenuOpen(false);
                      onOpenOrders();
                    }}
                    className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[12px] bg-white/55 hover:bg-white/85 text-xs font-semibold text-[#181412] cursor-pointer transition-colors"
                  >
                    <Receipt className="w-3.5 h-3.5 text-[#e0521f]" />
                    <span>My Orders</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBranchMenuOpen(false);
                      handleNavClick('admin');
                    }}
                    className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[12px] bg-white/55 hover:bg-white/85 text-xs font-semibold text-[#181412] cursor-pointer transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#15803d]" />
                    <span>Admin</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Search Icon */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center glass-pill hover:bg-white/85 text-[#181412] transition-colors cursor-pointer shrink-0"
            aria-label="Search menu"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Shopping Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center glass-pill hover:bg-white/85 text-[#181412] transition-colors cursor-pointer shrink-0"
            aria-label={`Open cart with ${cartCount} items`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#e0521f] text-[#ffffff] text-[10.5px] font-bold flex items-center justify-center border-2 border-white tabular-nums shadow-sm">
                {cartCount}
              </span>
            )}
          </button>

          {/* Primary WhatsApp Order CTA */}
          {onOrderWhatsApp ? (
            <button
              type="button"
              onClick={onOrderWhatsApp}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full btn-green text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Order</span>
            </button>
          ) : (
            <a
              href={buildWhatsAppQuickUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full btn-green text-[13px] font-semibold whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Order</span>
            </a>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center glass-pill hover:bg-white/85 text-[#181412] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Glass Menu Drawer */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto lg:hidden max-w-[1280px] mx-auto mt-2 glass-elevated rounded-[20px] p-4 animate-pop-in">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full min-h-[44px] text-left px-4 py-2.5 rounded-[14px] font-medium text-[15px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#181412] text-[#ffffff] font-semibold'
                      : 'text-[#181412] hover:bg-white/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-[#181412]/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                onSelectBranch(
                  selectedBranchId === 'gatwala' ? 'civil-lines' : 'gatwala'
                )
              }
              className="min-h-[40px] flex items-center gap-1.5 text-sm text-[#181412] font-medium cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#e0521f]" />
              <span>{selectedBranch.name}</span>
            </button>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrders();
                }}
                className="min-h-[40px] flex items-center gap-1.5 text-sm text-[#181412] font-semibold cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-[#e0521f]" />
                <span>My Orders</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="min-h-[40px] flex items-center gap-1.5 text-sm text-[#15803d] font-semibold cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          <a
            href={buildWhatsAppQuickUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 btn-green w-full h-11 rounded-full font-semibold text-sm flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Order · {RESTAURANT_INFO.whatsappDisplay}</span>
          </a>
        </div>
      )}
    </header>
  );
};
