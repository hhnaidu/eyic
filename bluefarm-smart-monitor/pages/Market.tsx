import React, { useMemo, useState } from 'react';
import { getMarketEnrichment, getMarketPrices } from '../services/gemini';
import { authService } from '../services/auth';
import { MarketPrice } from '../types';

const Market: React.FC = () => {
  const user = authService.getUser();
  const [region, setRegion] = useState(user?.region || '');
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [enrichment, setEnrichment] = useState('');
  const [sources, setSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const titleRegion = useMemo(() => region || user?.region || 'All regions', [region, user?.region]);

  const fetchPrices = async () => {
    setLoading(true);
    try {
      const response = await getMarketPrices(region || user?.region);
      setPrices(response.prices || []);
    } catch (err) {
      setPrices([]);
      setEnrichment('Failed to fetch market prices from backend.');
    } finally {
      setLoading(false);
    }
  };

  const runEnrichment = async () => {
    const targetRegion = region || user?.region;
    if (!targetRegion) {
      setEnrichment('Set a region first to run AI market enrichment.');
      return;
    }

    setLoading(true);
    try {
      const response = await getMarketEnrichment(targetRegion);
      setEnrichment(response.text || 'No AI enrichment returned.');
      setSources(response.sources || []);
    } catch (err) {
      setEnrichment('Failed to run AI market enrichment.');
      setSources([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="max-w-3xl">
        <p className="text-teal-600 font-bold text-xs uppercase tracking-widest mb-1">Live Pricing</p>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Market Intelligence</h2>
        <p className="text-slate-500">DB-backed market prices with optional AI market commentary and sources.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 max-w-3xl space-y-4">
        <input
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          placeholder="Enter region (or leave blank to use profile region)"
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
        />
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={fetchPrices}
            disabled={loading}
            className="bg-teal-500 text-white px-6 py-3 rounded-xl font-bold disabled:opacity-50"
          >
            Load DB Prices
          </button>
          <button
            onClick={runEnrichment}
            disabled={loading}
            className="bg-slate-800 text-white px-6 py-3 rounded-xl font-bold disabled:opacity-50"
          >
            AI Enrich
          </button>
        </div>
      </div>

      {loading && <p className="text-slate-400">Loading market data...</p>}

      <div className="bg-white p-6 rounded-3xl border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4">Market Prices ({titleRegion})</h3>
        {prices.length === 0 ? (
          <p className="text-slate-500">No prices loaded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="py-2">Species</th>
                  <th className="py-2">Size</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Region</th>
                  <th className="py-2">Updated</th>
                </tr>
              </thead>
              <tbody>
                {prices.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="py-2">{row.species}</td>
                    <td className="py-2">{row.size}</td>
                    <td className="py-2">{row.price}</td>
                    <td className="py-2">{row.region}</td>
                    <td className="py-2">{new Date(row.updated_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {enrichment && (
        <div className="bg-white p-6 rounded-3xl border border-slate-100 space-y-4">
          <h3 className="font-bold text-slate-800">AI Market Enrichment</h3>
          <p className="text-slate-700 whitespace-pre-wrap">{enrichment}</p>
          {sources.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-600 mb-2">Sources</p>
              <ul className="list-disc pl-6 text-sm">
                {sources.map((source) => (
                  <li key={source}>
                    <a className="text-teal-600" href={source} target="_blank" rel="noreferrer">
                      {source}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Market;
