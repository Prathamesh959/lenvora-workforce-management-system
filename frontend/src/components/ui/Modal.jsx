import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white border border-[#e2e6ed] rounded-md shadow-lg w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e2e6ed] flex items-center justify-between">
          <h3 id="modal-title" className="text-base font-semibold text-[#111c2d]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded text-[#667085] hover:bg-[#f0f3ff] hover:text-[#111c2d]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
