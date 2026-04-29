import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Shield, Sparkles, Zap, Flame, Key, ArrowLeft, CheckCircle2, Database, HelpCircle } from 'lucide-react';
import { playSound } from '../utils';

export default function ScreenSkillShop({ goBack, stars, setStars, shards, setShards, powerUps, setPowerUps }) {
  const [purchaseMessage, setPurchaseMessage] = useState(null);

  const starItems = [
    { id: 'fifty', name: "Thanh tẩy 50/50", desc: "Loại bỏ 2 phương án sai trong các câu hỏi trắc nghiệm.", cost: 15, currency: 'stars', category: "support", icon: Zap, color: "text-cyan-400" },
    { id: 'shield', name: "Lá chắn Hộ thân", desc: "Bảo vệ bạn khỏi 1 lần trả lời sai mà không bị trừ máu.", cost: 20, currency: 'stars', category: "support", icon: Shield, color: "text-emerald-400" },
    { id: 'heal', name: "Huyết thanh Phục hồi", desc: "Hồi phục toàn bộ máu (HP) ngay lập tức trong trận chiến.", cost: 25, currency: 'stars', category: "support", icon: Flame, color: "text-red-400" },
    { id: 'skip', name: "Lệnh bài Thông quan", desc: "Mở khóa Gate tiếp theo ngay lập tức kể cả khi không đủ 6 sao.", cost: 50, currency: 'stars', category: "support", icon: Key, color: "text-yellow-400", rare: true },
    { id: 'avatar', name: "Khung Avatar Giả Kim", desc: "Viền phát sáng lấp lánh cho hồ sơ.", cost: 10, currency: 'stars', category: "decoration", icon: Sparkles, color: "text-pink-400" },
  ];

  const shardItems = [
    { id: 'gatekeeper_pass', name: "Thẻ Thông Quan Điểm Mù", desc: "Bỏ qua chướng ngại vật Gatekeeper mà không cần làm bài kiểm tra.", cost: 30, currency: 'shards', icon: Shield, color: "text-blue-400" },
    { id: 'mystery_card', name: "Thẻ Lật Bí Ẩn", desc: "Nhận ngẫu nhiên 1 vật phẩm hỗ trợ hoặc nguyên tố hiếm.", cost: 50, currency: 'shards', icon: HelpCircle, color: "text-purple-400" },
    { id: 'ai_hint', name: "Gợi ý AI Cao cấp", desc: "Mở khóa giải thích chuyên sâu cho 5 câu hỏi.", cost: 40, currency: 'shards', icon: Zap, color: "text-amber-400" },
  ];

  const handleBuy = (item) => {
    const isStars = item.currency === 'stars';
    const currentCurrency = isStars ? stars : shards;
    
    if (currentCurrency >= item.cost) {
      if (isStars) setStars(prev => prev - item.cost);
      else setShards(prev => prev - item.cost);
      
      playSound('success');

      if (['fifty', 'shield', 'heal', 'skip'].includes(item.id)) {
        setPowerUps(prev => ({ ...prev, [item.id]: prev[item.id] + 1 }));
      }

      if (item.id === 'mystery_card') {
        const rewards = ['fifty', 'shield', 'heal'];
        const randomReward = rewards[Math.floor(Math.random() * rewards.length)];
        setPowerUps(prev => ({ ...prev, [randomReward]: prev[randomReward] + 1 }));
        setPurchaseMessage(`BẠN ĐÃ LẬT THẺ THÀNH CÔNG! Nhận được: 1 ${randomReward === 'fifty' ? '50/50' : randomReward === 'shield' ? 'Lá chắn' : 'Huyết thanh'}`);
      } else {
        setPurchaseMessage(`Đã sở hữu ${item.name}! Chúc mừng nhà giả kim.`);
      }
      
      setTimeout(() => setPurchaseMessage(null), 4000);
    } else {
      playSound('fail');
      alert(`Không đủ ${isStars ? 'Sao' : 'Mảnh năng lượng'}! Hãy cày thêm ở Đấu Trường.`);
    }
  };

  return (
    <div className="pt-24 px-6 max-w-6xl mx-auto min-h-screen pb-20 relative overflow-x-hidden font-['Inter',_sans-serif]">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-10">
        <div className="absolute top-20 -right-20 w-96 h-96 bg-yellow-500 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-20 -left-20 w-80 h-80 bg-purple-500 rounded-full blur-[100px]"></div>
      </div>

      {/* Header Section */}
      <div className="flex justify-between items-center mb-16 relative z-10">
        <button onClick={goBack} className="flex items-center gap-2 px-5 py-2 bg-slate-900/80 backdrop-blur-md border border-slate-700 text-slate-300 rounded-xl hover:text-white transition-all font-bold uppercase text-xs tracking-widest shadow-xl">
          <ArrowLeft size={16} /> Về bản đồ
        </button>
        
        <div className="flex gap-4">
            <div className="bg-gradient-to-r from-yellow-900/40 to-amber-900/40 border-2 border-yellow-500/50 px-6 py-2 rounded-2xl text-yellow-400 font-black flex items-center gap-3 shadow-[0_0_20px_rgba(234,179,8,0.2)] backdrop-blur-md">
                <span className="text-xl">{Number(stars).toFixed(0)}</span>
                <Star size={20} fill="currentColor" />
            </div>
            <div className="bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border-2 border-cyan-500/50 px-6 py-2 rounded-2xl text-cyan-400 font-black flex items-center gap-3 shadow-[0_0_20px_rgba(6,182,212,0.2)] backdrop-blur-md">
                <span className="text-xl">{shards}</span>
                <Database size={20} fill="currentColor" />
            </div>
        </div>
      </div>

      <div className="text-center mb-20 relative z-10">
        <motion.h2 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter mb-4">Cửa Hàng Giả Kim</motion.h2>
        <p className="text-slate-400 font-bold tracking-[0.2em] uppercase text-sm md:text-base">Sử dụng tài nguyên từ các trận chiến để nâng cấp bản thân</p>
      </div>

      {/* Notification Toast */}
      <AnimatePresence>
        {purchaseMessage && (
          <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-6 py-4 bg-emerald-950 border-2 border-emerald-500 rounded-2xl flex items-center gap-4 shadow-[0_20px_50px_rgba(16,185,129,0.4)] backdrop-blur-xl">
            <div className="bg-emerald-500/20 p-2 rounded-full text-emerald-400"><CheckCircle2 size={28} /></div>
            <p className="text-emerald-50 text-sm font-bold leading-tight">{purchaseMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-24 relative z-10">
        {/* Star Section */}
        <div>
            <div className="flex items-center gap-6 mb-10">
                <h3 className="text-2xl font-black text-yellow-500 uppercase tracking-[0.3em]">MUA BẰNG SAO</h3>
                <div className="h-px flex-1 bg-gradient-to-r from-yellow-500/50 to-transparent"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {starItems.map((item) => (
                    <motion.div key={item.id} whileHover={{ y: -10 }} className="bg-slate-900 border-2 border-slate-800 rounded-[2.5rem] p-8 hover:border-yellow-500/30 transition-all group flex flex-col h-full">
                        <div className={`w-16 h-16 rounded-2xl bg-slate-950 flex items-center justify-center mb-6 border border-slate-800 group-hover:border-yellow-500/50 transition-colors ${item.color}`}>
                            <item.icon size={32} />
                        </div>
                        <h4 className="text-xl font-black text-white mb-3 uppercase">{item.name}</h4>
                        <p className="text-slate-500 text-sm font-medium mb-8 flex-1">{item.desc}</p>
                        <button onClick={() => handleBuy(item)} className="w-full py-4 bg-slate-950 border-2 border-yellow-500/20 text-yellow-500 font-black rounded-2xl hover:bg-yellow-500 hover:text-slate-900 transition-all flex items-center justify-center gap-3">
                            <span>{item.cost}</span> <Star size={18} fill="currentColor" />
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>

        {/* Shard Section */}
        <div>
            <div className="flex items-center gap-6 mb-10">
                <h3 className="text-2xl font-black text-cyan-400 uppercase tracking-[0.3em]">TRAO ĐỔI MẢNH</h3>
                <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/50 to-transparent"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {shardItems.map((item) => (
                    <motion.div key={item.id} whileHover={{ y: -10 }} className="bg-slate-900 border-2 border-slate-800 rounded-[2.5rem] p-8 hover:border-cyan-500/30 transition-all group flex flex-col h-full">
                        <div className={`w-16 h-16 rounded-2xl bg-slate-950 flex items-center justify-center mb-6 border border-slate-800 group-hover:border-cyan-500/50 transition-colors ${item.color}`}>
                            <item.icon size={32} />
                        </div>
                        <h4 className="text-xl font-black text-white mb-3 uppercase">{item.name}</h4>
                        <p className="text-slate-500 text-sm font-medium mb-8 flex-1">{item.desc}</p>
                        <button onClick={() => handleBuy(item)} className="w-full py-4 bg-slate-950 border-2 border-cyan-500/20 text-cyan-400 font-black rounded-2xl hover:bg-cyan-500 hover:text-slate-900 transition-all flex items-center justify-center gap-3">
                            <span>{item.cost}</span> <Database size={18} fill="currentColor" />
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}
