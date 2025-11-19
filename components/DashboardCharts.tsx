import React from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { ChartDataPoint } from '../types';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6'];

interface ChartProps {
  data: ChartDataPoint[];
}

export const DailyTrendChart: React.FC<ChartProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height={300}>
    <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
      <defs>
        <linearGradient id="colorViolations" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
          <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
      <XAxis 
        dataKey="name" 
        axisLine={false} 
        tickLine={false} 
        tick={{ fill: '#64748b', fontSize: 12 }} 
        dy={10}
      />
      <YAxis 
        axisLine={false} 
        tickLine={false} 
        tick={{ fill: '#64748b', fontSize: 12 }} 
      />
      <Tooltip 
        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
      />
      <Area 
        type="monotone" 
        dataKey="value" 
        name="Violations" 
        stroke="#ef4444" 
        strokeWidth={3}
        fillOpacity={1} 
        fill="url(#colorViolations)" 
      />
    </AreaChart>
  </ResponsiveContainer>
);

export const LocationBarChart: React.FC<ChartProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
      <XAxis type="number" hide />
      <YAxis 
        dataKey="name" 
        type="category" 
        width={100}
        axisLine={false} 
        tickLine={false}
        tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
      />
      <Tooltip 
        cursor={{ fill: '#f1f5f9' }}
        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
      />
      <Bar dataKey="value" name="Violations" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
    </BarChart>
  </ResponsiveContainer>
);

export const VehiclePieChart: React.FC<ChartProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height={300}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={80}
        paddingAngle={5}
        dataKey="value"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
      <Legend verticalAlign="bottom" height={36} iconType="circle" />
    </PieChart>
  </ResponsiveContainer>
);

export const HourlyProfileChart: React.FC<ChartProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height={250}>
    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
      <XAxis 
        dataKey="name" 
        axisLine={false} 
        tickLine={false} 
        tick={{ fill: '#64748b', fontSize: 10 }} 
      />
      <YAxis 
        axisLine={false} 
        tickLine={false} 
        tick={{ fill: '#64748b', fontSize: 10 }} 
      />
      <Tooltip 
        cursor={{ fill: '#f1f5f9' }}
        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
      />
      <Bar dataKey="value" name="Violations" fill="#64748b" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);