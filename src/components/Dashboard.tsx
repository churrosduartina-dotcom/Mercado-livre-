import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { doc, onSnapshot, updateDoc, collection, addDoc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Wallet, Clock, ShieldCheck, Copy, ExternalLink, LogOut, Search, BarChart3, Settings } from 'lucide-react';
import { UserData, OperationType } from '../types';
import { handleFirestoreError } from '../firestoreUtils';
import { ProductSearch } from './ProductSearch';
import { Reports } from './Reports';
import { AdminPanel } from './AdminPanel';

export function Dashboard() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'reports'>('search');
  const [clickCount, setClickCount] = useState(0);

  useEffect(() => {
    if (!auth.currentUser) return;

    const path = `users/${auth.currentUser.uid}`;
    const unsubscribe = onSnapshot(doc(db, path), (snapshot) => {
      if (snapshot.exists()) {
        setUserData(snapshot.data() as UserData);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });

    return () => unsubscribe();
  }, []);

  const handleRegisterEarning = async (valor: number = 1) => {
    if (!auth.currentUser || !userData) return;
    
    const userPath = `users/${auth.currentUser.uid}`;
    const historyPath = `users/${auth.currentUser.uid}/history`;

    try {
      await updateDoc(doc(db, userPath), {
        ganhos: userData.ganhos + valor,
        cliques: userData.cliques + 1
      });

      await addDoc(collection(db, historyPath), {
        data: Date.now(),
        valor: valor
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }
  };

  const copyPix = () => {
    navigator.clipboard.writeText("14996033779");
    alert("PIX copiado!");
  };

  const handleHeaderClick = () => {
    setClickCount(prev => prev + 1);
    if (clickCount >= 2) {
      const pass = prompt("Senha ADM:");
      if (pass === "D.272168m") {
        setShowAdmin(true);
      }
      setClickCount(0);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff6a00]"></div>
      </div>
    );
  }

  if (!userData) return null;

  const isExpired = Date.now() > userData.expira || !userData.ativo;

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white pb-20">
      {/* Header */}
      <header className="bg-[#ff6a00] p-6 sticky top-0 z-50 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 
            onClick={handleHeaderClick}
            className="text-2xl font-black tracking-tighter cursor-pointer select-none"
          >
            🔥 MEC POP PRO
          </h1>
          <button 
            onClick={() => auth.signOut()}
            className="bg-black/20 hover:bg-black/30 p-2 rounded-full transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Status Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="bg-[#1c1c1c] p-6 rounded-2xl border border-white/5 flex items-center gap-4">
            <div className="bg-[#ff6a00]/20 p-4 rounded-xl text-[#ff6a00]">
              <Wallet size={32} />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase tracking-wider">Ganhos Totais</p>
              <h2 className="text-3xl font-black">R$ {userData.ganhos.toFixed(2)}</h2>
            </div>
          </div>

          <div className="bg-[#1c1c1c] p-6 rounded-2xl border border-white/5 flex items-center gap-4">
            <div className="bg-blue-500/20 p-4 rounded-xl text-blue-500">
              <Clock size={32} />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase tracking-wider">Plano Expira em</p>
              <h2 className="text-xl font-bold">
                {new Date(userData.expira).toLocaleDateString()}
              </h2>
              {isExpired && <span className="text-red-500 text-xs font-bold uppercase">Expirado!</span>}
            </div>
          </div>
        </motion.div>

        {/* Subscription Card */}
        {isExpired && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#1c1c1c] p-6 rounded-2xl border-2 border-[#ff6a00] shadow-[0_0_20px_rgba(255,106,0,0.2)]"
          >
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="text-[#ff6a00]" size={24} />
              <h3 className="text-xl font-bold">Assinar Plano Premium</h3>
            </div>
            <p className="text-gray-400 mb-6">Seu acesso expirou. Renove agora para continuar lucrando com as melhores ofertas.</p>
            
            <div className="space-y-3">
              <div className="bg-[#0a0a0a] p-4 rounded-xl flex items-center justify-between border border-white/5">
                <span className="font-mono text-gray-300">14996033779</span>
                <button 
                  onClick={copyPix}
                  className="text-[#ff6a00] hover:text-[#ff8533] flex items-center gap-1 text-sm font-bold"
                >
                  <Copy size={16} /> Copiar
                </button>
              </div>
              
              <a 
                href="https://wa.me/5514996033779?text=Já%20paguei%20o%20PIX%20do%20MEC%20POP" 
                target="_blank" 
                rel="noreferrer"
                className="block w-full bg-[#ff6a00] hover:bg-[#ff8533] text-white text-center font-bold py-4 rounded-xl transition-all"
              >
                Enviar Comprovante no WhatsApp
              </a>
            </div>
          </motion.div>
        )}

        {/* Main Content Tabs */}
        {!isExpired && (
          <div className="space-y-6">
            <div className="flex gap-2 bg-[#1c1c1c] p-1 rounded-xl border border-white/5">
              <button 
                onClick={() => setActiveTab('search')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${activeTab === 'search' ? 'bg-[#ff6a00] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                <Search size={20} /> Ofertas
              </button>
              <button 
                onClick={() => setActiveTab('reports')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${activeTab === 'reports' ? 'bg-[#ff6a00] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                <BarChart3 size={20} /> Relatórios
              </button>
            </div>

            {activeTab === 'search' ? (
              <ProductSearch onEarn={handleRegisterEarning} />
            ) : (
              <Reports userId={auth.currentUser.uid} />
            )}
          </div>
        )}
      </main>

      {/* Admin Modal */}
      {showAdmin && (
        <AdminPanel onClose={() => setShowAdmin(false)} />
      )}
    </div>
  );
}
