import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'medical', trend, onClick }) {
  const colorStyles = {
    medical: 'bg-medical-50 text-medical-600 border-medical-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-card-hover transition-shadow duration-200 flex flex-col justify-between ${
        onClick ? 'cursor-pointer hover:border-slate-300' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <motion.div
          whileHover={{ rotate: 8, scale: 1.05 }}
          className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colorStyles[color] || colorStyles.medical}`}
        >
          <Icon className="w-5 h-5" />
        </motion.div>
      </div>

      <div className="mt-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight"
        >
          {value}
        </motion.div>
        {(subtitle || trend) && (
          <div className="flex items-center space-x-2 mt-1.5 text-xs text-slate-500">
            {trend && (
              <span className={`font-semibold px-1.5 py-0.5 rounded-md text-[11px] ${
                trend.positive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
              }`}>
                {trend.text}
              </span>
            )}
            {subtitle && <span className="truncate">{subtitle}</span>}
          </div>
        )}
      </div>
    </motion.div>
  );
}
