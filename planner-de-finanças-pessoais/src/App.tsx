/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Music, 
  VolumeX, 
  Volume2, 
  Clock, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  FileText, 
  Heart, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { Transaction, Bill, SavingsGoal, NotificationItem, CharacterState } from './types';
import { AudioProvider, useAudio } from './components/AudioEngine';
import { Character } from './components/Character';
import { FinanceCalendar } from './components/FinanceCalendar';
import { AnalyticsChart } from './components/AnalyticsChart';
import { NotificationToast } from './components/NotificationToast';

// Default initial database seed
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', description: 'Salário Mensal', amount: 4500.00, type: 'income', category: 'Salário', date: '2026-06-05' },
  { id: 't2', description: 'Freelance Design', amount: 800.00, type: 'income', category: 'Freelance', date: '2026-06-18' },
  { id: 't3', description: 'Supermercado Delícias', amount: 380.00, type: 'expense', category: 'Alimentação', date: '2026-06-20' },
  { id: 't4', description: 'Assinatura Lofi Music', amount: 29.90, type: 'expense', category: 'Serviços', date: '2026-06-22' },
  { id: 't5', description: 'Uber para o Trabalho', amount: 45.00, type: 'expense', category: 'Transporte', date: '2026-06-23' },
  { id: 't6', description: 'Vestido de Chiffon Rosa', amount: 180.00, type: 'expense', category: 'Lazer/Compras', date: '2026-06-24' },
  { id: 't7', description: 'Pagamento: Curso de Aquarela', amount: 150.00, type: 'expense', category: 'Lazer/Compras', date: '2026-06-24' },
];

const INITIAL_BILLS: Bill[] = [
  { id: 'b1', title: 'Internet Fibra', amount: 120.00, dueDate: '2026-06-10', category: 'Serviços', paid: true },
  { id: 'b2', title: 'Energia Elétrica', amount: 195.00, dueDate: '2026-06-15', category: 'Moradia', paid: true },
  { id: 'b3', title: 'Curso de Aquarela', amount: 150.00, dueDate: '2026-06-28', category: 'Lazer/Compras', paid: true },
  { id: 'b4', title: 'Pilates Semanal', amount: 130.00, dueDate: '2026-06-30', category: 'Serviços', paid: false },
];

const INITIAL_GOALS: SavingsGoal[] = [
  { id: 'g1', title: 'Viagem dos Sonhos', targetAmount: 2500.00, currentAmount: 1200.00, category: 'Lazer/Compras', deadline: '2026-12-25' },
  { id: 'g2', title: 'iPad Pro Ilustração', targetAmount: 5000.00, currentAmount: 1800.00, category: 'Outros', deadline: '2026-10-15' },
  { id: 'g3', title: 'Fundo de Emergência', targetAmount: 1500.00, currentAmount: 1500.00, category: 'Outros' },
];

const CharacterDialogs = {
  idle: [
    "Olá! Pronta para deixar suas finanças ainda mais organizadas e fofas hoje? 💕",
    "Cada pequena economia nos ajuda a alcançar nossos grandes sonhos! 🌸",
    "Que tal dar uma olhadinha no seu calendário para ver se temos contas vencendo? 📝",
    "Registrar seus gastos diariamente é o segredo de um planejamento incrível! 🧁",
    "Você está indo muito bem! Seu planner financeiro está lindo! ✨"
  ],
  happy: [
    "Uau! Isso é fantástico! Estou super feliz por você! 🎉🍓",
    "Conquistas financeiras merecem ser muito comemoradas! Eba! 🍭✨",
    "Que orgulho! Mais um passo rumo à realização dos seus sonhos! 🌈💕",
  ],
  thinking: [
    "Hum... anotado no planner! Estou de olho em cada detalhe. 📝✨",
    "Excelente escolha! Manter tudo registrado nos dá clareza. 🌸",
    "Orçamento atualizado com sucesso! Vamos continuar assim? 💕"
  ],
  wave: [
    "Olá, olá! É muito bom ver você por aqui hoje! Acenei para você! 👋🌸",
    "Que seu dia seja doce e seu planejamento financeiro seja perfeito! 🍓🧁",
    "Oi! Estou sempre aqui para te acompanhar nas suas conquistas! 💕"
  ]
};

function PlannerAppContent() {
  const audio = useAudio();

  // State loaded from localStorage or initial state
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('planner_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [bills, setBills] = useState<Bill[]>(() => {
    const saved = localStorage.getItem('planner_bills');
    return saved ? JSON.parse(saved) : INITIAL_BILLS;
  });

  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('planner_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  
  // App UI State
  const [selectedDate, setSelectedDate] = useState<string>('2026-06-24');
  const [characterMood, setCharacterMood] = useState<CharacterState>('idle');
  const [characterMsg, setCharacterMsg] = useState<string>("Oi! Sou a Amélie. Vamos cuidar do seu planner financeiro hoje? 👋🍓");
  
  // Forms State
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txCategory, setTxCategory] = useState('Alimentação');
  const [txDate, setTxDate] = useState('2026-06-24');

  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDueDate, setBillDueDate] = useState('2026-06-24');
  const [billCategory, setBillCategory] = useState('Serviços');

  const [goalDepositId, setGoalDepositId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  // Background particles generator
  const [particles, setParticles] = useState<{ id: number; left: number; delay: number; scale: number }[]>([]);

  useEffect(() => {
    // Generate background sparkle particles once
    const newParticles = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: Math.random() * 95,
      delay: Math.random() * 8,
      scale: 0.5 + Math.random() * 0.8,
    }));
    setParticles(newParticles);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('planner_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('planner_bills', JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem('planner_goals', JSON.stringify(goals));
  }, [goals]);

  // Periodic character interaction (she waves or gives cute advice)
  useEffect(() => {
    const interval = setInterval(() => {
      // Trigger a random idle quote only if the character is in 'idle' mood
      if (characterMood === 'idle') {
        const randomQuotes = CharacterDialogs.idle;
        const randomQuote = randomQuotes[Math.floor(Math.random() * randomQuotes.length)];
        setCharacterMsg(randomQuote);
        
        // Randomly wave occasionally
        if (Math.random() > 0.6) {
          setCharacterMood('wave');
          setTimeout(() => setCharacterMood('idle'), 2500);
        }
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [characterMood]);

  // Push notifications system
  const addNotification = (message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const id = Math.random().toString();
    const timestamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const newNotif: NotificationItem = { id, message, type, timestamp };
    setNotifications(prev => [newNotif, ...prev]);
    
    // Auto-dismiss after 4.5s
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4500);
  };

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Click character to trigger friendly wave
  const handleCharacterClick = () => {
    audio.triggerCoinSFX();
    setCharacterMood('wave');
    const waveQuotes = CharacterDialogs.wave;
    const randomWaveQuote = waveQuotes[Math.floor(Math.random() * waveQuotes.length)];
    setCharacterMsg(randomWaveQuote);
    
    addNotification("Amélie te enviou um abraço virtual! 🥰", "success");

    setTimeout(() => {
      setCharacterMood('idle');
    }, 3000);
  };

  // Financial Calculations
  const incomes = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const outcomes = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const currentBalance = incomes - outcomes;
  const pendingBillsTotal = bills.filter(b => !b.paid).reduce((sum, b) => sum + b.amount, 0);

  // Form handlers
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txDesc.trim() || !txAmount || parseFloat(txAmount) <= 0) return;

    const amount = parseFloat(txAmount);
    const newTx: Transaction = {
      id: Math.random().toString(),
      description: txDesc,
      amount,
      type: txType,
      category: txType === 'income' ? 'Salário' : txCategory,
      date: txDate,
    };

    setTransactions(prev => [newTx, ...prev]);
    
    // Reset inputs
    setTxDesc('');
    setTxAmount('');

    if (txType === 'income') {
      audio.triggerCoinSFX();
      setCharacterMood('happy');
      setCharacterMsg(`Oba! Uma nova receita de R$ ${amount.toFixed(2)} anotada com carinho no seu planner! 💰🌸`);
      addNotification(`Entrada registrada: R$ ${amount.toFixed(2)} 💖`, "success");
    } else {
      audio.triggerNotificationSFX();
      setCharacterMood('thinking');
      setCharacterMsg(`Gasto de R$ ${amount.toFixed(2)} adicionado. Ter clareza dos gastos é o melhor caminho! ✨📝`);
      addNotification(`Gasto anotado: R$ ${amount.toFixed(2)}`, "info");
    }

    setTimeout(() => setCharacterMood('idle'), 4000);
  };

  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billTitle.trim() || !billAmount || parseFloat(billAmount) <= 0) return;

    const amount = parseFloat(billAmount);
    const newBill: Bill = {
      id: Math.random().toString(),
      title: billTitle,
      amount,
      dueDate: billDueDate,
      category: billCategory,
      paid: false,
    };

    setBills(prev => [...prev, newBill]);
    
    // Reset inputs
    setBillTitle('');
    setBillAmount('');

    audio.triggerNotificationSFX();
    setCharacterMood('thinking');
    setCharacterMsg(`Nova conta à pagar registrada: '${billTitle}' de R$ ${amount.toFixed(2)}. Vamos nos planejar para pagar no prazo! 🗓️💕`);
    addNotification(`Conta adicionada: ${billTitle} (R$ ${amount.toFixed(2)})`, "warning");

    setTimeout(() => setCharacterMood('idle'), 4000);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    addNotification("Registro removido do planner", "info");
  };

  const handleMarkBillAsPaid = (bill: Bill) => {
    if (bill.paid) return;

    // 1. Update bill
    setBills(prev => prev.map(b => b.id === bill.id ? { ...b, paid: true } : b));

    // 2. Add auto-transaction for the expense
    const newTx: Transaction = {
      id: Math.random().toString(),
      description: `Pagamento: ${bill.title}`,
      amount: bill.amount,
      type: 'expense',
      category: bill.category,
      date: bill.dueDate,
    };
    setTransactions(prev => [newTx, ...prev]);

    // 3. Audio & Character FX
    audio.triggerBillSFX();
    setCharacterMood('happy');
    setCharacterMsg(`Eba! Conta '${bill.title}' paga com sucesso! Adorando ver sua responsabilidade financeira! ✨🌱`);
    addNotification(`Conta paga: ${bill.title} (R$ ${bill.amount.toFixed(2)})`, "success");

    setTimeout(() => setCharacterMood('idle'), 4000);
  };

  const handleDepositGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalDepositId || !depositAmount || parseFloat(depositAmount) <= 0) return;

    const amount = parseFloat(depositAmount);
    const selectedGoal = goals.find(g => g.id === goalDepositId);
    if (!selectedGoal) return;

    // Deduct from balance by registering as goal expense transaction
    const newTx: Transaction = {
      id: Math.random().toString(),
      description: `Depósito: ${selectedGoal.title}`,
      amount,
      type: 'expense',
      category: 'Outros',
      date: new Date().toISOString().split('T')[0],
    };
    setTransactions(prev => [newTx, ...prev]);

    // Update goals state
    setGoals(prev => prev.map(g => {
      if (g.id === goalDepositId) {
        const updatedAmount = g.currentAmount + amount;
        const isCompleted = updatedAmount >= g.targetAmount;

        if (isCompleted) {
          audio.triggerGoalSFX();
          setCharacterMood('happy');
          setCharacterMsg(`INCRÍVEL! Você realizou seu sonho: '${g.title}' está 100% concluída! Estou tão orgulhosa! 🏆👑✨`);
          addNotification(`META CONCLUÍDA: ${g.title}! 🎉`, "success");
        } else {
          audio.triggerCoinSFX();
          setCharacterMood('happy');
          setCharacterMsg(`Guardado! R$ ${amount.toFixed(2)} adicionados à meta '${g.title}'. Mais perto do seu sonho! 🍓🎯`);
          addNotification(`Guardou R$ ${amount.toFixed(2)} para ${g.title}`, "success");
        }
        return { ...g, currentAmount: updatedAmount };
      }
      return g;
    }));

    // Reset inputs
    setDepositAmount('');
    setGoalDepositId(null);

    setTimeout(() => setCharacterMood('idle'), 4500);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dot-grid text-warm-charcoal relative py-6 px-4 md:px-8 flex flex-col items-center overflow-x-hidden">
      
      {/* Delicate floating sparkles in background */}
      {particles.map(p => (
        <div
          key={p.id}
          className="sparkle-particle"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            transform: `scale(${p.scale})`,
            width: '8px',
            height: '8px',
            background: p.id % 2 === 0 ? '#FFD1DC' : '#FFDAC1',
          }}
        />
      ))}
        
      {/* Floating Sticky Note for Soundtrack Controls */}
      <div className="fixed bottom-4 right-4 z-40 bg-white/80 backdrop-blur-sm border border-pink-100/60 p-2.5 rounded-2xl shadow-sm flex items-center gap-2 select-none hover:bg-white/95 transition-colors">
        <button
          onClick={() => {
            if (audio.isPlayingMusic) {
              audio.pauseMusic();
              addNotification("Música de fundo pausada", "info");
            } else {
              audio.playMusic();
              addNotification("Música lofi fofa iniciada 🎵", "success");
            }
          }}
          className={`p-2 rounded-xl transition-all flex items-center justify-center ${
            audio.isPlayingMusic 
              ? 'bg-pink-100 text-pink-600 animate-pulse' 
              : 'bg-stone-50 text-stone-400 hover:bg-pink-50'
          }`}
          title={audio.isPlayingMusic ? 'Pausar Trilha Sonora' : 'Tocar Trilha Sonora'}
        >
          <Music size={16} />
        </button>

        <button
          onClick={() => {
            audio.toggleMute();
            addNotification(audio.isMuted ? "Sons ativados 🔊" : "Sons silenciados 🔇", "info");
          }}
          className={`p-2 rounded-xl transition-all flex items-center justify-center ${
            audio.isMuted 
              ? 'bg-amber-100 text-amber-600' 
              : 'bg-stone-50 text-stone-400 hover:bg-pink-50'
          }`}
          title={audio.isMuted ? 'Ativar Sons' : 'Mudar para Mudo'}
        >
          {audio.isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>

        <span className="font-sans text-[10px] font-bold text-stone-400 uppercase tracking-wider pr-1 hidden sm:block">
          {audio.isPlayingMusic ? "Lofi Tocando" : "Lofi Pausado"}
        </span>
      </div>

      {/* Primary Container (Agenda layout) */}
      <div className="w-full max-w-6xl flex flex-col gap-6 relative z-10">
        
        {/* APP TITLE / HEADER WITH CHARACTER */}
        <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
            <img
  src="/morango1.png"
  alt="morango"
  ></img>
<span
  className="text-2xl font-extrabold tracking-widest text-pink-500 uppercase"
  style={{ fontFamily: "Monkeybutt2" }}
>
Meu Controle Financeiro
<img src="public/moranguinho2.png" alt="moranguinho2"
    className="inline-block w-[174px] h-[185px] object-contain" />
</span>
            </div>
            <h1 className="font-serif font-bold text-3xl md:text-4xl text-warm-charcoal tracking-tight flex items-center gap-2">
            Planner
            </h1>
            
          </div>

          {/* Interactive Character Widget */}
          <Character 
            mood={characterMood} 
            message={characterMsg} 
            onCharacterClick={handleCharacterClick}
          />
        </header>

        {/* MAIN BINDER WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT BINDER COLUMN - SUMMARY, ADD TX, DONUT (5 COLS) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* 1. BALANCE & SUMMARY CARD */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-5 rounded-3xl border border-pink-100/60 shadow-sm relative overflow-hidden flex flex-col gap-4"
            >
              <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-15 text-7xl select-none pointer-events-none">
                🍰
              </div>

              {/* Balance display */}
              <div>
                <div className="text-stone-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                  <Wallet size={12} className="text-pink-300" /> Saldo no Planner
                </div>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-stone-400 font-serif font-semibold text-lg">R$</span>
                  <span className="font-sans font-bold text-3xl md:text-4xl text-warm-charcoal tracking-tight">
                    {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Income vs Outcome bar breakdown */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-pink-100/40">
                <div className="bg-emerald-50/50 p-2.5 rounded-2xl border border-emerald-100/30">
                  <div className="text-emerald-500 font-bold text-[9px] uppercase tracking-wider flex items-center gap-0.5">
                    <ArrowUpRight size={10} /> Entradas
                  </div>
                  <div className="font-sans font-bold text-sm text-stone-700 mt-0.5">
                  {new Intl.NumberFormat('pt-BR', {
                 style: 'currency',currency: 'BRL' }).format(incomes)}
                  </div>
                </div>

                <div className="bg-pink-50/40 p-2.5 rounded-2xl border border-pink-100/30">
                  <div className="text-pink-400 font-bold text-[9px] uppercase tracking-wider flex items-center gap-0.5">
                    <ArrowDownLeft size={10} /> Saídas
                  </div>
                  <div className="font-sans font-bold text-sm text-stone-700 mt-0.5">
                  {new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
}).format(outcomes)}
                  </div>
                </div>
              </div>

              {/* Total Pending Bills Info */}
              <div className="flex items-center justify-between p-2.5 bg-amber-50/30 rounded-2xl border border-amber-100/20 mt-1">
                <span className="text-[10px] font-bold text-amber-600/80 uppercase tracking-wider flex items-center gap-1">
                  <AlertCircle size={10} /> Contas Pendentes
                </span>
                <span className="font-sans font-bold text-xs text-stone-600">
                {new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
}).format(pendingBillsTotal)}
                </span>
              </div>
            </motion.div>

            {/* 2. REGISTER NEW TRANSACTION (STICKY NOTE DESIGN) */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }}
              className="bg-gradient-to-br from-[#FFFDF6] to-[#FFFBF0] p-5 rounded-3xl border border-peach-100/70 shadow-xs relative"
            >
              {/* Fake Washi Tape Decal */}
              <div className="absolute -top-1.5 left-6 w-20 h-5 bg-pink-100/50 border border-pink-200/20 rotate-2 rounded-sm opacity-80" />

              <h3 className="font-sans font-semibold text-base text-warm-charcoal mb-4 flex items-center gap-1.5">
                <span>📝</span> Anotar no Planner
              </h3>

              <form onSubmit={handleAddTransaction} className="space-y-3.5">
                {/* Type toggle */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-peach-100/30 rounded-2xl border border-peach-100/20">
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('expense');
                      setTxCategory('Alimentação');
                    }}
                    className={`py-1.5 rounded-xl font-sans text-xs font-semibold transition-all ${
                      txType === 'expense'
                        ? 'bg-pink-100/80 text-pink-700 border border-pink-100 shadow-xs'
                        : 'text-stone-400 hover:text-stone-600'
                    }`}
                  >
                    🍓 Despesa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('income');
                    }}
                    className={`py-1.5 rounded-xl font-sans text-xs font-semibold transition-all ${
                      txType === 'income'
                        ? 'bg-emerald-100/80 text-emerald-700 border border-emerald-100 shadow-xs'
                        : 'text-stone-400 hover:text-stone-600'
                    }`}
                  >
                    🌸 Entrada
                  </button>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 pl-1">
                    Descrição
                  </label>
                  <input
                    type="text"
                    required
                    value={txDesc}
                    onChange={(e) => setTxDesc(e.target.value)}
                    placeholder="Ex: Almoço Saudável, Salário..."
                    className="w-full bg-white/80 border border-pink-100/50 px-3.5 py-2 rounded-2xl text-xs font-medium placeholder-stone-300 transition-all focus:bg-white"
                  />
                </div>

                {/* Amount and Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 pl-1">
                      Valor (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      placeholder="0,00"
                      className="w-full bg-white/80 border border-pink-100/50 px-3.5 py-2 rounded-2xl text-xs font-bold text-warm-charcoal placeholder-stone-300 transition-all focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 pl-1">
                      Data
                    </label>
                    <input
                      type="date"
                      required
                      value={txDate}
                      onChange={(e) => setTxDate(e.target.value)}
                      className="w-full bg-white/80 border border-pink-100/50 px-3 py-2 rounded-2xl text-[11px] font-semibold text-warm-charcoal transition-all focus:bg-white"
                    />
                  </div>
                </div>

                {/* Category (only if expense) */}
                {txType === 'expense' && (
                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 pl-1">
                      Categoria do Gasto
                    </label>
                    <select
                      value={txCategory}
                      onChange={(e) => setTxCategory(e.target.value)}
                      className="w-full bg-white/80 border border-pink-100/50 px-3 py-2 rounded-2xl text-xs font-semibold text-warm-charcoal transition-all focus:bg-white"
                    >
                      <option value="Alimentação">🍰 Alimentação</option>
                      <option value="Transporte">🚗 Transporte</option>
                      <option value="Lazer/Compras">🛍️ Lazer/Compras</option>
                      <option value="Moradia">🏠 Moradia</option>
                      <option value="Serviços">📱 Serviços</option>
                      <option value="Outros">✨ Outros</option>
                    </select>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: '#FF889B' }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full bg-pink-400 text-white font-sans text-xs font-bold py-2.5 rounded-2xl border border-pink-300 shadow-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={14} /> Registrar Entrada / Gasto
                </motion.button>
              </form>
            </motion.div>

            {/* 3. DONUT EXPENSES CHART */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
            >
              <AnalyticsChart transactions={transactions} />
            </motion.div>
            <img
    src="/morango3.png"
    alt="Personagem"
    className="w-70 mx-auto object-contain"
  />
          </div>

          {/* RIGHT BINDER COLUMN - CALENDAR, BILLS checklist, SAVINGS (7 COLS) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* 1. FINANCIAL CALENDAR */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <FinanceCalendar 
                transactions={transactions} 
                bills={bills} 
                selectedDate={selectedDate}
                onDayClick={(date) => {
                  setSelectedDate(date);
                  setTxDate(date);
                  setBillDueDate(date);
                  // Character comments dynamically on calendar day selection!
                  const dayString = date.split('-').reverse().join('/');
                  const dayEvents = bills.filter(b => b.dueDate === date).length + transactions.filter(t => t.date === date).length;
                  if (dayEvents > 0) {
                    setCharacterMood('thinking');
                    setCharacterMsg(`Hum! Olhei aqui no dia ${dayString} e temos anotações importantes para você acompanhar. 👀📋`);
                  } else {
                    setCharacterMood('idle');
                    setCharacterMsg(`Dia ${dayString} livre de contas ou gastos adicionais até agora! Que dia calmo! ✨🍉`);
                  }
                  setTimeout(() => setCharacterMood('idle'), 3000);
                }}
              />
            </motion.div>

            {/* 2. BILLS TO PAY CHECKLIST (CONTAS A PAGAR) */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }}
              className="bg-white p-5 rounded-3xl border border-pink-100/60 shadow-sm relative"
            >
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="font-sans font-semibold text-lg text-warm-charcoal flex items-center gap-1.5">
                  <span>🔔</span> Minhas Contas do Mês
                </h3>
                <span className="text-[10px] font-bold bg-pink-50 text-pink-500 border border-pink-100 px-2 py-0.5 rounded-full">
                  {bills.filter(b => !b.paid).length} Pendentes
                </span>
              </div>

              {/* Bills List */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {bills.map(bill => (
                  <div 
                    key={bill.id}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      bill.paid 
                        ? 'bg-stone-50/50 border-stone-100 opacity-65 pl-2' 
                        : 'bg-gradient-to-r from-pink-50/20 to-white border-pink-100/50 pl-3.5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Checkbox button */}
                      <button
                        onClick={() => handleMarkBillAsPaid(bill)}
                        disabled={bill.paid}
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                          bill.paid
                            ? 'bg-emerald-400 border-emerald-300 text-white'
                            : 'border-pink-200 bg-white hover:bg-pink-50 cursor-pointer text-transparent hover:text-pink-300'
                        }`}
                      >
                        <Check size={12} className="stroke-[3]" />
                      </button>

                      <div>
                        <span className={`font-sans text-xs font-semibold block ${bill.paid ? 'line-through text-stone-400' : 'text-warm-charcoal'}`}>
                          {bill.title}
                        </span>
                        <span className="font-sans text-[9px] text-stone-400 font-medium">
                          Vence em: {bill.dueDate.split('-').reverse().join('/')} • Categoria: {bill.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`font-sans text-xs font-bold ${bill.paid ? 'text-stone-400' : 'text-pink-500'}`}>
                        R$ {bill.amount.toFixed(2)}
                      </span>
                      {bill.paid && (
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-full">
                          Pago
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Bill Form hidden toggle */}
              <div className="mt-4 pt-4 border-t border-pink-100/30">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
                  Adicionar Nova Conta
                </p>
                <form onSubmit={handleAddBill} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      required
                      placeholder="Nome da Conta"
                      value={billTitle}
                      onChange={(e) => setBillTitle(e.target.value)}
                      className="w-full bg-[#FFFDF9] border border-pink-100/50 px-3 py-1.5 rounded-xl text-xs font-medium placeholder-stone-300"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Valor R$"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                      className="w-full bg-[#FFFDF9] border border-pink-100/50 px-3 py-1.5 rounded-xl text-xs font-bold text-warm-charcoal placeholder-stone-300"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="date"
                      required
                      value={billDueDate}
                      onChange={(e) => setBillDueDate(e.target.value)}
                      className="w-full bg-[#FFFDF9] border border-pink-100/50 px-2.5 py-1.5 rounded-xl text-[10px] font-semibold text-warm-charcoal"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full bg-peach-100/60 hover:bg-peach-100 text-peach-700 font-sans text-xs font-bold py-2 rounded-xl border border-peach-200/40 shadow-xs flex items-center justify-center cursor-pointer transition-colors"
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>

            {/* 3. SAVINGS GOALS (METAS DE ECONOMIA) */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
              className="bg-white p-5 rounded-3xl border border-pink-100/60 shadow-sm relative"
            >
              <h3 className="font-sans font-semibold text-lg text-warm-charcoal mb-4 flex items-center gap-1.5">
                <span>🎯</span> Metas de Economia
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {goals.map(goal => {
                  const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                  const isCompleted = percentage >= 100;

                  return (
                    <div 
                      key={goal.id}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between transition-all ${
                        isCompleted 
                          ? 'bg-emerald-50/25 border-emerald-100/80' 
                          : 'bg-[#FFFDF9] border-pink-50'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="font-sans text-xs font-bold text-warm-charcoal truncate max-w-[110px]">
                            {goal.title}
                          </span>
                          <span className="text-sm select-none">
                            {isCompleted ? '🏆' : '🍓'}
                          </span>
                        </div>
                        
                        <div className="text-[10px] text-stone-400 mt-0.5 font-medium">
                          Guardado: R$ {goal.currentAmount.toFixed(0)} / {goal.targetAmount.toFixed(0)}
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-stone-100 rounded-full h-2 mt-2 overflow-hidden border border-white">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1.2, ease: 'easeOut' }}
                            className={`h-full rounded-full ${
                              isCompleted ? 'bg-emerald-400' : 'bg-pink-400'
                            }`}
                          />
                        </div>
                        
                        <div className="text-[9px] text-right text-stone-400 font-bold mt-1">
                          {percentage.toFixed(0)}%
                        </div>
                      </div>

                      {/* Deposit panel */}
                      <div className="mt-3">
                        {goalDepositId === goal.id ? (
                          <form onSubmit={handleDepositGoal} className="flex gap-1.5 items-center">
                            <input
                              type="number"
                              required
                              placeholder="R$"
                              value={depositAmount}
                              onChange={(e) => setDepositAmount(e.target.value)}
                              className="w-full bg-white border border-pink-100/50 px-2 py-1 rounded-lg text-xs font-semibold text-warm-charcoal"
                            />
                            <button
                              type="submit"
                              className="bg-emerald-400 text-white p-1 rounded-lg hover:bg-emerald-500 text-xs font-bold flex-shrink-0"
                            >
                              ✓
                            </button>
                            <button
                              type="button"
                              onClick={() => setGoalDepositId(null)}
                              className="bg-stone-100 text-stone-400 p-1 rounded-lg hover:bg-stone-200 text-xs font-bold flex-shrink-0"
                            >
                              ✕
                            </button>
                          </form>
                        ) : (
                          <button
                            disabled={isCompleted}
                            onClick={() => {
                              setGoalDepositId(goal.id);
                              setDepositAmount('');
                            }}
                            className={`w-full py-1 rounded-xl text-[10px] font-bold transition-colors ${
                              isCompleted 
                                ? 'bg-emerald-100/30 text-emerald-600/80 cursor-not-allowed' 
                                : 'bg-pink-100/40 text-pink-600 hover:bg-pink-100'
                            }`}
                          >
                            {isCompleted ? 'Meta Concluída' : 'Poupar Dinheiro'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

          </div>

        </div>

        {/* 4. RECENT EXPENSES TABLE / LIST */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.3 } }}
          className="bg-white p-5 rounded-3xl border border-pink-100/60 shadow-sm relative overflow-hidden"
        >
          {/* Fake paper divider look */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-pink-100 via-peach-100 to-emerald-100" />

          <div className="flex items-center justify-between mb-4 mt-2">
            <h3 className="font-sans font-semibold text-lg text-warm-charcoal flex items-center gap-1.5">
              <span>📖</span> Histórico do Diário Financeiro
            </h3>
            <span className="font-sans text-[10px] text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Clock size={12} /> {transactions.length} Registros Totais
            </span>
          </div>

          {/* Table list */}
          {transactions.length === 0 ? (
            <div className="text-center py-10 text-stone-400 font-medium text-xs">
              Você ainda não registrou transações. Adicione no formulário acima! 🧁
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs">
                <thead>
                  <tr className="border-b border-pink-50 text-stone-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="pb-2.5 pl-2">Data</th>
                    <th className="pb-2.5">Descrição</th>
                    <th className="pb-2.5">Categoria</th>
                    <th className="pb-2.5">Tipo</th>
                    <th className="pb-2.5 text-right pr-2">Valor</th>
                    <th className="pb-2.5 text-center w-12">Remover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50/40 font-medium">
                  {transactions.map(t => {
                    const dateFormatted = t.date.split('-').reverse().join('/');
                    const isIncome = t.type === 'income';

                    return (
                      <tr key={t.id} className="hover:bg-pink-50/10 transition-colors">
                        <td className="py-3 pl-2 text-stone-400 font-semibold">{dateFormatted}</td>
                        <td className="py-3 text-warm-charcoal font-semibold">{t.description}</td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded-full bg-stone-50 border border-stone-100/50 text-[10px] text-stone-500 font-bold">
                            {t.category}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`text-[10px] font-bold ${isIncome ? 'text-emerald-500' : 'text-pink-400'}`}>
                            {isIncome ? '🌸 Entrada' : '🍓 Despesa'}
                          </span>
                        </td>
                        <td className={`py-3 text-right pr-2 font-bold ${isIncome ? 'text-emerald-600' : 'text-pink-500'}`}>
                          {isIncome ? '+' : '-'} R$ {t.amount.toFixed(2)}
                        </td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => handleDeleteTransaction(t.id)}
                            className="text-stone-300 hover:text-coral-400 p-1.5 rounded-lg transition-colors inline-flex justify-center cursor-pointer"
                            title="Remover"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* Footer info */}
        <footer className="w-full text-center py-6 text-[10px] text-stone-400/80 font-bold tracking-wider uppercase select-none">
          Feito com 💖 • Planner Aquarela • Todos os dados são guardados localmente no navegador ✨
        </footer>

      </div>

      {/* Floating sliding Notifications */}
      <NotificationToast 
        notifications={notifications} 
        onDismiss={handleDismissNotification} 
      />

    </div>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <PlannerAppContent />
    </AudioProvider>
  );
}