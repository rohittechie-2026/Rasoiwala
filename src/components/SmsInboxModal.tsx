import React from 'react';
import { MessageSquare, ShieldCheck, X } from 'lucide-react';
import { SmsMessage } from '../types/food';

interface SmsInboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: SmsMessage[];
  phone: string;
}

export const SmsInboxModal: React.FC<SmsInboxModalProps> = ({
  isOpen,
  onClose,
  messages,
  phone,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="SMS Inbox"
    >
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between bg-[#FAFAFA]">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">SMS Messages</h2>
              <p className="text-xs font-mono text-zinc-500 tabular-nums">+91 {phone}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SMS inbox"
            className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-zinc-900">No SMS messages yet</p>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                Your 4-digit delivery PIN will arrive here via SMS as soon as you place an order.
              </p>
            </div>
          ) : (
            messages.map((sms) => (
              <div
                key={sms.id}
                className="p-4 bg-[#FAFAFA] border border-zinc-200 rounded-xl space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-zinc-900">
                    {sms.sender}
                  </span>
                  <span className="text-zinc-500 font-mono tabular-nums">
                    {sms.timestamp}
                  </span>
                </div>

                <p className="text-sm text-zinc-700 leading-relaxed">{sms.body}</p>

                <div className="pt-2 border-t border-zinc-200 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    Order {sms.orderId}
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#C2410C] tabular-nums">
                    PIN: {sms.deliveryPin}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
