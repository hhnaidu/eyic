import React, { useState, useRef } from 'react';
import { analyzeImage } from '../services/gemini';

const Diagnosis: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setLoading(true);
    try {
      const [meta, base64Data] = image.split(',');
      const mimeMatch = meta.match(/data:(.*);base64/);
      const mimeType = mimeMatch?.[1] || 'image/jpeg';
      const prompt =
        'Analyze this fish or water sample for health issues. Identify any signs of disease, parasites, or poor water quality and provide actionable recommendations for a farmer.';

      const analysis = await analyzeImage(base64Data, mimeType, prompt);
      setResult(analysis);
    } catch (err) {
      setResult('Diagnosis failed. Ensure the photo is clear and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="max-w-3xl">
        <p className="text-teal-600 font-bold text-xs uppercase tracking-widest mb-1">Visual Analysis</p>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Health Scan</h2>
        <p className="text-slate-500">Upload a fish or water sample image for backend-powered AI diagnosis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`
              aspect-video rounded-[2.5rem] border-4 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center p-8
              ${image ? 'border-teal-500/20 bg-white' : 'border-slate-200 bg-white hover:border-teal-500/40 hover:bg-teal-50/10'}
            `}
          >
            {image ? (
              <img src={image} className="w-full h-full object-cover rounded-3xl" alt="Preview" />
            ) : (
              <>
                <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mb-4 text-teal-500">
                  <i className="fas fa-camera text-3xl"></i>
                </div>
                <p className="font-bold text-slate-700">Click to upload photo</p>
                <p className="text-sm text-slate-400">JPG, PNG up to 10MB</p>
              </>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!image || loading}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Start Diagnostic Scan'}
          </button>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 min-h-[300px]">
          {result ? <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">{result}</div> : <p className="text-slate-400">Diagnostic report appears here.</p>}
        </div>
      </div>
    </div>
  );
};

export default Diagnosis;
