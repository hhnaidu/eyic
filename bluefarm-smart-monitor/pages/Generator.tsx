import React, { useState } from 'react';
import { generatePondImage } from '../services/gemini';
import { ASPECT_RATIOS } from '../constants';

const Generator: React.FC = () => {
  const [prompt, setPrompt] = useState('An innovative floating aquaculture system for tilapia on a calm lake, modern design, sunny day, cinematic aerial view.');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const img = await generatePondImage(prompt, aspectRatio);
      setResult(img);
    } catch (err: any) {
      setError(err.message || 'Generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="max-w-3xl">
        <p className="text-teal-600 font-bold text-xs uppercase tracking-widest mb-1">Creative Tools</p>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Pond Planner & Visualizer</h2>
        <p className="text-slate-500">Backend-secured AI image generation for pond planning.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        <div className="xl:col-span-1 space-y-6 bg-white p-6 rounded-3xl border border-slate-100">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600 h-32 resize-none"
            placeholder="Describe what you want to visualize..."
          />

          <div className="grid grid-cols-2 gap-2">
            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio.value}
                onClick={() => setAspectRatio(ratio.value)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                  aspectRatio === ratio.value ? 'bg-teal-500 text-white border-teal-500' : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>

          <button onClick={handleGenerate} disabled={loading} className="w-full bg-teal-500 text-white py-4 rounded-2xl font-bold disabled:opacity-50">
            {loading ? 'Generating...' : 'Generate Blueprint'}
          </button>

          {error && <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-medium">{error}</div>}
        </div>

        <div className="xl:col-span-2 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 min-h-[500px] flex items-center justify-center overflow-hidden">
          {!result ? (
            <p className="text-slate-400">Generated preview appears here.</p>
          ) : (
            <img src={result} className="w-full h-full object-contain" alt="Generated" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Generator;
