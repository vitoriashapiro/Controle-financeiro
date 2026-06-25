/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { Transaction, Bill } from '../types';

interface FinanceCalendarProps {
  transactions: Transaction[];
  bills: Bill[];
  onDayClick: (date: string) => void;
  selectedDate: string;
}

export const FinanceCalendar: React.FC<FinanceCalendarProps> = ({
  transactions,
  bills,
  onDayClick,
  selectedDate,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 24)); // June 2026 base on meta

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  // Get days in month
  const getDaysInMonth = (y: number, m: number) => {
    return new Date(y, m + 1, 0).getDate();
  };

  // Get first day of month (0 = Sun, 1 = Mon, ...)
  const getFirstDayOfMonth = (y: number, m: number) => {
    return new Date(y, m, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Format date to YYYY-MM-DD
  const formatDateString = (day: number) => {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    return `${year}-${formattedMonth}-${formattedDay}`;
  };

  const getEventsForDay = (dayString: string) => {
    const dayTransactions = transactions.filter(t => t.date === dayString);
    const dayBills = bills.filter(b => b.dueDate === dayString);
    return {
      transactions: dayTransactions,
      bills: dayBills,
    };
  };

  // Generate calendar grid array
  const calendarCells: (number | null)[] = [];
  // Empty spaces for previous month
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  return (
    <div className="bg-gradient-to-br from-cream-50 to-white p-5 rounded-3xl border border-pink-100/70 shadow-sm relative overflow-hidden">
      {/* Decorative Washi Tape */}
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-24 h-6 bg-pink-100/60 border border-pink-200/40 rotate-1 rounded-sm opacity-80 backdrop-blur-[1px] shadow-sm select-none" />

      <div className="flex items-center justify-between mb-4 mt-2">
        <h3 className="font-sans font-semibold text-lg text-warm-charcoal flex items-center gap-1.5">
          <span className="text-xl">📅</span> Calendário do Planner
        </h3>
        
        <div className="flex items-center gap-1 bg-pink-50/50 rounded-full p-1 border border-pink-100/40">
          <button 
            onClick={prevMonth}
            className="p-1.5 rounded-full hover:bg-pink-100/60 text-pink-500 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-sans text-xs font-semibold text-warm-charcoal px-2 min-w-[90px] text-center">
            {monthNames[month]} {year}
          </span>
          <button 
            onClick={nextMonth}
            className="p-1.5 rounded-full hover:bg-pink-100/60 text-pink-500 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Week days header */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((w, idx) => (
          <span 
            key={idx} 
            className={`font-sans text-[11px] font-bold py-1 ${
              idx === 0 || idx === 6 ? 'text-coral-400' : 'text-stone-400'
            }`}
          >
            {w}
          </span>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const dayString = formatDateString(day);
          const isSelected = selectedDate === dayString;
          const { transactions: dayTx, bills: dayB } = getEventsForDay(dayString);

          const hasIncome = dayTx.some(t => t.type === 'income');
          const hasExpense = dayTx.some(t => t.type === 'expense');
          const hasPendingBill = dayB.some(b => !b.paid);
          const hasPaidBill = dayB.some(b => b.paid);

          return (
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              key={`day-${day}`}
              onClick={() => onDayClick(dayString)}
              className={`aspect-square rounded-2xl relative flex flex-col items-center justify-center font-sans text-xs font-medium border transition-colors ${
                isSelected
                  ? 'bg-pink-200/80 border-pink-300 text-pink-800 font-bold shadow-sm'
                  : 'bg-white/40 hover:bg-pink-50/50 border-pink-100/30 text-warm-charcoal'
              }`}
            >
              <span>{day}</span>
              
              {/* Event indicators */}
              <div className="absolute bottom-1 flex gap-0.5 justify-center">
                {hasIncome && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-sm" title="Receita" />
                )}
                {hasExpense && (
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 shadow-sm" title="Despesa" />
                )}
                {hasPendingBill && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-sm" title="Conta pendente" />
                )}
                {!hasPendingBill && hasPaidBill && (
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-300 shadow-sm" title="Contas pagas" />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Day summary widget inside calendar view */}
      <div className="mt-4 pt-3 border-t border-pink-100/50">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDate}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="bg-white/50 rounded-2xl p-3 border border-pink-50/60"
          >
            <div className="text-stone-400 text-[10px] font-bold uppercase tracking-wider mb-1.5 flex justify-between items-center">
              <span>Detalhes do dia {selectedDate.split('-').reverse().join('/')}</span>
              <Sparkles size={10} className="text-pink-400 animate-pulse" />
            </div>

            {(() => {
              const { transactions: dayTx, bills: dayB } = getEventsForDay(selectedDate);
              const totalEvents = dayTx.length + dayB.length;

              if (totalEvents === 0) {
                return (
                  <p className="text-stone-400 text-xs text-center py-1 font-medium italic">
                    Nenhuma anotação neste dia ✨
                  </p>
                );
              }

              return (
                <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                  {dayB.map(b => (
                    <div key={b.id} className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-1 font-medium text-warm-charcoal truncate max-w-[140px]">
                        🔔 {b.title}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 ${
                        b.paid 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : 'bg-amber-50 text-amber-600 animate-pulse'
                      }`}>
                        {b.paid ? <CheckCircle2 size={8} /> : null}
                        R$ {b.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  {dayTx.map(t => (
                    <div key={t.id} className="flex justify-between items-center text-xs">
                      <span className="truncate max-w-[140px] text-stone-600">
                        {t.type === 'income' ? '🌸' : '🍓'} {t.description}
                      </span>
                      <span className={`font-semibold ${
                        t.type === 'income' ? 'text-emerald-600' : 'text-pink-500'
                      }`}>
                        {t.type === 'income' ? '+' : '-'} R$ {t.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
