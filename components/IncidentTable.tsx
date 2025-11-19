import React from 'react';
import { Incident, VehicleType } from '../types';
import { AlertTriangle, CheckCircle, Bike, Car, Zap } from 'lucide-react';

interface IncidentTableProps {
  incidents: Incident[];
}

const VehicleIcon = ({ type }: { type: VehicleType }) => {
  switch (type) {
    case VehicleType.BICYCLE: return <Bike size={16} className="text-slate-500" />;
    case VehicleType.SCOOTER: return <Zap size={16} className="text-amber-500" />;
    default: return <Car size={16} className="text-blue-500" />; // Motorcycle roughly
  }
};

export const IncidentTable: React.FC<IncidentTableProps> = ({ incidents }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800">Recent Incidents</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500">
            <tr>
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3">Location</th>
              <th className="px-6 py-3">Vehicle</th>
              <th className="px-6 py-3">Compliance</th>
              <th className="px-6 py-3 text-center">Snapshot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {incidents.map((incident) => (
              <tr key={incident.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  {new Date(incident.timestamp).toLocaleString()}
                </td>
                <td className="px-6 py-4 font-medium text-slate-700">
                  {incident.locationId}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <VehicleIcon type={incident.vehicleType} />
                    <span>{incident.vehicleType}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  {incident.violationCount > 0 ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <AlertTriangle size={12} className="mr-1" />
                      {incident.violationCount} Violations
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={12} className="mr-1" />
                      Safe
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-center">
                  <a 
                    href={incident.imageLink} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800 hover:underline text-xs"
                  >
                    View Image
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};