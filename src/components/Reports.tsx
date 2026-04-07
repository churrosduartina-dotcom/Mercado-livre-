import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Calendar, Filter, TrendingUp } from 'lucide-react';
import { HistoryItem, OperationType } from '../types';
import { handleFirestoreError } from '../firestoreUtils';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Props {
  userId: string;
}

export function Reports({ userId }: Props) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'dia' | 'semana' | 'mes' | 'ano'>('semana');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchHistory = async (type: 'dia' | 'semana' | 'mes' | 'ano' | 'custom') => {
    setLoading(true);
    const path = `users/${userId}/history`;
    try {
      const q = query(collection(db, path), orderBy('data', 'asc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HistoryItem));
      
      const agora = Date.now();
      let filtered = data;

      if (type !== 'custom') {
        const limits = {
          dia: 86400000,
          semana: 604800000,
          mes: 2592000000,
          ano: 31536000000
        };
        filtered = data.filter(item => agora - item.data < limits[type as keyof typeof limits]);
      } else if (startDate && endDate) {
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime() + 86400000; // include full end day
        filtered = data.filter(item => item.data >= start && item.data <= end);
      }

      setHistory(filtered);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(filter);
  }, [filter]);

  const total = history.reduce((acc, curr) => acc + curr.valor, 0);

  const chartData = {
    labels: history.map(item => new Date(item.data).toLocaleDateString()),
    datasets: [
      {
        label: 'Ganhos (R$)',
        data: history.map(item => item.valor),
        fill: true,
        borderColor: '#ff6a00',
        backgroundColor: 'rgba(255, 106, 0, 0.1)',
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#ff6a00',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1c1c1c',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#ff6a00',
        borderWidth: 1,
        padding: 12,
        displayColors: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#666' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#666', maxRotation: 45, minRotation: 45 }
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1c1c1c] p-6 rounded-2xl border border-white/5 space-y-6">
        <div className="flex flex-wrap gap-2">
          {(['dia', 'semana', 'mes', 'ano'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === t ? 'bg-[#ff6a00] text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-[#0a0a0a] border border-white/10 rounded-lg p-2 text-sm outline-none focus:border-[#ff6a00]"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-[#0a0a0a] border border-white/10 rounded-lg p-2 text-sm outline-none focus:border-[#ff6a00]"
          />
          <button
            onClick={() => fetchHistory('custom')}
            className="bg-white/5 hover:bg-white/10 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2 border border-white/10 transition-all"
          >
            <Filter size={16} /> Filtrar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-[#1c1c1c] p-6 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-gray-400 font-bold uppercase tracking-wider text-sm">Desempenho no Período</h3>
            <div className="text-[#ff6a00] flex items-center gap-2">
              <TrendingUp size={20} />
              <span className="text-2xl font-black">R$ {total.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="h-[300px]">
            {history.length > 0 ? (
              <Line data={chartData} options={chartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-600 italic">
                Nenhum dado para exibir no período selecionado
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
