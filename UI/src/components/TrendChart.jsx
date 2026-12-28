import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import Card from './Card.jsx';
import Badge from './Badge.jsx';

const METRICS = [
  { key: 'fastingSugar', label: 'Fasting Sugar', unit: 'mg/dL', color: '#5B2A86', limit: 110 },
  { key: 'hba1c', label: 'HbA1c', unit: '%', color: '#B45309', limit: 5.7 },
  { key: 'bpSys', label: 'Systolic BP', unit: 'mmHg', color: '#C82828', limit: 130 },
];

// Cheat: Plots verified lab trends over time using the soft plum and amber palette.
export default function TrendChart({ labHistory = [], title = 'Verified Health Trends' }) {
  const [activeKey, setActiveKey] = useState(null);
  const verifiedData = labHistory.filter((item) => item.verified);
  const available = new Map();
  for (const day of [...verifiedData].reverse()) {
    for (const [key, entry] of Object.entries(day.metrics || {})) {
      if (!available.has(key)) available.set(key, METRICS.find(m => m.key === key) || { ...entry, color: '#5B2A86' });
    }
  }
  const metrics = available.size ? [...available.values()] : METRICS;
  const metric = metrics.find((m) => m.key === activeKey) || metrics[0];

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-lg font-extrabold text-[#1F1630]">{title}</h3>
          <p className="text-xs text-[#6B5F7A]">
            Only human-verified lab readings feed this chart.
          </p>
        </div>
        <Badge tone="green">Verified Only</Badge>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {metrics.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setActiveKey(m.key)}
            className={`px-3.5 py-2 rounded-full text-sm font-bold border transition cursor-pointer ${
              metric.key === m.key
                ? 'bg-[#5B2A86] text-white border-[#5B2A86] shadow-sm'
                : 'bg-[#FAF7FD] text-[#4C2370] border-[#E3D6F0] hover:bg-[#F2EAF9]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {verifiedData.length === 0 ? (
        <p className="text-sm text-[#6B5F7A] py-8 text-center">
          No verified lab reports yet. Upload and verify a report to track trends.
        </p>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={verifiedData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE8F6" />
              <XAxis dataKey="label" tick={{ fontSize: 13, fill: '#6B5F7A' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6B5F7A' }} />
              <Tooltip
                formatter={(value) => [`${value} ${metric.unit}`, metric.label]}
                contentStyle={{ borderRadius: 16, borderColor: '#E3D6F0', boxShadow: '0 8px 24px rgba(91,42,134,0.12)' }}
              />
              {metric.limit != null && <ReferenceLine
                y={metric.limit}
                stroke="#B8A9C9"
                strokeDasharray="4 4"
                label={{ value: `Ref ${metric.limit}`, fontSize: 11, fill: '#7A6F8B', position: 'insideTopRight' }}
              />}
              <Line
                type="monotone"
                dataKey={metric.key}
                stroke={metric.color}
                strokeWidth={3.5}
                dot={{ r: 6, fill: metric.color, stroke: '#FFFFFF', strokeWidth: 2 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
