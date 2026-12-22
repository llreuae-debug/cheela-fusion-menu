import React, { useState } from 'react';
import {
  UtensilsCrossed,
  QrCode,
  Megaphone,
  Eye,
  Lock,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Upload,
  RotateCcw,
  Loader2,
  Armchair,
  Globe,
} from 'lucide-react';
import { DineInTable, UnifiedStudioProduct, useStore } from '../../context/StoreContext';
import {
  BRAND_LOGO_URL,
  CATEGORIES,
  HERO_PIZZA_IMAGE,
  SPICE_LEVELS,
  VALUE_DEALS,
} from '../../data/menuData';
import { AdminPinGate } from './AdminPinGate';
import { MenuRatesTab } from './MenuRatesTab';
import { ShareableMenuTab } from './ShareableMenuTab';
import { SocialAdStudioTab } from './SocialAdStudioTab';
import { TableQrTab } from './TableQrTab';
import { SeoSyncTab } from './SeoSyncTab';
import { DishArtwork } from '../Doodles';
import { compressImageFile, formatFileSize } from '../../utils/imageUpload';

type AdminTab = 'rates' | 'tables' | 'share' | 'ads' | 'seo' | 'preview';

interface AdminStudioViewProps {
  onExit: () => void;
  onTestTableScan: (table: DineInTable) => void;
  onShowToast: (msg: string) => void;
}

const SESSION_UNLOCK_KEY = 'cheela_admin_unlocked_v1';

const ADMIN_TABS: {
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'rates', label: 'Menu & Rates', shortLabel: 'Rates', icon: UtensilsCrossed },
  { id: 'tables', label: 'Table QR', shortLabel: 'Table QR', icon: Armchair },
  { id: 'share', label: 'Shareable Menu', shortLabel: 'Share', icon: QrCode },
  { id: 'ads', label: 'Social Ad Studio', shortLabel: 'Ads', icon: Megaphone },
  { id: 'seo', label: 'SEO & AI Sync', shortLabel: 'SEO', icon: Globe },
  { id: 'preview', label: 'Live Preview', shortLabel: 'Preview', icon: Eye },
];

export const AdminStudioView: React.FC<AdminStudioViewProps> = ({
  onExit,
  onTestTableScan,
  onShowToast,
}) => {
  const { state, unifiedProducts, updateDealPhoto, updateHeroImage } = useStore();
  const pendingAlertCount = state.waiterAlerts.filter((a) => !a.resolved).length;
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<AdminTab>('rates');
  const [adProduct, setAdProduct] = useState<UnifiedStudioProduct | null>(null);
  const [busyAssetId, setBusyAssetId] = useState<string | null>(null);

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyAssetId('hero');
    try {
      const result = await compressImageFile(file, 1280, 0.85);
      updateHeroImage(result.dataUrl);
      onShowToast(`Hero photo updated (${formatFileSize(result.byteSize)})`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to upload hero photo');
    } finally {
      setBusyAssetId(null);
      e.target.value = '';
    }
  };

  const handleDealFileUpload = async (
    dealId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyAssetId(dealId);
    try {
      const result = await compressImageFile(file, 960, 0.84);
      updateDealPhoto(dealId, result.dataUrl, 'center', 'dark');
      onShowToast(`Deal photo updated (${formatFileSize(result.byteSize)})`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to upload deal photo');
    } finally {
      setBusyAssetId(null);
      e.target.value = '';
    }
  };

  const handleUnlock = () => {
    setUnlocked(true);
    try {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
    } catch {
      // ignore
    }
    onShowToast('Admin Studio unlocked!');
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // ignore
    }
    onShowToast('Admin Studio locked');
  };

  const handleDesignAd = (product: UnifiedStudioProduct) => {
    setAdProduct(product);
    setActiveTab('ads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!unlocked) {
    return <AdminPinGate onUnlock={handleUnlock} onExit={onExit} />;
  }

  const activeMeta = ADMIN_TABS.find((t) => t.id === activeTab) || ADMIN_TABS[0];

  return (
    <div className="min-h-screen bg-[#fffdf5] text-[#111111] flex flex-col lg:flex-row overflow-x-clip">
      {/* Desktop Frosted Left Sidebar (1024px+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 bg-white/85 backdrop-blur-xl border-r border-[#e8dfd3] p-4 sticky top-0 h-screen justify-between print:hidden shadow-xs">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="px-2 pt-1 space-y-2.5">
            <img
              src={BRAND_LOGO_URL}
              alt="Cheela Fusion"
              className="w-full max-w-[180px] h-auto object-contain drop-shadow-[0_3px_6px_rgba(17,17,17,0.45)]"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#e0521f] text-[#ffffff] px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                <span>Admin Studio</span>
              </span>
              <span className="text-[11px] font-semibold text-[#5c534d]">
                /admin
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5" aria-label="Admin navigation">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const showBadge = tab.id === 'tables' && pendingAlertCount > 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full min-h-[46px] px-3.5 rounded-[14px] text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#111111] text-[#ffffff] border-[#111111] shadow-sm'
                      : 'text-[#2c2521] border-transparent hover:text-[#111111] hover:bg-[#f4efe9]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {showBadge && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#e0521f] text-[#ffffff] text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {pendingAlertCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Controls */}
        <div className="space-y-2 pt-4 border-t border-[#e8dfd3]">
          <button
            type="button"
            onClick={onExit}
            className="btn-green w-full min-h-[44px] px-3.5 rounded-[12px] text-[#ffffff] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[#f4efe9] border border-[#d5ccc2] text-[#2c2521] hover:text-[#111111] hover:bg-[#e8dfd3] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Studio</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Frosted Header (<1024px) */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-[#e8dfd3] px-3 py-2.5 flex items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="w-10 h-10 rounded-[12px] bg-[#f4efe9] border border-[#d5ccc2] text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Back to Storefront"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <img
            src={BRAND_LOGO_URL}
            alt="Cheela Fusion"
            className="h-9 w-auto object-contain shrink-0 drop-shadow-[0_2px_4px_rgba(17,17,17,0.45)]"
          />
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#e0521f] leading-none">
              Admin Studio
            </div>
            <div className="font-bold text-base leading-tight truncate text-[#111111]">
              {activeMeta.label}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLock}
          className="min-h-[40px] px-3 rounded-[12px] bg-[#f4efe9] border border-[#d5ccc2] text-[#111111] text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Lock</span>
        </button>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 px-3.5 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-12">
        <div className="max-w-[1220px] mx-auto space-y-5">
          {/* Workspace Page Heading */}
          <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#e0521f]">
                Live Back-Office · {unifiedProducts.length} Synced Products
              </p>
              <h2 className="font-extrabold text-[clamp(1.85rem,4vw,2.6rem)] leading-tight text-[#111111] mt-1">
                {activeMeta.label}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExit}
                className="btn-yellow min-h-[42px] px-4 rounded-xl text-[#111111] text-xs font-extrabold border border-[#111111] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Tab Content */}
          {activeTab === 'rates' && (
            <MenuRatesTab onDesignAd={handleDesignAd} onShowToast={onShowToast} />
          )}

          {activeTab === 'tables' && (
            <TableQrTab
              onTestScanView={onTestTableScan}
              onShowToast={onShowToast}
            />
          )}

          {activeTab === 'share' && (
            <ShareableMenuTab onShowToast={onShowToast} />
          )}

          {activeTab === 'ads' && (
            <SocialAdStudioTab
              initialProduct={adProduct}
              onShowToast={onShowToast}
            />
          )}

          {activeTab === 'seo' && <SeoSyncTab onShowToast={onShowToast} />}

          {activeTab === 'preview' && (
            <div className="space-y-6">
              {/* Hero Showcase Photo Manager */}
              <div className="glass-card-static rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-2xl leading-none text-[#111111]">
                      Hero Showcase Photo Manager
                    </h3>
                    <p className="text-xs text-[#3a322d] mt-1">
                      Syncs live to the homepage banner, About showcase, and Open Graph share image.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="btn-yellow min-h-[40px] px-3.5 rounded-xl text-[#111111] text-xs font-black border border-[#111111] inline-flex items-center gap-1.5 cursor-pointer">
                      {busyAssetId === 'hero' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Optimizing...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Hero Photo</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHeroFileUpload}
                        className="sr-only"
                      />
                    </label>
                    {state.heroImage !== HERO_PIZZA_IMAGE && (
                      <button
                        type="button"
                        onClick={() => {
                          updateHeroImage(HERO_PIZZA_IMAGE);
                          onShowToast('Hero photo reset to default');
                        }}
                        className="glass-pill min-h-[40px] px-3 rounded-xl text-[#111111] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="aspect-[16/9] max-h-[260px] w-full rounded-2xl overflow-hidden border border-[#d5ccc2] bg-[#f4efe9]">
                  <DishArtwork
                    image={state.heroImage}
                    artKey="pizza-cheela-special"
                    name="Cheela Fusion Hero Showcase"
                    className="w-full h-full"
                  />
                </div>
              </div>

              {/* Live Value Deals Photo Manager */}
              <div className="glass-card-static rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-2xl leading-none text-[#111111]">
                      Value Deals &amp; Combo Photography
                    </h3>
                    <p className="text-xs text-[#3a322d] mt-1">
                      Live overview of all {CATEGORIES.length} Cheela Fusion categories and {state.deals.length} value bundles. Upload custom composite photos anytime.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExit}
                    className="btn-green min-h-[42px] px-4 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] cursor-pointer"
                  >
                    Open Storefront →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {state.deals.map((deal) => {
                    const defaultDeal = VALUE_DEALS.find((d) => d.id === deal.id);
                    const isCustom =
                      defaultDeal && deal.image !== defaultDeal.image;
                    return (
                      <div
                        key={deal.id}
                        className="sketch-card-yellow rounded-2xl overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] w-full bg-[#f4efe9] border-b border-[#e2d8cc] overflow-hidden">
                          <DishArtwork
                            image={deal.image}
                            artKey={`deal-${deal.id}`}
                            name={`${deal.title} ${deal.subtitle || ''}`.trim()}
                            imagePosition={deal.imagePosition}
                            imageSurface={deal.imageSurface}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FFD400] text-[#111111]">
                                Deal {deal.dealNumber}
                              </span>
                              <span className="font-mono font-black text-sm text-[#c64112]">
                                PKR {deal.price.toLocaleString('en-PK')}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-sm leading-tight text-[#111111]">
                              {deal.title} {deal.subtitle || ''}
                            </h4>
                            <p className="text-[11px] text-[#3a322d] leading-snug">
                              {deal.description}
                            </p>
                            {deal.originalWorth > deal.price && (
                              <p className="text-[10px] font-black text-[#FF3B1D] line-through">
                                Worth PKR {deal.originalWorth.toLocaleString('en-PK')}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <label className="flex-1 btn-yellow min-h-[38px] px-3 rounded-xl text-[#111111] text-[11px] font-black border border-[#111111] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                              {busyAssetId === deal.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Uploading...</span>
                                </>
                              ) : (
                                <>
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>{deal.image ? 'Replace Photo' : 'Upload Photo'}</span>
                                </>
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleDealFileUpload(deal.id, e)}
                                className="sr-only"
                              />
                            </label>
                            {isCustom && defaultDeal && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateDealPhoto(
                                    deal.id,
                                    defaultDeal.image,
                                    defaultDeal.imagePosition,
                                    defaultDeal.imageSurface
                                  );
                                  onShowToast(`Deal ${deal.dealNumber} photo reset`);
                                }}
                                className="w-[38px] h-[38px] rounded-xl glass-pill text-[#111111] flex items-center justify-center cursor-pointer"
                                title="Reset deal photo"
                                aria-label={`Reset Deal ${deal.dealNumber} photo`}
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Storefront Cards Preview */}
              <div className="glass-card-static rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-2xl leading-none text-[#111111]">
                      Live Storefront Dish Snapshot
                    </h3>
                    <p className="text-xs text-[#3a322d] mt-1">
                      Showing live PKR rates, variant pricing, photography &amp; stock status.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExit}
                    className="btn-yellow min-h-[42px] px-4 rounded-xl text-[#111111] text-xs font-extrabold border border-[#111111] cursor-pointer"
                  >
                    Open Storefront →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {unifiedProducts
                    .filter((p) => p.kind === 'menu')
                    .slice(0, 8)
                    .map((p) => {
                      const spice = SPICE_LEVELS[p.spiceLevel];
                      return (
                        <div
                          key={p.uid}
                          className={`glass-card-sm rounded-2xl p-3 space-y-2 ${
                            !p.available ? 'opacity-65' : ''
                          }`}
                        >
                          <div className="aspect-[4/3] rounded-xl bg-[#f4efe9] border border-[#d5ccc2] overflow-hidden relative">
                            <DishArtwork
                              image={p.image}
                              artKey={p.artKey || p.category}
                              name={p.name}
                              imagePosition={p.imagePosition}
                              imageSurface={p.imageSurface}
                              className="w-full h-full"
                            />
                            {!p.available && (
                              <span className="absolute inset-0 bg-[#111111]/75 text-white font-black text-xs uppercase flex items-center justify-center">
                                Sold Out
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="px-1.5 py-0.5 rounded-full text-[9px] font-black border border-[#d5ccc2]"
                                style={{
                                  backgroundColor: spice.accent,
                                  color: spice.badgeText,
                                }}
                              >
                                {spice.shortLabel}
                              </span>
                              <span className="font-mono font-black text-xs text-[#c64112]">
                                PKR {p.price}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-sm mt-1 truncate text-[#111111]">
                              {p.name}
                            </h4>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Frosted Bottom Tab Navigation (<1024px) */}
      <nav
        aria-label="Admin mobile tabs"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass-elevated border-x-0 border-b-0 px-2 pt-1.5 pb-safe print:hidden"
      >
        <div className="grid grid-cols-6 gap-1">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const showBadge = tab.id === 'tables' && pendingAlertCount > 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFD400] text-[#111111]'
                    : 'text-[#3a322d]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">{tab.shortLabel}</span>
                {showBadge && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF3B1D] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {pendingAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
