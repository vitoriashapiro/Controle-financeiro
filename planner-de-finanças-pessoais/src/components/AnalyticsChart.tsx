/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Transaction } from '../types';

interface AnalyticsChartProps {
  transactions: Transaction[];
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ transactions }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Filter only expenses
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);

  // Group expenses by category
  const categoriesMap: { [key: string]: { amount: number; color: string; icon: string } } = {
    'Alimentação': { amount: 0, color: '#FFB7C5', icon: '🍰' }, // pastel pink
    'Transporte': { amount: 0, color: '#FFDAC1', icon: '🚗' }, // peach
    'Lazer/Compras': { amount: 0, color: '#E2F0CB', icon: '🛍️' }, // pastel green
    'Moradia': { amount: 0, color: '#B5EAD7', icon: '🏠' }, // pastel mint
    'Serviços': { amount: 0, color: '#C7CEEA', icon: '📱' }, // pastel blue
    'Outros': { amount: 0, color: '#FFB3A7', icon: '✨' }, // coral
  };

  expenses.forEach(t => {
    // Fallback default category to 'Outros' if not matched
    const category = categoriesMap[t.category] ? t.category : 'Outros';
    categoriesMap[category].amount += t.amount;
  });

  const chartData = Object.entries(categoriesMap)
    .map(([name, data]) => ({
      name,
      value: data.amount,
      color: data.color,
      icon: data.icon,
      percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0
    }))
    .filter(item => item.value > 0);

  // SVG Circle Calculations
  const radius = 55;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~345.57

  let accumulatedPercentage = 0;

  return (
    <div className="bg-[#D1CBC4] p-3 rounded-[32px] shadow-md relative overflow-visible">
      {/* Tab on top left */}
      <div className="absolute -top-[18px] left-8 bg-[#FFCAD2] border-t border-x border-pink-100 text-[#E46B7B] text-[10px] font-bold px-4 py-1.5 rounded-t-2xl z-20 shadow-sm">
        📊 GRÁFICOS
      </div>
      <div className="bg-gradient-to-br from-cream-50 to-white p-5 rounded-[24px] border border-pink-100/70 shadow-sm flex flex-col items-center relative overflow-hidden">
        {/* Decorative Washi Tape */}
        <div className="absolute -top-1.5 left-8 w-16 h-5 bg-peach-100/60 border border-peach-200/30 -rotate-2 rounded-sm opacity-80 backdrop-blur-[1px]" />

        <h3 className="font-sans font-semibold text-lg text-warm-charcoal self-start mb-3 flex items-center gap-1.5 mt-1">
          <span>📊</span> Distribuição de Gastos
        </h3>
      
        {totalExpenses === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-stone-400 text-xs text-center font-medium">
            <div className="text-3xl mb-2 animate-bounce">🧁</div>
            Nenhum gasto registrado ainda!<br />Adicione despesas para desenhar seu gráfico.
          </div>
        ) : (
          <div className="w-full flex flex-col sm:flex-row items-center gap-6 mt-2">
            {/* Donut Chart Canvas */}
            <div className="relative w-40 h-40 flex-shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full transform -rotate-90">
                {/* Background circle */}
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#FAF6F0"
                  strokeWidth={strokeWidth}
                />

                {/* Data segments */}
                {chartData.map((data, idx) => {
                  const strokeLength = (data.percentage * circumference) / 100;
                  const strokeOffset = circumference - (accumulatedPercentage * circumference) / 100;
                  accumulatedPercentage += data.percentage;

                  const isHovered = hoveredIdx === idx;

                  return (
                    <g key={data.name}>
                      {/* Animated Sector Ring */}
                      <motion.circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={data.color}
                        strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                        strokeDasharray={`${strokeLength} ${circumference}`}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ 
                          strokeDashoffset: strokeOffset,
                          transition: { duration: 1.5, ease: 'easeOut', delay: 0.1 }
                        }}
                        strokeLinecap="round"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="cursor-pointer transition-all duration-300"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Middle Center Info */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
                {hoveredIdx !== null ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                  >
                    <span className="text-lg">{chartData[hoveredIdx].icon}</span>
                    <div className="text-[10px] text-stone-400 font-bold uppercase truncate max-w-[80px]">
                      {chartData[hoveredIdx].name}
                    </div>
                    <div className="font-sans font-bold text-xs text-warm-charcoal">
                      {chartData[hoveredIdx].percentage.toFixed(0)}%
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center">
                    <div className="text-[10px] text-stone-400 font-bold uppercase">
                      Total Pago
                    </div>
                    <div className="font-sans font-bold text-sm text-pink-500">
                      R$ {totalExpenses.toFixed(0)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Chart Legend */}
            <div className="flex-1 w-full space-y-2">
              {chartData.map((data, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={data.name}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`flex items-center justify-between p-1.5 rounded-xl border border-transparent transition-all cursor-pointer ${
                      isHovered 
                        ? 'bg-pink-50/50 border-pink-100/30 pl-2.5 scale-102 shadow-xs' 
                        : 'hover:bg-pink-50/20'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {/* Tiny colored dot */}
                      <div 
                        className="w-3 h-3 rounded-full border border-white/40 shadow-xs flex-shrink-0"
                        style={{ backgroundColor: data.color }}
                      />
                      <span className="font-sans text-xs font-semibold text-warm-charcoal flex items-center gap-1">
                        <span>{data.icon}</span> {data.name}
                      </span>
                    </div>
                    <div className="font-sans text-xs text-stone-500 font-medium">
                      R$ {data.value.toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


