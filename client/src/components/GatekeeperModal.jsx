import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, AlertTriangle, X } from 'lucide-react';

const MOCK_QUESTIONS = [
  { q: "Hạt nào mang điện tích âm trong nguyên tử?", options: ["Proton", "Neutron", "Electron", "Photon"], ans: 2 },
  { q: "Đồng vị là những nguyên tử có cùng...", options: ["Số khối", "Số nơtron", "Số proton", "Số electron hóa trị"], ans: 2 },
  { q: "Lớp vỏ thứ 2 (L) có sức chứa tối đa bao nhiêu electron?", options: ["2", "8", "18", "32"], ans: 1 },
  { q: "Theo quy tắc Hund, các electron phân bố vào các orbital sao cho...", options: ["Số electron độc thân là tối đa", "Tổng spin là bằng 0", "Năng lượng là cao nhất", "Ghép đôi ngay từ đầu"], ans: 0 }
];

export default function GatekeeperModal({ isOpen, blindSpots, onPass, onFail, onClose }) {
  const [shake, setShake] = useState(false);
  const [currentQ, setCurrentQ] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setCurrentQ(MOCK_QUESTIONS[Math.floor(Math.random() * MOCK_QUESTIONS.length)]);
    }
  }, [isOpen]);

  const handleAnswer = (index) => {
    if (index === currentQ.ans) {
      onPass();
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      onFail();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && currentQ && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={onClose}
          ></motion.div>
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 50 }} 
            animate={shake ? { x: [-10, 10, -10, 10, 0], scale: 1, opacity: 1, y: 0 } : { scale: 1, opacity: 1, y: 0 }} 
            exit={{ scale: 0.9, opacity: 0, y: 50 }}
            transition={shake ? { duration: 0.4 } : { type: 'spring', bounce: 0.5 }}
            className="bg-slate-900 border-2 border-red-500/50 rounded-[2rem] p-8 max-w-xl w-full relative z-10 shadow-[0_0_50px_rgba(239,68,68,0.3)] overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-orange-500"></div>
            
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors">
              <X size={24} />
            </button>

            <div className="text-center mb-8">
              <ShieldAlert size={64} className="mx-auto text-red-500 mb-4 animate-pulse" />
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Lỗ Hổng Kiến Thức!</h2>
              <p className="text-red-400 font-bold mb-4 bg-red-950/50 py-2 px-4 rounded-xl inline-flex items-center gap-2">
                <AlertTriangle size={18} /> Điểm mù: {blindSpots.join(', ')}
              </p>
              <p className="text-slate-300 text-sm">Bạn phải vượt qua thử thách này để chứng minh năng lực trước khi đi tiếp. Sai sẽ bị trừ 10 Mảnh Năng Lượng.</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-6 text-center">{currentQ.q}</h3>
              <div className="grid grid-cols-1 gap-3">
                {currentQ.options.map((opt, i) => (
                  <button 
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className="bg-slate-900 border-2 border-slate-700 hover:border-red-500 hover:bg-red-950/30 p-4 rounded-xl text-left font-bold text-slate-300 hover:text-white transition-all active:scale-[0.98] flex items-center gap-3"
                  >
                    <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-sm border border-slate-600">{['A', 'B', 'C', 'D'][i]}</span>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
