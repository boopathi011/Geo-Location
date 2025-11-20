'use client';

interface DashboardCardProps {
  title: string;
  value: string;
  icon: string;
  color?: string;
}

export default function DashboardCard({ title, value, icon, color = 'bg-blue-50 text-blue-600' }: DashboardCardProps) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">{title}</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-full ${color} flex items-center justify-center`}>
          <i className={`${icon} text-xl`}></i>
        </div>
      </div>
    </div>
  );
}