import { useCallback, useEffect, useState } from 'react';
import { Loader2, MessageSquare, RefreshCw, Send } from 'lucide-react';
import ownerService from '../../services/ownerService';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';

/**
 * Owner messaging interface backed by REST endpoints.
 * Ready to subscribe to Socket.IO events in Phase 8 once Member 2 deploys the realtime server.
 */
export default function OwnerMessages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');

  const fetchConversations = useCallback(async () => {
    setIsLoadingList(true);
    setError('');
    try {
      const response = await ownerService.getConversations();
      const list = response?.data;
      const items = Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : [];
      setConversations(items);
      if (items.length > 0) {
        setActiveId((prev) => prev || items[0].id);
      }
    } catch (err) {
      setConversations([]);
      setError(err?.message || 'Unable to load conversations.');
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  const fetchMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    setIsLoadingThread(true);
    try {
      const response = await ownerService.getConversationMessages(conversationId);
      const list = response?.data;
      setMessages(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } catch (err) {
      setMessages([]);
      setError(err?.message || 'Unable to load messages for this conversation.');
    } finally {
      setIsLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (activeId) {
      fetchMessages(activeId);
    }
  }, [activeId, fetchMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    setIsSending(true);
    setError('');
    try {
      await ownerService.sendMessage(activeId, draft.trim());
      setDraft('');
      await fetchMessages(activeId);
    } catch (err) {
      setError(err?.message || 'Unable to send message.');
    } finally {
      setIsSending(false);
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Messages</h2>
          <p className="mt-1 text-sm text-slate-600">
            Communicate directly with students inquiring about your hostels. Realtime Socket.IO sync
            activates when connected to Member 2&apos;s server.
          </p>
        </div>
        <button type="button" onClick={fetchConversations} disabled={isLoadingList} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoadingList ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {isLoadingList ? (
        <div className="card space-y-3 p-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Conversations started by students from your approved hostel listings will appear here."
        />
      ) : (
        <div className="card grid min-h-[440px] overflow-hidden md:grid-cols-12">
          {/* Conversation list */}
          <aside className="border-b border-slate-200 md:col-span-4 md:border-b-0 md:border-r">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Conversations ({conversations.length})
            </div>
            <ul className="divide-y divide-slate-100">
              {conversations.map((conv) => {
                const selected = conv.id === activeId;
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(conv.id)}
                      className={`w-full px-4 py-3 text-left transition-colors ${
                        selected ? 'bg-brand-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {conv.studentName || conv.student?.fullName || 'Student'}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {conv.hostelName || conv.hostel?.name || 'Hostel'}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Active thread */}
          <div className="flex flex-col md:col-span-8">
            <div className="border-b border-slate-200 px-4 py-3">
              <p className="text-sm font-semibold text-navy-900">
                {activeConversation?.studentName || activeConversation?.student?.fullName || 'Conversation'}
              </p>
              <p className="text-xs text-slate-500">
                {activeConversation?.hostelName || activeConversation?.hostel?.name || ''}
              </p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {isLoadingThread ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-2/3" />
                  <Skeleton className="ml-auto h-12 w-2/3" />
                </div>
              ) : messages.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No messages in this conversation yet.
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine =
                    msg.senderId === user?.id ||
                    msg.sender_id === user?.id ||
                    String(msg.senderRole || '').toUpperCase() === 'OWNER';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm ${
                          isMine
                            ? 'bg-brand-700 text-white'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {msg.body || msg.content}
                      </div>
                      <span className="mt-1 text-[10px] text-slate-400">
                        {formatDateTime(msg.createdAt || msg.created_at)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-slate-200 p-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your reply..."
                aria-label="Message text"
                className="input-field flex-1 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={isSending || !draft.trim() || !activeId}
                className="btn-primary py-2"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
