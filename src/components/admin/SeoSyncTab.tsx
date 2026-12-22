import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Bot,
  Globe,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES, VALUE_DEALS } from '../../data/menuData';
import {
  generateJsonLdGraph,
  generateLlmsTxt,
  getCanonicalOrigin,
  getPriceBounds,
} from '../../utils/seo';

interface SeoSyncTabProps {
  onShowToast: (msg: string) => void;
}

export const SeoSyncTab: React.FC<SeoSyncTabProps> = ({ onShowToast }) => {
  const { state } = useStore();
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [copiedLlms, setCopiedLlms] = useState(false);

  const origin = getCanonicalOrigin();

  const jsonLdString = useMemo(() => {
    const graph = generateJsonLdGraph(state.menuItems, state.deals, origin);
    return JSON.stringify(graph, null, 2);
  }, [state.menuItems, state.deals, origin]);

  const llmsTxt = useMemo(() => {
    return generateLlmsTxt(state.menuItems, state.deals, origin);
  }, [state.menuItems, state.deals, origin]);

  const bounds = useMemo(
    () => getPriceBounds(state.menuItems, state.deals),
    [state.menuItems, state.deals]
  );

  const copyText = async (text: string, target: 'schema' | 'llms') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    if (target === 'schema') {
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 1800);
      onShowToast('JSON-LD schema copied!');
    } else {
      setCopiedLlms(true);
      setTimeout(() => setCopiedLlms(false), 1800);
      onShowToast('llms.txt copied to clipboard!');
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast(`Downloaded ${filename}`);
  };

  return (
    <div className="space-y-5">
      {/* Live Sync KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Schema Sections', value: `${CATEGORIES.length + 1}`, accent: 'border-[#FFD400]/45 text-[#c64112]' },
          { label: 'Synced Dishes', value: `${state.menuItems.length}`, accent: 'border-[#00C48C]/45 text-[#15803d]' },
          { label: 'Value Deals', value: `${state.deals.length}`, accent: 'border-[#60A5FA]/45 text-[#1d4ed8]' },
          { label: 'Price Range', value: `${bounds.min}–${bounds.max.toLocaleString('en-PK')}`, accent: 'border-[#d5ccc2] text-[#111111]' },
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

      {/* Static Crawler Files Bar */}
      <div className="glass-card-static rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#FFD400] text-[#111111] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm leading-tight text-[#111111]">
              Live Head Schema &amp; AI Crawler Endpoints
            </h3>
            <p className="text-xs text-[#3a322d]">
              Every price or stock edit in Menu &amp; Rates updates the live JSON-LD &lt;head&gt; tag automatically.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { href: '/robots.txt', label: '/robots.txt' },
            { href: '/sitemap.xml', label: '/sitemap.xml' },
            { href: '/llms.txt', label: '/llms.txt' },
          ].map((file) => (
            <a
              key={file.href}
              href={file.href}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill min-h-[38px] px-3 rounded-xl hover:bg-[#FFD400] hover:text-[#111111] text-[#111111] text-xs font-mono font-black inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{file.label}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      </div>

      {/* 2-Column Live Generators */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* JSON-LD Structured Data Panel */}
        <section className="glass-card-static rounded-[24px] p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-5 h-5 text-[#1d4ed8]" />
              <div>
                <h3 className="font-display font-bold text-2xl leading-none text-[#111111]">
                  Schema.org JSON-LD (@graph)
                </h3>
                <p className="text-[11px] font-bold text-[#3a322d] mt-0.5">
                  Restaurant · Menu · MenuItem · FAQPage
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 bg-[#00C48C]/20 text-[#15803d] border border-[#00C48C]/50 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase">
              <Sparkles className="w-3 h-3" />
              <span>Live Synced</span>
            </span>
          </div>

          <textarea
            readOnly
            value={jsonLdString}
            rows={18}
            aria-label="Live JSON-LD structured data preview"
            className="w-full flex-1 rounded-2xl bg-[#111111] text-[#4ade80] border border-[#e2d8cc] p-4 font-mono text-[11px] leading-relaxed resize-none focus:outline-none"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(jsonLdString, 'schema')}
              className="btn-yellow flex-1 min-h-[44px] px-4 rounded-xl text-[#111111] text-xs font-extrabold border border-[#111111] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedSchema ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={3} />
                  <span>Copied JSON-LD!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy JSON-LD</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(jsonLdString, 'cheela-fusion-schema.jsonld', 'application/ld+json')
              }
              className="glass-pill min-h-[44px] px-4 rounded-xl text-[#111111] hover:bg-[#e8dfd3] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          </div>
        </section>

        {/* GEO / llms.txt Markdown Panel */}
        <section className="glass-card-static rounded-[24px] p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#FF3B1D]" />
              <div>
                <h3 className="font-display font-bold text-2xl leading-none text-[#111111]">
                  GEO /llms.txt Preview
                </h3>
                <p className="text-[11px] font-bold text-[#3a322d] mt-0.5">
                  Clean Markdown for ChatGPT, Gemini &amp; Perplexity
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 bg-[#FFD400] text-[#111111] px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase">
              <span>11 Categories</span>
            </span>
          </div>

          <textarea
            readOnly
            value={llmsTxt}
            rows={18}
            aria-label="Live llms.txt markdown preview"
            className="w-full flex-1 rounded-2xl glass-input p-4 font-mono text-[11px] leading-relaxed resize-none"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(llmsTxt, 'llms')}
              className="btn-green flex-1 min-h-[44px] px-4 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedLlms ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={3} />
                  <span>Copied llms.txt!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy llms.txt</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => downloadFile(llmsTxt, 'llms.txt', 'text/plain')}
              className="glass-pill min-h-[44px] px-4 rounded-xl text-[#111111] hover:bg-[#e8dfd3] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download llms.txt</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
