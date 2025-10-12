"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Mock data - in a real app, this would come from your Convex queries
const data = [
  { date: "2024-01-01", patients: 45 },
  { date: "2024-01-02", patients: 52 },
  { date: "2024-01-03", patients: 38 },
  { date: "2024-01-04", patients: 61 },
  { date: "2024-01-05", patients: 55 },
  { date: "2024-01-06", patients: 48 },
  { date: "2024-01-07", patients: 42 },
  { date: "2024-01-08", patients: 58 },
  { date: "2024-01-09", patients: 63 },
  { date: "2024-01-10", patients: 49 },
  { date: "2024-01-11", patients: 56 },
  { date: "2024-01-12", patients: 44 },
  { date: "2024-01-13", patients: 51 },
  { date: "2024-01-14", patients: 47 },
  { date: "2024-01-15", patients: 59 },
  { date: "2024-01-16", patients: 53 },
  { date: "2024-01-17", patients: 46 },
  { date: "2024-01-18", patients: 62 },
  { date: "2024-01-19", patients: 55 },
  { date: "2024-01-20", patients: 48 },
  { date: "2024-01-21", patients: 41 },
  { date: "2024-01-22", patients: 57 },
  { date: "2024-01-23", patients: 64 },
  { date: "2024-01-24", patients: 50 },
  { date: "2024-01-25", patients: 47 },
  { date: "2024-01-26", patients: 52 },
  { date: "2024-01-27", patients: 45 },
  { date: "2024-01-28", patients: 58 },
  { date: "2024-01-29", patients: 61 },
  { date: "2024-01-30", patients: 54 },
];

export function PatientVolumeChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
          <YAxis />
          <Tooltip 
            labelFormatter={(value) => new Date(value).toLocaleDateString()}
            formatter={(value) => [value, 'Patients']}
          />
          <Line 
            type="monotone" 
            dataKey="patients" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
