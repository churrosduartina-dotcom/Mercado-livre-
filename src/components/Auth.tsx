import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { OperationType } from '../types';
import { handleFirestoreError } from '../firestoreUtils';

export function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const ensureUserDoc = async (user: any) => {
    const path = `users/${user.uid}`;
    try {
      const userDoc = await getDoc(doc(db, path));
      if (!userDoc.exists()) {
        const agora = Date.now();
        await setDoc(doc(db, path), {
          ganhos: 0,
          cliques: 0,
          expira: agora + 7 * 86400000,
          ativo: true,
          role: 'user',
          email: user.email || ''
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleSignup = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      await ensureUserDoc(res.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0f0f0f]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1c1c1c] p-8 rounded-2xl border border-white/5 w-full max-w-md shadow-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-[#ff6a00] mb-2 tracking-tighter">MEC POP PRO</h1>
          <p className="text-gray-400">Entre na sua conta para começar</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 p-3 rounded-lg flex items-center gap-2 text-red-500 mb-6 text-sm">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-3 focus:border-[#ff6a00] focus:ring-1 focus:ring-[#ff6a00] outline-none transition-all"
              placeholder="seu@email.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-3 focus:border-[#ff6a00] focus:ring-1 focus:ring-[#ff6a00] outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <button
              onClick={handleLogin}
              disabled={loading}
              className="bg-[#ff6a00] hover:bg-[#ff8533] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <LogIn size={20} />
              Entrar
            </button>
            <button
              onClick={handleSignup}
              disabled={loading}
              className="bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 border border-white/10"
            >
              <UserPlus size={20} />
              Cadastrar
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
