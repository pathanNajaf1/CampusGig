import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Send, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import * as messagesApi from '../api/messages';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import { SkeletonLines } from '../components/Skeleton';

const POLL_INTERVAL_MS = 4000;

export default function Messages() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const pollRef = useRef(null);
  const bottomRef = useRef(null);
  const lastFetchRef = useRef(null);

  const fetchConversations = useCallback(async () => {
    const res = await messagesApi.getConversations();
    setConversations(res.data);
  }, []);

  useEffect(() => {
    fetchConversations().finally(() => setLoading(false));
    const interval = setInterval(fetchConversations, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchConversations]);

  const fetchMessages = useCallback(
    async (isPoll = false) => {
      if (!conversationId) return;
      const res = await messagesApi.getMessages(
        conversationId,
        isPoll ? lastFetchRef.current : null
      );
      if (res.data.length > 0) {
        setMessages((prev) => (isPoll ? [...prev, ...res.data] : res.data));
        lastFetchRef.current = res.data[res.data.length - 1].createdAt;
      } else if (!isPoll) {
        setMessages([]);
        lastFetchRef.current = new Date(0).toISOString();
      }
    },
    [conversationId]
  );

  useEffect(() => {
    if (!conversationId) return;
    setMessages([]);
    lastFetchRef.current = null;
    fetchMessages(false);

    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => fetchMessages(true), POLL_INTERVAL_MS);
    return () => clearInterval(pollRef.current);
  }, [conversationId, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const body = text;
    setText('');
    const res = await messagesApi.sendMessage(conversationId, body);
    setMessages((prev) => [...prev, res.data]);
    lastFetchRef.current = res.data.createdAt;
    fetchConversations();
  };

  const activeConversation = conversations.find((c) => c._id === conversationId);
  const otherParticipant = activeConversation?.participants.find((p) => p._id !== user._id);

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-surface border border-border-soft rounded-xl overflow-hidden">
      {/* Conversation list */}
      <div className="w-72 shrink-0 border-r border-border-soft overflow-y-auto">
        <div className="px-4 py-3 border-b border-border-soft">
          <h2 className="font-medium text-sm">Messages</h2>
        </div>
        {loading ? (
          <div className="p-4">
            <SkeletonLines count={4} />
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={MessageCircle}
              title="No conversations yet."
              subtitle="Message a client or freelancer from a gig page."
            />
          </div>
        ) : (
          conversations.map((c) => {
            const other = c.participants.find((p) => p._id !== user._id);
            return (
              <Link
                key={c._id}
                to={`/messages/${c._id}`}
                className={`block px-4 py-3 border-b border-border-soft hover:bg-slate-50 transition-colors ${
                  c._id === conversationId ? 'bg-action-blue/15' : ''
                }`}
              >
                <p className="text-sm font-medium text-ink truncate">{other?.name || 'User'}</p>
                {c.gig && <p className="text-xs text-campus-blue truncate">{c.gig.title}</p>}
                <p className="text-xs text-ink-soft truncate mt-0.5">
                  {c.lastMessage || 'No messages yet'}
                </p>
              </Link>
            );
          })
        )}
      </div>

      {/* Thread */}
      <div className="flex-1 flex flex-col min-w-0">
        {!conversationId ? (
          <div className="flex-1 flex items-center justify-center text-ink-soft text-sm">
            Select a conversation to start messaging.
          </div>
        ) : (
          <>
            <div className="px-5 py-3 border-b border-border-soft">
              <p className="text-sm font-medium text-ink">{otherParticipant?.name || 'Conversation'}</p>
              {activeConversation?.gig && (
                <p className="text-xs text-ink-soft">Re: {activeConversation.gig.title}</p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {messages.map((m) => {
                const isMine = m.sender._id === user._id;
                return (
                  <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[70%] rounded-xl px-4 py-2.5 ${
                        isMine ? 'bg-action-blue text-white' : 'bg-slate-100 text-ink'
                      }`}
                    >
                      <p className="text-sm">{m.text}</p>
                      <p className={`text-[10px] mt-1 ${isMine ? 'text-white/70' : 'text-ink-soft'}`}>
                        {formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-border-soft flex gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 rounded-lg border border-border-soft focus:border-action-blue transition-colors text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-action-blue text-white hover:bg-action-blue-hover transition-colors cursor-pointer"
              >
                <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
