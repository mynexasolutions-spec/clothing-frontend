import React, { useState } from 'react';
import { Loader2, Mail, Trash2, Eye } from 'lucide-react';
import { useContactMessagesAdmin, useContactAdminMutations } from '../../hooks/useContact';
import type { ContactMessage } from '../../lib/blogTypes';

export const AdminContact: React.FC = () => {
  const { data: messages, isLoading } = useContactMessagesAdmin();
  const { markRead, remove } = useContactAdminMutations();
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const openMessage = (msg: ContactMessage) => {
    setSelected(msg);
    if (msg.status === 'NEW') {
      markRead.mutate({ id: msg.id, status: 'READ' });
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 text-left font-display">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 uppercase tracking-tight">
          Contact Messages
        </h1>
        <p className="text-xs text-neutral-500 mt-1">Inquiries from the storefront contact form.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-[#8b1a2a]" size={28} />
        </div>
      ) : !messages?.length ? (
        <div className="text-center py-16 border border-dashed border-neutral-300 rounded-2xl bg-white">
          <Mail className="mx-auto mb-3 text-neutral-300" size={40} />
          <p className="text-sm text-neutral-500">No messages yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-neutral-200 rounded-2xl divide-y divide-neutral-100 max-h-[70vh] overflow-y-auto">
            {messages.map((msg: ContactMessage) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => openMessage(msg)}
                className={`w-full text-left px-4 py-3 hover:bg-neutral-50 transition-colors ${
                  selected?.id === msg.id ? 'bg-[#8b1a2a]/5' : ''
                }`}
              >
                <div className="flex justify-between gap-2">
                  <p className="text-sm font-bold text-neutral-900 truncate">{msg.name}</p>
                  <span
                    className={`shrink-0 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      msg.status === 'NEW'
                        ? 'bg-[#8b1a2a]/10 text-[#8b1a2a]'
                        : 'bg-neutral-100 text-neutral-500'
                    }`}
                  >
                    {msg.status}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 truncate">{msg.email}</p>
                <p className="text-[10px] text-neutral-400 mt-1">
                  {new Date(msg.createdAt).toLocaleString('en-IN')}
                </p>
              </button>
            ))}
          </div>

          <div className="bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6 min-h-[280px]">
            {selected ? (
              <div className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-neutral-900">{selected.name}</h2>
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-sm text-[#8b1a2a] hover:underline"
                    >
                      {selected.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Delete this message?')) {
                        remove.mutate(selected.id);
                        setSelected(null);
                      }
                    }}
                    className="p-2 text-neutral-400 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                {selected.subject && (
                  <p className="text-xs font-bold uppercase text-neutral-500">Subject: {selected.subject}</p>
                )}
                <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                <p className="text-[10px] text-neutral-400">
                  Received {new Date(selected.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-neutral-400">
                <Eye size={32} className="mb-2 opacity-40" />
                <p className="text-xs uppercase tracking-wider font-bold">Select a message</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
