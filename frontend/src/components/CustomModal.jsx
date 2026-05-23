import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const CustomModal = ({ isOpen, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-bakery-200 bg-white p-6 shadow-2xl dark:border-bakery-900 dark:bg-[#180e0a]"
          >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between border-b border-bakery-100 pb-3 dark:border-bakery-900">
              <h3 className="text-lg font-bold tracking-tight text-bakery-950 dark:text-white">{title}</h3>
              <button
                onClick={onClose}
                className="rounded-full p-1 text-bakery-650 hover:bg-bakery-50 hover:text-bakery-950 dark:text-bakery-300 dark:hover:bg-bakery-950"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[70vh] overflow-y-auto pr-1">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CustomModal;
