import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Trophy, User, Ghost, Users, ArrowLeft, Zap } from 'lucide-react';
import { io } from 'socket.io-client';

export default function ScreenArena({ goBack, playSound, addStars, playerName }) {
  const [mode, setMode] = useState(null); // 'ghost' | 'pvp'
  const [progressMe, setProgressMe] = useState(0);
  const [progressOpponent, setProgressOpponent] = useState(0); // For Ghost or PvP
  const [started, setStarted] = useState(false);
  const [ghostRecord, setGhostRecord] = useState({ speed: 30 });
  const [currentQ, setCurrentQ] = useState(0);
  const [rewarded, setRewarded] = useState(false);
  
  // PvP States
  const [roomInput, setRoomInput] = useState('');
  const [pvpState, setPvpState] = useState(null);
  const socket = useRef(null);

  const arenaQs = [
    { q: "Hạt mang điện âm?", a: ["Proton", "Electron", "Neutron", "Positron"], ans: 1 },
    { q: "Công thức nước?", a: ["CO2", "NaCl", "H2O", "HCl"], ans: 2 },
    { q: "Kí hiệu Oxi?", a: ["O", "H", "N", "C"], ans: 0 },
    { q: "Muối ăn là gì?", a: ["H2SO4", "NaCl", "NaOH", "KOH"], ans: 1 },
    { q: "Khí duy trì sự cháy?", a: ["H2", "N2", "CO2", "O2"], ans: 3 },
  ];

  useEffect(() => {
    if (mode === 'pvp') {
      socket.current = io(`http://${window.location.hostname}:5000`);
      socket.current.on('arena-update', (state) => {
        setPvpState(state);
        // Sync opponent progress
        const opponents = Object.values(state.players).filter(p => p.id !== socket.current.id);
        if (opponents.length > 0) {
          const maxOpponentProgress = Math.max(...opponents.map(p => p.progress));
          setProgressOpponent(maxOpponentProgress);
        }
      });
      return () => {
        if (socket.current) socket.current.disconnect();
      };
    }
  }, [mode]);

  useEffect(() => {
    const record = JSON.parse(localStorage.getItem('ghost_record'));
    if (record && record.speed) setGhostRecord(record);
  }, []);

  useEffect(() => {
    if (progressMe >= 100 && !rewarded) {
      if (addStars) addStars(10);
      setRewarded(true);
      if (playSound) playSound('victory');
      if (mode === 'ghost') {
        localStorage.setItem('ghost_record', JSON.stringify({ speed: 20 })); // Better record
      }
    }
  }, [progressMe, rewarded, addStars, playSound, mode]);

  // Ghost Movement
  useEffect(() => {
    let int;
    if (mode === 'ghost' && started && progressMe < 100 && progressOpponent < 100) {
      const speedFactor = ghostRecord.speed > 0 ? (100 / ghostRecord.speed) : 2;
      int = setInterval(() => {
        setProgressOpponent(p => Math.min(100, p + (speedFactor * 0.1)));
      }, 100);
    }
    return () => clearInterval(int);
  }, [started, progressMe, progressOpponent, ghostRecord.speed, mode]);

  const handleJoinPvP = () => {
    if (!roomInput) return;
    socket.current.emit('arena-join', { room: roomInput, playerName }, (res) => {
      if (res.success) {
        setStarted(true);
      }
    });
  };

  const handleCorrect = (idx) => {
    if (idx === arenaQs[currentQ].ans) {
      if(playSound) playSound('success');
      const newProgress = Math.min(100, progressMe + 20);
      setProgressMe(newProgress);
      setCurrentQ(q => (q + 1) % arenaQs.length);
      
      if (mode === 'pvp' && socket.current) {
        socket.current.emit('arena-progress', { room: roomInput, progress: newProgress });
      }
    } else {
      if(playSound) playSound('fail');
      setProgressMe(p => Math.max(0, p - 10));
    }
  };

  if (!mode) {
    return (
      <div className="pt-24 px-6 max-w-4xl mx-auto h-screen flex flex-col items-center">
        <button onClick={goBack} className="self-start text-slate-500 mb-12 font-bold uppercase hover:text-white flex items-center gap-2">
            <ArrowLeft size={18} /> Quay lại
        </button>
        <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 tracking-tighter uppercase flex items-center justify-center gap-4">
                <Swords size={48} className="text-red-500" /> ĐẤU TRƯỜNG SMARCHEM
            </h2>
            <p className="text-slate-400 font-bold uppercase tracking-[0.3em]">Chọn chế độ thử thách của bạn</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
            <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                onClick={() => setMode('ghost')}
                className="bg-slate-900 border-2 border-slate-800 p-10 rounded-[2.5rem] flex flex-col items-center gap-6 hover:border-cyan-500/50 transition-all group"
            >
                <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-cyan-400 transition-colors">
                    <Ghost size={40} />
                </div>
                <div className="text-center">
                    <h3 className="text-2xl font-black text-white mb-2 uppercase">VƯỢT THỜI GIAN</h3>
                    <p className="text-slate-500 text-sm font-medium">Đấu với Bóng ma kỷ lục của chính bạn</p>
                </div>
            </motion.button>

            <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                onClick={() => setMode('pvp')}
                className="bg-slate-900 border-2 border-slate-800 p-10 rounded-[2.5rem] flex flex-col items-center gap-6 hover:border-red-500/50 transition-all group"
            >
                <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-red-500 transition-colors">
                    <Users size={40} />
                </div>
                <div className="text-center">
                    <h3 className="text-2xl font-black text-white mb-2 uppercase">ĐỐI KHÁNG TRỰC TIẾP</h3>
                    <p className="text-slate-500 text-sm font-medium">So tài thời gian thực với người chơi khác</p>
                </div>
            </motion.button>
        </div>
      </div>
    );
  }

  if (mode === 'pvp' && !started) {
    return (
        <div className="pt-24 px-6 max-w-lg mx-auto h-screen">
          <button onClick={() => setMode(null)} className="text-slate-500 mb-8 font-bold uppercase hover:text-white flex items-center gap-2">
              <ArrowLeft size={18} /> Đổi chế độ
          </button>
          <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl text-center shadow-2xl relative overflow-hidden">
            <Users size={64} className="mx-auto text-red-500 mb-6" />
            <h2 className="text-3xl font-black text-white mb-2 uppercase">VÀO PHÒNG ĐẤU</h2>
            <p className="text-slate-400 mb-8 text-sm uppercase tracking-widest font-bold">Nhập mã để tìm đối thủ</p>
            <input type="text" value={roomInput} onChange={(e) => setRoomInput(e.target.value)} placeholder="MÃ PHÒNG (VD: ARENA-1)" className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl px-6 py-5 outline-none text-red-500 text-center font-black mb-6 uppercase" />
            <button onClick={handleJoinPvP} className="w-full py-5 bg-red-600 text-white font-black rounded-2xl hover:bg-red-500 transition-all uppercase tracking-widest shadow-xl shadow-red-600/20">Kết nối ngay</button>
          </div>
        </div>
      );
  }

  return (
    <div className="pt-24 px-6 max-w-4xl mx-auto h-screen pb-10 flex flex-col">
      <div className="flex justify-between items-center mb-12">
        <button onClick={goBack} className="text-slate-500 font-bold uppercase hover:text-white">Thoát</button>
        <div className="text-center">
            <h2 className="text-3xl font-black text-white mb-1 uppercase tracking-tighter">
                {mode === 'ghost' ? 'Đấu trường thời gian' : 'Đấu trường PvP'}
            </h2>
            <div className="flex items-center justify-center gap-2 text-xs font-black text-red-500 uppercase tracking-widest">
                <Zap size={14} /> Chế độ: {mode === 'ghost' ? 'Bóng ma' : 'Đối kháng'}
            </div>
        </div>
        <div className="w-20"></div>
      </div>

      <div className="space-y-6 mb-12 bg-slate-900/50 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl backdrop-blur-md">
        <div>
          <div className="flex justify-between text-cyan-400 font-black mb-2 uppercase text-[10px] tracking-widest">
            <span>BẠN ({playerName || 'USER'})</span> <span>{Math.floor(progressMe)}%</span>
          </div>
          <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <motion.div animate={{ width: `${progressMe}%` }} className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.3)]"></motion.div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-slate-500 font-black mb-2 uppercase text-[10px] tracking-widest">
            <span>{mode === 'ghost' ? 'BÓNG MA' : 'ĐỐI THỦ'}</span> <span>{Math.floor(progressOpponent)}%</span>
          </div>
          <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800 opacity-50">
            <motion.div animate={{ width: `${progressOpponent}%` }} className={`h-full ${mode === 'ghost' ? 'bg-slate-500' : 'bg-red-500'} rounded-full shadow-[0_0_10px_rgba(239,68,68,0.3)]`}></motion.div>
          </div>
        </div>
      </div>

      {!started ? (
        <button onClick={() => setStarted(true)} className="w-full py-6 bg-red-600 text-white font-black text-2xl rounded-3xl hover:bg-red-500 transition-all shadow-xl shadow-red-600/20 uppercase tracking-widest active:scale-95">Bắt đầu ngay</button>
      ) : (
        progressMe < 100 && progressOpponent < 100 ? (
          <div className="flex-1 bg-slate-900 border-2 border-slate-800 rounded-[2.5rem] p-10 flex flex-col justify-center shadow-2xl">
            <h4 className="text-slate-500 font-black text-[10px] uppercase tracking-widest mb-6 text-center">Câu hỏi {currentQ + 1} / {arenaQs.length}</h4>
            <h3 className="text-3xl font-black mb-10 text-center text-white leading-tight">{arenaQs[currentQ].q}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {arenaQs[currentQ].a.map((ans, i) => (
                <button key={i} onClick={() => handleCorrect(i)} className="p-6 bg-slate-950 rounded-2xl font-black text-lg hover:bg-cyan-600 hover:text-slate-950 transition-all border-2 border-slate-800 hover:border-cyan-400 active:scale-95 text-slate-300">{ans}</button>
              ))}
            </div>
          </div>
        ) : (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center bg-slate-900 p-12 rounded-[3rem] border-2 border-slate-800 shadow-2xl">
            <div className={`w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 ${progressMe >= 100 ? 'bg-yellow-500 shadow-yellow-500/30' : 'bg-slate-800'} shadow-2xl`}>
                <Trophy size={48} className={progressMe >= 100 ? 'text-white' : 'text-slate-500'} />
            </div>
            <h3 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">
                {progressMe >= 100 ? 'CHIẾN THẮNG!' : 'BẠN ĐÃ THUA!'}
            </h3>
            <p className="text-slate-400 mb-10 font-medium">
                {progressMe >= 100 
                  ? 'Kỷ lục mới đã được thiết lập! Nhận ngay 10 Sao Đấu Trường.' 
                  : 'Đối thủ đã nhanh hơn một chút. Hãy rèn luyện thêm!'}
            </p>
            <button onClick={goBack} className="px-12 py-5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-black rounded-2xl hover:from-cyan-500 hover:to-blue-500 uppercase tracking-widest shadow-xl shadow-cyan-600/20 transition-all active:scale-95">Trở về Dashboard</button>
          </motion.div>
        )
      )}
    </div>
  );
}
