import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { X, Users, CheckCircle, XCircle, CalendarPlus, Search } from 'lucide-react';
import { UserData, OperationType } from '../types';
import { handleFirestoreError } from '../firestoreUtils';

interface UserWithId extends UserData {
  id: string;
}

interface Props {
  onClose: () => void;
}

export function AdminPanel({ onClose }: Props) {
  const [users, setUsers] = useState<UserWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    const path = 'users';
    try {
      const snapshot = await getDocs(collection(db, path));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserWithId));
      setUsers(data);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateUser = async (id: string, updates: Partial<UserData>) => {
    const path = `users/${id}`;
    try {
      await updateDoc(doc(db, path), updates);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-[#111] w-full max-w-4xl h-[80vh] rounded-3xl border border-white/10 flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-bottom border-white/5 flex justify-between items-center bg-[#1c1c1c]">
          <div className="flex items-center gap-3">
            <div className="bg-[#ff6a00] p-2 rounded-lg">
              <Users size={24} />
            </div>
            <h2 className="text-2xl font-black tracking-tighter">PAINEL ADMINISTRATIVO</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 bg-[#161616] border-b border-white/5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Buscar por email ou ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-4 pl-12 focus:border-[#ff6a00] outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#ff6a00]"></div>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div key={user.id} className="bg-[#1c1c1c] p-5 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-bold text-white">{user.email}</p>
                  <p className="text-xs font-mono text-gray-500">{user.id}</p>
                  <div className="flex gap-3 text-xs font-bold uppercase tracking-wider">
                    <span className={user.ativo ? 'text-green-500' : 'text-red-500'}>
                      {user.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                    <span className="text-gray-400">
                      Ganhos: R$ {user.ganhos.toFixed(2)}
                    </span>
                    <span className="text-gray-400">
                      Expira: {new Date(user.expira).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdateUser(user.id, { ativo: !user.ativo })}
                    className={`p-2 rounded-lg transition-all ${user.ativo ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'}`}
                    title={user.ativo ? 'Desativar' : 'Ativar'}
                  >
                    {user.ativo ? <XCircle size={20} /> : <CheckCircle size={20} />}
                  </button>
                  <button
                    onClick={() => handleUpdateUser(user.id, { expira: user.expira + 30 * 86400000 })}
                    className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 p-2 rounded-lg transition-all"
                    title="+30 Dias"
                  >
                    <CalendarPlus size={20} />
                  </button>
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => handleUpdateUser(user.id, { role: 'admin' })}
                      className="bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 p-2 rounded-lg transition-all text-xs font-bold px-3"
                    >
                      Tornar ADM
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
