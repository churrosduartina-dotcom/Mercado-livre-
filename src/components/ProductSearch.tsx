import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, ExternalLink, TrendingUp } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  price: number;
  thumbnail: string;
  permalink: string;
}

interface Props {
  onEarn: (valor: number) => void;
}

export function ProductSearch({ onEarn }: Props) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(`https://api.mercadolibre.com/sites/MLB/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setProducts(data.results.slice(0, 12));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Buscar produtos..."
          className="flex-1 bg-[#1c1c1c] border border-white/10 rounded-xl p-4 focus:border-[#ff6a00] outline-none transition-all"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-[#ff6a00] hover:bg-[#ff8533] px-6 rounded-xl font-bold transition-all disabled:opacity-50"
        >
          {loading ? '...' : <Search size={24} />}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {products.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#1c1c1c] p-4 rounded-2xl border border-white/5 flex flex-col gap-4 group"
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
              <img 
                src={p.thumbnail.replace('-I.jpg', '-O.jpg')} 
                alt={p.title}
                className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex-1 space-y-2">
              <h3 className="font-bold line-clamp-2 text-sm leading-tight">{p.title}</h3>
              <p className="text-[#ff6a00] text-xl font-black">R$ {p.price.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onEarn(1)}
                className="bg-green-500/10 hover:bg-green-500/20 text-green-500 font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all text-sm"
              >
                <TrendingUp size={16} /> Ganhar
              </button>
              <a
                href={p.permalink}
                target="_blank"
                rel="noreferrer"
                className="bg-white/5 hover:bg-white/10 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all text-sm border border-white/10"
              >
                <ExternalLink size={16} /> Ver
              </a>
            </div>
          </motion.div>
        ))}
      </div>
      
      {products.length === 0 && !loading && (
        <div className="text-center py-20 text-gray-500">
          <Search size={48} className="mx-auto mb-4 opacity-20" />
          <p>Busque por produtos para começar a ganhar</p>
        </div>
      )}
    </div>
  );
}
