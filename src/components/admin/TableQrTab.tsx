import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  Plus,
  Search,
  Printer,
  Download,
  Copy,
  Check,
  Pencil,
  Trash2,
  ExternalLink,
  Users,
  MapPin,
  Layers,
  Bell,
  Receipt,
  CheckCircle2,
  X,
  QrCode,
  Sparkles,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  DineInTable,
  TABLE_ZONES,
  TableZone,
  useStore,
} from '../../context/StoreContext';
import { BRAND_LOGO_URL, RESTAURANT_INFO } from '../../data/menuData';
import {
  buildTableDeepLink,
  generateTableTentPng,
} from '../../utils/tableQr';

interface TableQrTabProps {
  onTestScanView: (table: DineInTable) => void;
  onShowToast: (msg: string) => void;
}

const ZONE_FILTERS: ('All' | TableZone)[] = ['All', ...TABLE_ZONES];

function formatAlertTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-PK', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

/* ==================== INLINE TABLE QR CARD ==================== */
const TableCard: React.FC<{
  table: DineInTable;
  qrSvg: string;
  copiedId: string | null;
  downloadingId: string | null;
  onCopyLink: (table: DineInTable) => void;
  onDownloadPng: (table: DineInTable) => void;
  onTestScan: (table: DineInTable) => void;
  onToggleActive: (table: DineInTable) => void;
  onEdit: (table: DineInTable) => void;
  onDelete: (table: DineInTable) => void;
}> = ({
  table,
  qrSvg,
  copiedId,
  downloadingId,
  onCopyLink,
  onDownloadPng,
  onTestScan,
  onToggleActive,
  onEdit,
  onDelete,
}) => {
  const deepLink = buildTableDeepLink(table.id);
  const isCopied = copiedId === table.id;
  const isDownloading = downloadingId === table.id;

  return (
    <article
      className={`glass-card rounded-[24px] p-4 flex flex-col justify-between gap-3.5 ${
        !table.active ? 'opacity-65' : ''
      }`}
    >
      <div className="space-y-3">
        {/* Card Header: Label + Active Toggle */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display font-bold text-2xl leading-none text-[#111111] truncate">
              {table.label}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f4efe9] border border-[#e2d8cc] text-[10px] font-bold text-[#3a322d]">
                <MapPin className="w-2.5 h-2.5 text-[#c64112]" />
                {table.zone}
              </span>
              {table.capacity && table.capacity > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f4efe9] border border-[#e2d8cc] text-[10px] font-bold text-[#3a322d]">
                  <Users className="w-2.5 h-2.5 text-[#1d4ed8]" />
                  {table.capacity} seats
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleActive(table)}
            className={`min-h-[34px] px-2.5 rounded-full border text-[10px] font-black uppercase tracking-wide shrink-0 cursor-pointer transition-colors ${
              table.active
                ? 'bg-[#00C48C]/20 text-[#15803d] border-[#00C48C]/50'
                : 'bg-[#FF3B1D]/20 text-[#FCA5A5] border-[#FF3B1D]/45'
            }`}
            aria-pressed={table.active}
          >
            {table.active ? 'Active' : 'Disabled'}
          </button>
        </div>

        {/* Crisp Solid White Quiet-Zone QR Box */}
        <div className="bg-white rounded-2xl p-3 border-2 border-white/80 shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-center">
          {qrSvg ? (
            <div
              className="w-40 h-40 sm:w-44 sm:h-44 [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
              aria-label={`QR code for ${table.label}`}
            />
          ) : (
            <div className="w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center text-[#141414]/40">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          )}
        </div>

        {/* Deep link preview */}
        <div className="glass-input rounded-xl px-2.5 py-1.5 font-mono text-[10px] text-[#3a322d] truncate" title={deepLink}>
          {deepLink}
        </div>
      </div>

      {/* Card Actions (>=44px tap targets) */}
      <div className="space-y-2 pt-0.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onDownloadPng(table)}
            disabled={isDownloading}
            className="btn-yellow min-h-[44px] px-3 rounded-xl text-[#111111] text-xs font-black border border-[#111111] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            onClick={() => onCopyLink(table)}
            className="glass-pill min-h-[44px] px-3 rounded-xl text-[#111111] hover:bg-[#e8dfd3] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#15803d]" strokeWidth={3} />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-[1fr_auto_auto] gap-2">
          <button
            type="button"
            onClick={() => onTestScan(table)}
            className="btn-green min-h-[44px] px-3 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Test Scan View</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(table)}
            className="glass-pill w-[44px] h-[44px] rounded-xl text-[#111111] hover:bg-[#2563EB] flex items-center justify-center cursor-pointer"
            aria-label={`Edit ${table.label}`}
          >
            <Pencil className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(table)}
            className="glass-pill w-[44px] h-[44px] rounded-xl text-[#FCA5A5] hover:bg-[#FF3B1D] hover:text-white flex items-center justify-center cursor-pointer"
            aria-label={`Delete ${table.label}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

/* ==================== MAIN ADMIN TABLE QR TAB ==================== */
export const TableQrTab: React.FC<TableQrTabProps> = ({
  onTestScanView,
  onShowToast,
}) => {
  const {
    state,
    upsertTable,
    toggleTableActive,
    deleteTable,
    bulkGenerateTables,
    resolveWaiterAlert,
    clearResolvedAlerts,
  } = useStore();

  const tables = state.tables;
  const alerts = state.waiterAlerts;

  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<'All' | TableZone>('All');
  const [qrSvgs, setQrSvgs] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [printMode, setPrintMode] = useState(false);

  // Add / Edit Table Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<DineInTable | null>(null);
  const [formLabel, setFormLabel] = useState('');
  const [formCapacity, setFormCapacity] = useState('4');
  const [formZone, setFormZone] = useState<TableZone>('Indoor AC');
  const [formActive, setFormActive] = useState(true);
  const [formError, setFormError] = useState('');

  // Quick Bulk Generate Modal state
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkFrom, setBulkFrom] = useState('1');
  const [bulkTo, setBulkTo] = useState('10');
  const [bulkZone, setBulkZone] = useState<TableZone>('Ground Floor');
  const [bulkCapacity, setBulkCapacity] = useState('4');

  // Delete Confirm state
  const [deleteTarget, setDeleteTarget] = useState<DineInTable | null>(null);

  // Generate crisp SVG QR codes client-side for every table
  useEffect(() => {
    let mounted = true;
    const generateAll = async () => {
      const next: Record<string, string> = {};
      for (const tbl of tables) {
        const deepLink = buildTableDeepLink(tbl.id);
        try {
          next[tbl.id] = await QRCode.toString(deepLink, {
            type: 'svg',
            margin: 2,
            width: 320,
            errorCorrectionLevel: 'M',
            color: { dark: '#141414', light: '#FFFFFF' },
          });
        } catch {
          next[tbl.id] = '';
        }
      }
      if (mounted) setQrSvgs(next);
    };
    generateAll();
    return () => {
      mounted = false;
    };
  }, [tables]);

  const filteredTables = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tables.filter((t) => {
      if (zoneFilter !== 'All' && t.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        t.label.toLowerCase().includes(q) ||
        t.zone.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });
  }, [tables, query, zoneFilter]);

  const pendingAlerts = useMemo(
    () => alerts.filter((a) => !a.resolved),
    [alerts]
  );

  const stats = useMemo(() => {
    const total = tables.length;
    const active = tables.filter((t) => t.active).length;
    const seats = tables
      .filter((t) => t.active)
      .reduce((s, t) => s + (t.capacity || 0), 0);
    return { total, active, seats, pending: pendingAlerts.length };
  }, [tables, pendingAlerts]);

  const openAddModal = () => {
    setEditingTable(null);
    setFormLabel(`Table ${tables.length + 1}`);
    setFormCapacity('4');
    setFormZone('Indoor AC');
    setFormActive(true);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (t: DineInTable) => {
    setEditingTable(t);
    setFormLabel(t.label);
    setFormCapacity(t.capacity ? String(t.capacity) : '');
    setFormZone(t.zone);
    setFormActive(t.active);
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    const label = formLabel.trim();
    if (!label) {
      setFormError('Please enter a table number or label.');
      return;
    }
    const capNum = formCapacity.trim() ? Number(formCapacity) : undefined;
    if (capNum !== undefined && (Number.isNaN(capNum) || capNum < 1)) {
      setFormError('Capacity must be at least 1 seat or left blank.');
      return;
    }
    upsertTable({
      id: editingTable?.id,
      label,
      capacity: capNum,
      zone: formZone,
      active: formActive,
    });
    setFormOpen(false);
    onShowToast(editingTable ? `Updated ${label}` : `Added ${label}`);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const from = Math.max(1, Math.round(Number(bulkFrom) || 1));
    const to = Math.max(from, Math.min(from + 49, Math.round(Number(bulkTo) || 10)));
    const cap = bulkCapacity.trim() ? Math.max(1, Math.round(Number(bulkCapacity))) : 4;
    const beforeCount = tables.length;
    bulkGenerateTables(from, to, bulkZone, cap);
    setBulkOpen(false);
    onShowToast(
      `Bulk generated tables ${from}–${to} in ${bulkZone}` +
        (beforeCount > 0 ? ' (existing kept)' : '')
    );
  };

  const handleCopyLink = async (table: DineInTable) => {
    const link = buildTableDeepLink(table.id);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const el = document.createElement('textarea');
      el.value = link;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(table.id);
    setTimeout(() => setCopiedId(null), 1800);
    onShowToast(`Copied QR link for ${table.label}`);
  };

  const handleDownloadPng = async (table: DineInTable) => {
    setDownloadingId(table.id);
    try {
      const dataUrl = await generateTableTentPng({
        tableId: table.id,
        label: table.label,
        zone: table.zone,
        capacity: table.capacity,
      });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `cheela-fusion-${table.id}-qr-card.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast(`Downloaded table card for ${table.label}`);
    } catch {
      onShowToast('Could not generate PNG card.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePrintAll = () => {
    setPrintMode(true);
    setTimeout(() => {
      window.print();
    }, 180);
  };

  const activePrintableTables = useMemo(
    () => filteredTables.filter((t) => t.active),
    [filteredTables]
  );

  return (
    <div className="space-y-5">
      {/* Live Waiter & Bill Alerts Banner */}
      <div className="print:hidden">
        {pendingAlerts.length > 0 ? (
          <div
            className="glass-card-static rounded-2xl p-4 border-[#FF3B1D]/55 space-y-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,59,29,0.22), rgba(255,212,0,0.10))',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#FF3B1D] text-white flex items-center justify-center animate-pulse-gentle shrink-0">
                  <Bell className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl leading-none text-[#111111]">
                    Live Table Alerts ({pendingAlerts.length})
                  </h3>
                  <p className="text-[11px] font-semibold text-[#3a322d] mt-0.5">
                    Real-time Call Waiter &amp; Bill requests from Dine-In guests
                  </p>
                </div>
              </div>
              {alerts.some((a) => a.resolved) && (
                <button
                  type="button"
                  onClick={clearResolvedAlerts}
                  className="text-[11px] font-bold text-[#3a322d] hover:text-white underline cursor-pointer"
                >
                  Clear Resolved
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {pendingAlerts.map((alert) => {
                const isBill = alert.type === 'bill';
                return (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-black/35 border border-[#d5ccc2] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isBill
                            ? 'bg-[#FFD400] text-[#111111]'
                            : 'bg-[#00C48C] text-[#111111]'
                        }`}
                      >
                        {isBill ? (
                          <Receipt className="w-4 h-4" />
                        ) : (
                          <Bell className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#111111] truncate">
                          {alert.tableLabel}{' '}
                          {isBill ? 'requested the bill' : 'called a waiter'}
                        </p>
                        <p className="text-[11px] text-[#3a322d]">
                          {alert.zone ? `${alert.zone} • ` : ''}
                          {formatAlertTime(alert.createdAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        resolveWaiterAlert(alert.id);
                        onShowToast(`Marked ${alert.tableLabel} request handled`);
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-[#00C48C] text-[#111111] text-xs font-black inline-flex items-center gap-1 shrink-0 cursor-pointer hover:brightness-105"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Done</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : alerts.length > 0 ? (
          <div className="glass-card-sm rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-[#3a322d]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#15803d]" />
              All {alerts.length} recent table alert(s) handled
            </span>
            <button
              type="button"
              onClick={clearResolvedAlerts}
              className="text-[#c64112] font-bold hover:underline cursor-pointer"
            >
              Clear Log
            </button>
          </div>
        ) : null}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 print:hidden">
        {[
          { label: 'Total Tables', value: stats.total, accent: 'border-[#FFD400]/45 text-[#c64112]' },
          { label: 'Active QRs', value: stats.active, accent: 'border-[#00C48C]/45 text-[#15803d]' },
          { label: 'Active Seats', value: stats.seats, accent: 'border-[#60A5FA]/45 text-[#1d4ed8]' },
          {
            label: 'Pending Alerts',
            value: stats.pending,
            accent:
              stats.pending > 0
                ? 'border-[#FF3B1D]/65 text-[#FCA5A5]'
                : 'border-[#d5ccc2] text-[#111111]',
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`glass-card-sm rounded-2xl p-4 border ${card.accent}`}
          >
            <p className="text-[11px] font-black uppercase tracking-wider text-[#3a322d]">
              {card.label}
            </p>
            <p className="font-mono font-black text-2xl leading-tight mt-0.5 tabular-nums">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Controls Toolbar */}
      <div className="glass-card-static rounded-2xl p-3.5 space-y-3 print:hidden">
        <div className="flex flex-col lg:flex-row gap-2.5 lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#3a322d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search table label, booth, or floor..."
              className="w-full min-h-[44px] pl-10 pr-3 rounded-xl glass-input text-sm font-semibold"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBulkFrom('1');
                setBulkTo('10');
                setBulkZone('Ground Floor');
                setBulkCapacity('4');
                setBulkOpen(true);
              }}
              className="glass-pill min-h-[44px] px-3.5 rounded-xl text-[#111111] hover:bg-[#e8dfd3] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[#c64112]" />
              <span>Quick Bulk Generate</span>
            </button>

            <button
              type="button"
              onClick={handlePrintAll}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#3b82f6] text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print All Cards</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="btn-red min-h-[44px] px-4 rounded-xl text-white text-xs sm:text-sm font-extrabold border border-[#d5ccc2] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" strokeWidth={3} />
              <span>Add Table</span>
            </button>
          </div>
        </div>

        {/* Zone Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {ZONE_FILTERS.map((zone) => {
            const active = zoneFilter === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => setZoneFilter(zone)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition-all cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-[#FFD400] text-[#111111] border-[#111111] shadow-[0_4px_12px_rgba(255,212,0,0.28)]'
                    : 'bg-[#f4efe9] text-[#3a322d] border-[#e2d8cc] hover:bg-[#e8dfd3] hover:text-[#111111]'
                }`}
              >
                {zone}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setPrintMode((p) => !p)}
            className="ml-auto px-3 py-1.5 rounded-full text-xs font-bold border border-dashed border-white/30 text-[#3a322d] hover:text-white cursor-pointer whitespace-nowrap min-h-[36px]"
          >
            {printMode ? 'Hide A4 Sheet' : 'Preview A4 Sheet'}
          </button>
        </div>
      </div>

      {/* Table Cards Grid */}
      <div className="print:hidden">
        {filteredTables.length === 0 ? (
          <div className="glass-card-static rounded-2xl p-10 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#f4efe9] border border-[#e2d8cc] flex items-center justify-center">
              <QrCode className="w-7 h-7 text-[#c64112]" />
            </div>
            <p className="font-display font-bold text-3xl text-[#111111]">
              No matching tables
            </p>
            <p className="text-sm text-[#3a322d]">
              Add a table or click Quick Bulk Generate to create Tables 1–10 in seconds.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filteredTables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                qrSvg={qrSvgs[table.id] || ''}
                copiedId={copiedId}
                downloadingId={downloadingId}
                onCopyLink={handleCopyLink}
                onDownloadPng={handleDownloadPng}
                onTestScan={onTestScanView}
                onToggleActive={(t) => {
                  toggleTableActive(t.id);
                  onShowToast(
                    `${t.label} ${t.active ? 'disabled' : 'enabled'}`
                  );
                }}
                onEdit={openEditModal}
                onDelete={(t) => setDeleteTarget(t)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Printable A4 Table Tent Card Sheet (visible in printMode or @media print) */}
      <div
        id="printable-table-cards"
        className={printMode ? 'space-y-4' : 'hidden print:block'}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div>
            <h3 className="font-display font-bold text-2xl text-[#111111]">
              A4 Print Sheet Preview ({activePrintableTables.length} Active Cards)
            </h3>
            <p className="text-xs text-[#3a322d]">
              Clean white cards with high-contrast QR codes (4–6 cards per A4 page).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-red min-h-[44px] px-5 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Now</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2 gap-4 print:gap-5">
          {activePrintableTables.map((table) => (
            <div
              key={table.id}
              className="bg-white text-[#141414] border-[3px] border-[#141414] rounded-3xl overflow-hidden flex flex-col items-center text-center break-inside-avoid print:rounded-2xl print:border-[2px]"
            >
              <div className="w-full bg-[#111111] px-4 py-3 border-b-[4px] border-[#FFD400] flex items-center justify-center">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Cheela Fusion"
                  className="h-12 w-auto object-contain"
                />
              </div>

              <div className="p-5 flex flex-col items-center gap-2.5 w-full">
                <span className="inline-block px-3 py-1 bg-[#FFD400] border-2 border-[#141414] rounded-full text-[10px] font-black uppercase tracking-wider">
                  Scan to Order • Dine In
                </span>

                <div>
                  <h4 className="font-display font-bold text-3xl leading-tight text-[#141414]">
                    {table.label}
                  </h4>
                  <p className="text-xs font-bold text-[#475569] mt-0.5">
                    {table.zone}
                    {table.capacity ? ` • Seats ${table.capacity}` : ''}
                  </p>
                </div>

                <div className="bg-white p-2.5 rounded-2xl border-2 border-[#141414]">
                  {qrSvgs[table.id] && (
                    <div
                      className="w-36 h-36 [&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: qrSvgs[table.id] }}
                    />
                  )}
                </div>

                <p className="text-[11px] font-extrabold text-[#141414]">
                  Point camera to order straight from your table
                </p>
                <p className="text-[10px] font-mono text-[#64748B]">
                  {RESTAURANT_INFO.instagram} • {RESTAURANT_INFO.whatsappDisplay}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Table Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={editingTable ? 'Edit Table' : 'Add Table'}
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setFormOpen(false)}
          />
          <div className="relative w-full max-w-md glass-elevated rounded-[26px] overflow-hidden animate-pop-in text-[#111111]">
            <div className="px-5 py-4 bg-[#FFD400]/18 border-b border-[#e2d8cc] flex items-center justify-between">
              <h3 className="font-display font-bold text-2xl leading-none">
                {editingTable ? 'Edit Table' : 'Add New Table'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 border border-[#d5ccc2] flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTable} className="p-5 space-y-4">
              {formError && (
                <p
                  role="alert"
                  className="p-2.5 rounded-xl bg-[#FF3B1D]/20 border border-[#FF3B1D]/50 text-[#FCA5A5] text-xs font-bold"
                >
                  {formError}
                </p>
              )}

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                  Table Number / Label *
                </label>
                <input
                  type="text"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="e.g. Table 5, Family Booth B, Rooftop 3"
                  className="w-full min-h-[44px] px-3.5 rounded-xl glass-input text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                    Zone / Floor
                  </label>
                  <select
                    value={formZone}
                    onChange={(e) => setFormZone(e.target.value as TableZone)}
                    className="w-full min-h-[44px] px-3 rounded-xl glass-input text-sm font-bold"
                  >
                    {TABLE_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                    Seats (Optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={formCapacity}
                    onChange={(e) => setFormCapacity(e.target.value)}
                    placeholder="e.g. 4"
                    className="w-full min-h-[44px] px-3.5 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between glass-card-sm rounded-xl px-3.5 py-2.5">
                <span className="text-xs font-bold text-[#111111]">
                  QR Code Active for Ordering
                </span>
                <button
                  type="button"
                  onClick={() => setFormActive((v) => !v)}
                  className={`min-h-[36px] px-3 rounded-full border text-xs font-black uppercase cursor-pointer ${
                    formActive
                      ? 'bg-[#00C48C]/25 text-[#15803d] border-[#00C48C]/50'
                      : 'bg-[#FF3B1D]/25 text-[#FCA5A5] border-[#FF3B1D]/50'
                  }`}
                >
                  {formActive ? 'Active' : 'Disabled'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="glass-pill min-h-[44px] rounded-xl text-[#111111] font-extrabold text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-red min-h-[44px] rounded-xl text-white font-extrabold text-sm border border-[#d5ccc2] cursor-pointer"
                >
                  {editingTable ? 'Save Table' : 'Create QR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Bulk Generate Modal */}
      {bulkOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Bulk Generate Tables"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setBulkOpen(false)}
          />
          <div className="relative w-full max-w-md glass-elevated rounded-[26px] overflow-hidden animate-pop-in text-[#111111]">
            <div className="px-5 py-4 bg-[#FFD400]/18 border-b border-[#e2d8cc] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#c64112]" />
                <h3 className="font-display font-bold text-2xl leading-none">
                  Bulk Generate Tables
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 border border-[#d5ccc2] flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="p-5 space-y-4">
              <p className="text-xs text-[#3a322d]">
                Quickly create numbered QR tables in one click. Existing table numbers are safely kept intact.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                    From Table #
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={bulkFrom}
                    onChange={(e) => setBulkFrom(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                    To Table #
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={bulkTo}
                    onChange={(e) => setBulkTo(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                    Zone / Floor
                  </label>
                  <select
                    value={bulkZone}
                    onChange={(e) => setBulkZone(e.target.value as TableZone)}
                    className="w-full min-h-[44px] px-3 rounded-xl glass-input text-sm font-bold"
                  >
                    {TABLE_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                    Default Seats
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={bulkCapacity}
                    onChange={(e) => setBulkCapacity(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setBulkOpen(false)}
                  className="glass-pill min-h-[44px] rounded-xl text-[#111111] font-extrabold text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-yellow min-h-[44px] rounded-xl text-[#111111] font-black text-sm border border-[#111111] cursor-pointer"
                >
                  Generate Tables
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setDeleteTarget(null)}
          />
          <div className="relative w-full max-w-sm glass-elevated rounded-3xl p-6 text-center space-y-4 animate-pop-in text-[#111111]">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FF3B1D] text-white border border-white/30 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-display font-bold text-3xl leading-none">
                Delete {deleteTarget.label}?
              </h3>
              <p className="text-sm text-[#3a322d] mt-2">
                Any printed QR card for this table will stop matching your active table list.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="glass-pill min-h-[44px] rounded-xl text-[#111111] font-extrabold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const lbl = deleteTarget.label;
                  deleteTable(deleteTarget.id);
                  setDeleteTarget(null);
                  onShowToast(`Deleted ${lbl}`);
                }}
                className="btn-red min-h-[44px] rounded-xl text-white font-extrabold text-sm border border-[#d5ccc2] cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
