import React, { useState } from 'react';
import {
  Utensils,
  Bell,
  Receipt,
  X,
  Check,
  MapPin,
  Users,
  ArrowLeftRight,
} from 'lucide-react';
import { DineInTable, TableZone } from '../context/StoreContext';

/* ==================== STICKY TOP DINE-IN BADGE ==================== */
export const DineInStickyBadge: React.FC<{
  tableLabel: string;
  tableZone?: TableZone;
  onChangeTable: () => void;
}> = ({ tableLabel, tableZone, onChangeTable }) => (
  <div className="sticky top-[62px] md:top-[70px] z-25 px-3 sm:px-4 pt-2 pointer-events-none">
    <div className="max-w-[1280px] mx-auto flex justify-center">
      <div className="pointer-events-auto glass-elevated rounded-full pl-3.5 pr-2 py-1.5 border-[#e0521f]/55 shadow-[0_10px_30px_rgba(0,0,0,0.45)] flex items-center gap-2.5 text-xs sm:text-sm max-w-full">
        <span className="w-7 h-7 rounded-full bg-[#e0521f] text-[#ffffff] flex items-center justify-center shrink-0">
          <Utensils className="w-3.5 h-3.5" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex items-center gap-1.5 truncate">
          <span className="font-extrabold text-[#181412] truncate">
            Dine In • {tableLabel}
          </span>
          {tableZone && (
            <span className="hidden sm:inline text-[11px] font-semibold text-[#5c534d]">
              ({tableZone})
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onChangeTable}
          className="min-h-[32px] px-3 rounded-full bg-white/12 hover:bg-[#e0521f] text-[#e0521f] hover:text-[#181412] border border-white/60 text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="w-3 h-3" />
          <span>Change Table</span>
        </button>
      </div>
    </div>
  </div>
);

/* ==================== CHANGE TABLE MODAL ==================== */
export const TablePickerModal: React.FC<{
  isOpen: boolean;
  tables: DineInTable[];
  activeTableId?: string;
  onSelect: (table: DineInTable) => void;
  onClearToDelivery: () => void;
  onClose: () => void;
}> = ({
  isOpen,
  tables,
  activeTableId,
  onSelect,
  onClearToDelivery,
  onClose,
}) => {
  if (!isOpen) return null;
  const activeTables = tables.filter((t) => t.active);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000000]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Select Dine-In Table"
    >
      <div
        className="w-full max-w-md glass-elevated rounded-[26px] overflow-hidden animate-pop-in text-[#181412]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#e0521f]/18 border-b border-white/60 flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-2xl leading-none">
              Switch Dine-In Table
            </h3>
            <p className="text-[11px] text-[#5c534d] mt-0.5">
              Choose your current table so our kitchen serves right to your seat
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f9f4ec] border border-white/60 flex items-center justify-center cursor-pointer"
            aria-label="Close table switcher"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
          {activeTables.length === 0 ? (
            <p className="text-sm text-[#5c534d] text-center py-6">
              No active tables configured right now.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeTables.map((tbl) => {
                const selected = activeTableId === tbl.id;
                return (
                  <button
                    key={tbl.id}
                    type="button"
                    onClick={() => onSelect(tbl)}
                    className={`min-h-[58px] p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[#e0521f] text-[#ffffff] border-white/60 shadow-[0_8px_20px_rgba(255,212,0,0.28)]'
                        : 'bg-[#f9f4ec] text-[#181412] border-white/18 hover:bg-white/[0.12]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm leading-tight truncate">
                        {tbl.label}
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 flex items-center gap-2 ${
                          selected ? 'text-[#181412]/75' : 'text-[#5c534d]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" />
                          {tbl.zone}
                        </span>
                        {tbl.capacity ? (
                          <span className="inline-flex items-center gap-0.5">
                            <Users className="w-3 h-3" />
                            {tbl.capacity}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {selected && <Check className="w-4 h-4 shrink-0" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onClearToDelivery}
            className="w-full min-h-[42px] rounded-xl glass-pill text-xs font-bold text-[#5c534d] hover:text-[#181412] cursor-pointer"
          >
            Leave Dine-In &amp; switch to Delivery
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== FLOATING CALL WAITER / REQUEST BILL ==================== */
export const DineInFloatingAssist: React.FC<{
  tableLabel: string;
  cartBarVisible: boolean;
  onRequest: (type: 'waiter' | 'bill') => void;
}> = ({ tableLabel, cartBarVisible, onRequest }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`fixed right-4 z-30 flex flex-col items-end gap-2 ${
        cartBarVisible ? 'bottom-[70px] lg:bottom-6' : 'bottom-5 lg:bottom-6'
      }`}
    >
      {open && (
        <div className="glass-elevated rounded-2xl p-2.5 border-[#e0521f]/45 shadow-2xl space-y-2 w-52 animate-pop-in">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#e0521f] px-1.5">
            {tableLabel} Service
          </p>
          <button
            type="button"
            onClick={() => {
              onRequest('waiter');
              setOpen(false);
            }}
            className="w-full min-h-[44px] px-3 rounded-xl btn-green text-white text-xs font-extrabold border border-white/60 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span>Call Waiter</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onRequest('bill');
              setOpen(false);
            }}
            className="w-full min-h-[44px] px-3 rounded-xl btn-yellow text-[#181412] text-xs font-black border border-white/40 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>Request Bill</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="btn-yellow h-12 px-4 rounded-full text-[#181412] font-extrabold text-xs sm:text-sm border border-white/50 shadow-2xl inline-flex items-center gap-2 cursor-pointer"
        aria-expanded={open}
        aria-label="Call waiter or request bill"
      >
        {open ? (
          <>
            <X className="w-4 h-4" strokeWidth={2.5} />
            <span>Close</span>
          </>
        ) : (
          <>
            <Bell className="w-4 h-4" strokeWidth={2.5} />
            <span className="whitespace-nowrap">Waiter / Bill</span>
          </>
        )}
      </button>
    </div>
  );
};
