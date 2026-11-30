import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { auth, db } from '../lib/Config';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot
} from 'firebase/firestore';
import DashboardLayout from '@/components/DashboardLayout';
import { Send, History, User, CreditCard, Copy, Check, TrendingUp, Eye, EyeOff, ArrowUpRight, ArrowDownLeft, Globe2, ShieldCheck, Sparkles, ChevronRight, Landmark } from 'lucide-react';
import { toast } from 'sonner';
import info_1 from '../assets/info.png'

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showBal, setShowBal] = useState(true);

  const sentReady = useRef(false);
  const receivedReady = useRef(false);

  useEffect(() => {
    if (!user) return;

    const txRef = collection(db, "nest_transactions");

    const q1 = query(
      txRef,
      where("sender_id", "==", user.uid),
      orderBy("created_at", "desc"),
      limit(5)
    );

    const q2 = query(
      txRef,
      where("receiver_id", "==", user.uid),
      orderBy("created_at", "desc"),
      limit(5)
    );

    let sentTxs: any[] = [];
    let receivedTxs: any[] = [];

    const unsub1 = onSnapshot(q1, (snapshot) => {
      sentTxs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      sentReady.current = true;
      mergeTxs();
    });

    const unsub2 = onSnapshot(q2, (snapshot) => {
      receivedTxs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      receivedReady.current = true;
      mergeTxs();
    });

    const mergeTxs = () => {
      const combined = [...sentTxs, ...receivedTxs]
        .sort((a, b) => {
          const aTime = a.created_at?.toDate?.() || new Date(a.created_at);
          const bTime = b.created_at?.toDate?.() || new Date(b.created_at);
          return bTime - aTime;
        })
        .slice(0, 5);

      setTxs(combined);

      if (sentReady.current && receivedReady.current) {
        setLoading(false);
      }
    };

    return () => {
      unsub1();
      unsub2();
    };
  }, [user?.uid]);

  const copy = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.account_number);
    setCopied(true);
    toast.success('Account number copied');
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return null;

  const firstName = user.name.split(' ')[0];
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 px-1">

        {/* ═══════════ TOP SECTION — Division Banner + Greeting ═══════════ */}
        <div className="flex flex-col gap-4">

          {/* Premium division ribbon */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-[#0b24f3] dark:from-slate-950 dark:via-slate-900 dark:to-[#0b24f3] px-1 py-1 sm:px-1 sm:py-1">
            {/* subtle animated glow */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[tomato]/30 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 left-1/3 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-8 sm:py-4 shadow-sm">
    <div className="relative flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
      <p className="text-sm sm:text-lg font-bold text-slate-800 dark:text-slate-200 tracking-tight whitespace-nowrap">
        Trust Bank Plc <span className="font-normal text-slate-500">is a Division of</span>
      </p>
      <img
        src={info_1}
        alt="Trust Bank division"
        className="h-8 sm:h-11 w-auto object-contain"
      />
    </div>
  </div>
          </div>

          {/* Greeting */}
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[tomato] dark:text-orange-400 mb-1">
                {today}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                Welcome back, {firstName} <span className="inline-block animate-pulse">👋</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                Here's what's happening with your account today.
              </p>
            </div>

            {/* Status pill */}
            <div className="flex items-center gap-2 rounded-full bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800/60 px-3.5 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              <span className="text-xs font-semibold text-green-700 dark:text-green-400">
                {user.frozen ? 'Restricted' : 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* ═══════════ FROZEN NOTICE ═══════════ */}
        {user.frozen && (
          <div className="rounded-2xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800 p-4 sm:p-5 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-red-100 dark:bg-red-900 flex items-center justify-center text-xl">
              ⚠️
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-red-700 dark:text-red-400">Account Frozen</h3>
              <p className="text-xs sm:text-sm text-red-600 dark:text-red-300 mt-1 leading-relaxed">
                Your account has been temporarily restricted. You cannot perform any transactions at the moment.
                Please contact customer support at <span className="font-semibold">support.trustbankplc@gmail.com</span>
              </p>
            </div>
          </div>
        )}

        {/* ═══════════ BALANCE CARD ═══════════ */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-[#0b24f3] to-slate-950 p-6 sm:p-8 text-white shadow-2xl shadow-indigo-500/25">
          {/* Decorative glows */}
          <div className="absolute top-0 right-0 w-72 h-72 sm:w-96 sm:h-96 bg-[tomato] opacity-25 rounded-full blur-[100px]" />
          <div className="absolute -bottom-20 -left-10 w-64 h-64 bg-indigo-400 opacity-20 rounded-full blur-[100px]" />
          {/* card texture lines */}
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 16px)' }} />

          <div className="relative">
            <div className="flex justify-between items-start gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs sm:text-sm text-slate-300 font-medium">Total Balance</p>
                  <ShieldCheck className="w-3.5 h-3.5 text-green-400 shrink-0" />
                </div>
                <div className="flex items-center gap-2 sm:gap-3 mt-2">
                  <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight truncate">
                    {showBal
                      ? `$${Number(user.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                      : '$ ••••••••'}
                  </p>
                  <button
                    onClick={() => setShowBal(!showBal)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 transition shrink-0"
                    aria-label="Toggle balance visibility"
                  >
                    {showBal ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-2 text-xs text-green-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" /> +2.5% this month
                </p>
              </div>
              <CreditCard className="w-7 h-7 sm:w-9 sm:h-9 text-white/40 shrink-0" />
            </div>

            <div className="mt-6 sm:mt-8 pt-5 border-t border-white/10 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Account Number</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <p className="text-base sm:text-lg font-mono font-semibold tracking-wider">{user.account_number}</p>
                  <button
                    onClick={copy}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition"
                    aria-label="Copy account number"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="text-right sm:pr-1">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Bank</p>
                <p className="text-base sm:text-lg font-bold mt-1.5">{user.bank_name}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ QUICK ACTIONS ═══════════ */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4">
          {[
            { to: '/transfer?mode=internal', icon: Send, label: 'Trust Transfer', color: 'from-[tomato] to-orange-500' },
            { to: '/transfer?mode=external', icon: Globe2, label: 'Wire Transfer', color: 'from-indigo-500 to-blue-600' },
            { to: '/transactions', icon: History, label: 'History', color: 'from-blue-500 to-blue-600' },
            { to: '/profile', icon: User, label: 'Profile', color: 'from-purple-500 to-purple-600' },
            { to: '/cards', icon: CreditCard, label: 'Cards', color: 'from-green-500 to-green-600' },
          ].map((a) => (
            <Link
              key={a.label}
              to={user.frozen ? "#" : a.to}
              onClick={(e) => {
                if (user.frozen) {
                  e.preventDefault();
                  toast.error('Account is frozen');
                }
              }}
              className={`group p-3.5 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-all duration-300
                ${user.frozen ? 'opacity-50 cursor-not-allowed' : 'hover:border-[tomato]/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200 dark:hover:shadow-black/40'}
              `}
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center mb-2.5 sm:mb-3 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-lg`}>
                <a.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
              </div>
              <p className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm leading-tight">{a.label}</p>
            </Link>
          ))}
        </div>

        {/* ═══════════ RECENT TRANSACTIONS ═══════════ */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[tomato] hidden sm:block" />
              Recent Activity
            </h2>
            <Link
              to="/transactions"
              className="text-xs sm:text-sm text-[tomato] font-semibold flex items-center gap-0.5 hover:underline"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 sm:h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : txs.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <History className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-700" />
              <p className="text-sm sm:text-base">No transactions yet. Send your first transfer to get started!</p>
            </div>
          ) : (
            <div className="space-y-1.5 sm:space-y-2">
              {txs.map((tx) => {
                const outgoing = tx.sender_id === user.uid;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center ${outgoing ? 'bg-red-100 dark:bg-red-950/30 text-red-600' : 'bg-green-100 dark:bg-green-950/30 text-green-600'}`}>
                        {outgoing ? <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" /> : <ArrowDownLeft className="w-4 h-4 sm:w-5 sm:h-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                          {outgoing ? tx.receiver_name : tx.sender_name}
                        </p>
                        <p className="text-[11px] sm:text-xs text-slate-500">
                          {tx.created_at
                            ? new Date(
                                tx.created_at.toDate
                                  ? tx.created_at.toDate()
                                  : tx.created_at
                              ).toLocaleString()
                            : 'Loading...'}
                        </p>
                      </div>
                    </div>
                    <p className={`font-bold text-sm sm:text-base whitespace-nowrap ${outgoing ? 'text-red-600' : 'text-green-600'}`}>
                      {outgoing ? '-' : '+'}${Number(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;