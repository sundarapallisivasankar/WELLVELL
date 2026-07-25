import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';

// Reused by AdminResourceManager (add/edit forms) and the
// Quotes/Contact reply panels - a plain centered overlay in the same
// visual language as the rest of the admin portal.
export default function AdminModal({ open, onClose, title, children, wide = false }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`glass-card w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[85vh] overflow-y-auto p-6`}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-lg font-semibold text-slate-50">{title}</h2>
                <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-100">
                  <FiX size={20} />
                </button>
              </div>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
