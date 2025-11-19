import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Percent, 
  Activity, 
  Filter, 
  BrainCircuit,
  RotateCw,
  MapPin
} from 'lucide-react';

import { 
  Incident, 
  FilterState, 
  DashboardMetrics, 
  ChartDataPoint,
  VehicleType
} from './types';
import { generateMockData, LOCATIONS, VEHICLE_TYPES } from './constants';
import { MetricCard } from './components/MetricCard';
import { 
  DailyTrendChart, 
  LocationBarChart, 
  VehiclePieChart, 
  HourlyProfileChart 
} from './components/DashboardCharts';
import { IncidentTable } from './components/IncidentTable';
import { ImageUploadAnalyzer } from './components/ImageUploadAnalyzer';
import { generateSafetyReport } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [rawData, setRawData] = useState<Incident[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    location: 'all',
    vehicleType: 'all',
    dateRange: '30days'
  });
  
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAnalyzer, setShowAnalyzer] = useState(false);

  // --- Initial Load ---
  useEffect(() => {
    const data = generateMockData(500); // Generate 500 mock incidents
    setRawData(data);
  }, []);

  // --- Filtering Logic ---
  const filteredData = useMemo(() => {
    const now = new Date();
    let cutoffDate = new Date();
    
    if (filters.dateRange === '7days') {
      cutoffDate.setDate(now.getDate() - 7);
    } else if (filters.dateRange === '30days') {
      cutoffDate.setDate(now.getDate() - 30);
    } else {
      cutoffDate = new Date(0); // Beginning of time
    }

    return rawData.filter(incident => {
      const incidentDate = new Date(incident.timestamp);
      const matchDate = incidentDate >= cutoffDate;
      const matchLoc = filters.location === 'all' || incident.locationId === filters.location;
      const matchVehicle = filters.vehicleType === 'all' || incident.vehicleType === filters.vehicleType;
      
      return matchDate && matchLoc && matchVehicle;
    });
  }, [rawData, filters]);

  // --- Metrics Calculation ---
  const metrics: DashboardMetrics = useMemo(() => {
    const totalRiders = filteredData.reduce((acc, curr) => acc + curr.totalRiders, 0);
    const totalViolations = filteredData.reduce((acc, curr) => acc + curr.violationCount, 0);
    const totalHelmet = filteredData.reduce((acc, curr) => acc + curr.helmetCount, 0);
    
    // Calculate rough hours span for avg calc
    const dates = filteredData.map(d => new Date(d.timestamp).getTime());
    const maxDate = Math.max(...dates);
    const minDate = Math.min(...dates);
    const hoursDiff = Math.max(1, (maxDate - minDate) / (1000 * 60 * 60));

    return {
      totalRiders,
      totalViolations,
      complianceRate: totalRiders > 0 ? (totalHelmet / totalRiders) * 100 : 0,
      avgViolationsPerHour: totalViolations / hoursDiff
    };
  }, [filteredData]);

  // --- Chart Data Preparation ---
  const trendData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    filteredData.forEach(item => {
      const dateStr = new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      map.set(dateStr, (map.get(dateStr) || 0) + item.violationCount);
    });
    // Reverse to show oldest to newest, then take last 14 days
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .reverse();
  }, [filteredData]);

  const locationData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    filteredData.forEach(item => {
      map.set(item.locationId, (map.get(item.locationId) || 0) + item.violationCount);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  const vehicleData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    filteredData.forEach(item => {
      if (item.violationCount > 0) {
        map.set(item.vehicleType, (map.get(item.vehicleType) || 0) + item.violationCount);
      }
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const hourlyData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    // Initialize 0-23
    for(let i=0; i<24; i++) map.set(`${i}:00`, 0);
    
    filteredData.forEach(item => {
      const hour = new Date(item.timestamp).getHours();
      const key = `${hour}:00`;
      map.set(key, (map.get(key) || 0) + item.violationCount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // --- AI Handler ---
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const report = await generateSafetyReport(metrics, filteredData.slice(0, 5), locationData);
    setAiAnalysis(report);
    setIsAnalyzing(false);
  };

  // --- Render ---
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-2 rounded-lg">
              <ShieldAlert size={24} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">HelmetGuard <span className="text-slate-400 font-normal">Analytics</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowAnalyzer(!showAnalyzer)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${showAnalyzer ? 'bg-slate-700 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}
            >
               {showAnalyzer ? 'Hide Check' : 'Live Check'}
            </button>

             <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? <RotateCw className="animate-spin" size={16}/> : <BrainCircuit size={16}/>}
              Generate AI Report
            </button>
            <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
              JD
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Live Analysis Section (Toggleable) */}
        {showAnalyzer && (
          <div className="animate-fade-in-down">
            <ImageUploadAnalyzer />
          </div>
        )}
        
        {/* Filters */}
        <section className="mb-8 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 text-slate-500 mr-2">
            <Filter size={18} />
            <span className="font-medium text-sm">Filters:</span>
          </div>
          
          <select 
            className="bg-slate-50 border border-slate-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
            value={filters.dateRange}
            onChange={(e) => setFilters({...filters, dateRange: e.target.value as any})}
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>

          <select 
            className="bg-slate-50 border border-slate-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
            value={filters.location}
            onChange={(e) => setFilters({...filters, location: e.target.value})}
          >
            <option value="all">All Locations</option>
            {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </select>

          <select 
             className="bg-slate-50 border border-slate-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
             value={filters.vehicleType}
             onChange={(e) => setFilters({...filters, vehicleType: e.target.value})}
          >
            <option value="all">All Vehicles</option>
            {VEHICLE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </section>

        {/* AI Insights Panel */}
        {aiAnalysis && (
          <section className="mb-8 bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 shadow-sm animate-fade-in">
            <div className="flex items-center gap-2 mb-4 text-indigo-800">
              <BrainCircuit size={20} />
              <h2 className="text-lg font-semibold">AI Traffic Safety Assessment</h2>
            </div>
            <div 
              className="prose prose-sm prose-indigo max-w-none text-slate-700"
              dangerouslySetInnerHTML={{ __html: aiAnalysis }}
            />
          </section>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Total Violations" 
            value={metrics.totalViolations.toLocaleString()} 
            trend={12.5} 
            icon={<ShieldAlert size={20} className="text-red-600" />}
            colorClass="bg-red-50"
          />
          <MetricCard 
            title="Compliance Rate" 
            value={`${metrics.complianceRate.toFixed(1)}%`} 
            trend={-2.3} 
            icon={<Percent size={20} className="text-blue-600" />}
            colorClass="bg-blue-50"
          />
           <MetricCard 
            title="Avg Violations / Hour" 
            value={metrics.avgViolationsPerHour.toFixed(1)} 
            icon={<Activity size={20} className="text-amber-600" />}
            colorClass="bg-amber-50"
          />
          <MetricCard 
            title="Total Riders Monitored" 
            value={metrics.totalRiders.toLocaleString()} 
            trend={5.4}
            icon={<Users size={20} className="text-emerald-600" />}
            colorClass="bg-emerald-50"
          />
        </div>

        {/* Main Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">Daily Violation Trend</h3>
            <DailyTrendChart data={trendData} />
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">Location Hotspots</h3>
            <LocationBarChart data={locationData} />
          </div>
        </div>

        {/* Main Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">Violations by Vehicle</h3>
            <VehiclePieChart data={vehicleData} />
          </div>
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">Hourly Violation Profile</h3>
            <HourlyProfileChart data={hourlyData} />
          </div>
        </div>

        {/* Recent Table */}
        <IncidentTable incidents={filteredData.slice(0, 10)} />

      </main>
    </div>
  );
};

export default App;