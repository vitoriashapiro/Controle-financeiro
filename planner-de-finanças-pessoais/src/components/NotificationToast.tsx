/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bell, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationToastProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  notifications,
  onDismiss,
}) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {notifications.map((toast) => {
          let bgColor = 'from-pink-50 to-white border-pink-100';
          let icon = <Bell className="text-pink-400" size={18} />;
          
          if (toast.type === 'success') {
            bgColor = 'from-emerald-50 to-white border-emerald-100';
            icon = <CheckCircle2 className="text-emerald-400" size={18} />;
          } else if (toast.type === 'warning') {
            bgColor = 'from-amber-50 to-white border-amber-100';
            icon = <AlertCircle className="text-amber-400" size={18} />;
          }

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9, transition: { duration: 0.2 } }}
              className={`pointer-events-auto bg-gradient-to-r ${bgColor} border p-4 rounded-2xl shadow-[0_8px_20px_rgba(255,182,193,0.15)] flex gap-3 items-start relative overflow-hidden`}
            >
              {/* Decorative paper tag look */}
              <div className="absolute top-0 left-0 w-1.5 h-full bg-pink-300" />
              {toast.type === 'success' && <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-400" />}
              {toast.type === 'warning' && <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-400" />}

              <div className="flex-shrink-0 mt-0.5">{icon}</div>

              <div className="flex-1 pr-4">
                <p className="font-sans text-xs font-semibold text-warm-charcoal leading-relaxed">
                  {toast.message}
                </p>
                <span className="font-sans text-[9px] text-stone-400 mt-1 block">
                  {toast.timestamp}
                </span>
              </div>

              <button
                onClick={() => onDismiss(toast.id)}
                className="text-stone-400 hover:text-stone-600 p-0.5 rounded-full transition-colors self-start"
              >
                <X size={14} />
              </button>

              {/* Sparkle effect */}
              {toast.type === 'success' && (
                <div className="absolute right-8 top-3 text-emerald-400/20 animate-pulse">
                  <Sparkles size={12} />
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
