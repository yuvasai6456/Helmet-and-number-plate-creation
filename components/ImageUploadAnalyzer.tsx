import React, { useState, useRef } from 'react';
import { Upload, X, Scan, CheckCircle, AlertTriangle, Bike, CreditCard, Loader2, Camera } from 'lucide-react';
import { analyzeTrafficImage } from '../services/geminiService';
import { ImageAnalysisResult } from '../types';

export const ImageUploadAnalyzer: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRawFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image || !rawFile) return;

    setIsLoading(true);
    setError(null);

    try {
      // strip the data:image/jpeg;base64, part
      const base64Data = image.split(',')[1];
      const analysis = await analyzeTrafficImage(base64Data, rawFile.type);
      setResult(analysis);
    } catch (err) {
      setError("Failed to analyze image. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setRawFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8 transition-all">
      <div className="flex items-center gap-2 mb-6">
        <Camera className="text-indigo-600" size={24} />
        <div>
          <h2 className="text-lg font-bold text-slate-800">Live Violation Check</h2>
          <p className="text-slate-500 text-sm">Upload a traffic image to detect number plates and helmet compliance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-4">
          {!image ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-colors group"
            >
              <div className="p-4 bg-indigo-50 rounded-full mb-4 group-hover:bg-indigo-100 transition-colors">
                <Upload className="text-indigo-600" size={24} />
              </div>
              <p className="text-slate-600 font-medium">Click to upload or drag and drop</p>
              <p className="text-slate-400 text-sm mt-1">JPG, PNG (Max 5MB)</p>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-64 flex items-center justify-center">
              <img src={image} alt="Preview" className="max-h-full max-w-full object-contain" />
              <button 
                onClick={reset}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-full transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

          {image && !result && (
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Scan size={20} />}
              {isLoading ? "Analyzing..." : "Analyze Image"}
            </button>
          )}
          
          {error && (
             <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
               {error}
             </div>
          )}
        </div>

        {/* Results Section */}
        <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 relative min-h-[256px]">
          {!result && !isLoading && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center">
              <Scan size={48} className="mb-3 opacity-20" />
              <p>Results will appear here after analysis</p>
            </div>
          )}

          {isLoading && (
             <div className="h-full flex flex-col items-center justify-center text-indigo-600">
               <Loader2 size={40} className="animate-spin mb-4" />
               <p className="font-medium animate-pulse">Detecting license plate...</p>
               <p className="text-xs text-slate-400 mt-1">Checking helmet compliance...</p>
             </div>
          )}

          {result && (
            <div className="space-y-6 animate-fade-in">
              {/* Status Banner */}
              <div className={`flex items-center gap-3 p-4 rounded-lg border ${result.isViolation ? 'bg-red-50 border-red-100 text-red-800' : 'bg-green-50 border-green-100 text-green-800'}`}>
                {result.isViolation ? <AlertTriangle size={24} /> : <CheckCircle size={24} />}
                <div>
                  <h3 className="font-bold">{result.isViolation ? "Violation Detected" : "Compliant"}</h3>
                  <p className="text-sm opacity-90">{result.isViolation ? "Safety rules breached" : "No safety violations found"}</p>
                </div>
              </div>

              {/* License Plate */}
              <div>
                <h4 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2 flex items-center gap-1">
                  <CreditCard size={14} /> Vehicle Details
                </h4>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                  <div>
                    <p className="text-xs text-slate-400">License Plate</p>
                    <p className="font-mono text-lg font-bold text-slate-800 tracking-wide">
                      {result.numberPlate}
                    </p>
                  </div>
                  <div className="text-right">
                     <p className="text-xs text-slate-400">Vehicle Type</p>
                     <p className="font-medium text-slate-700">{result.vehicleType}</p>
                  </div>
                </div>
              </div>

              {/* Rider Check */}
              <div>
                 <h4 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2 flex items-center gap-1">
                  <Bike size={14} /> Rider Safety Check ({result.riderCount})
                </h4>
                <div className="space-y-2">
                  {result.riders.map((rider) => (
                    <div key={rider.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${rider.wearingHelmet ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="font-medium text-sm text-slate-700">{rider.description}</span>
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded ${rider.wearingHelmet ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {rider.wearingHelmet ? 'Helmet ON' : 'NO Helmet'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};