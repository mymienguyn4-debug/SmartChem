import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Zap, Skull, Users, Heart, Crown, Sword, Activity } from 'lucide-react';
import { io } from 'socket.io-client';

export default function ScreenCoopLab({ goBack, playerName }) {
  const socket = useRef(null);
  if (!socket.current) {
    socket.current = io(`http://${window.location.hostname}:5000`);
  }

  const [roomState, setRoomState] = useState(null);
  const [isAttacking, setIsAttacking] = useState(false);
  const [roomInput, setRoomInput] = useState('');
  const [joined, setJoined] = useState(false);
  const [currentRoom, setCurrentRoom] = useState('');

  const mockQuestions = [
    { q: "Chất nào dùng để xử lý khí thải SO2?", options: ["Ca(OH)2", "NaCl", "H2SO4", "KNO3"], ans: 0 },
    { q: "Hiện tượng mưa axit chủ yếu do khí nào?", options: ["N2", "O2", "SO2 & NOx", "CH4"], ans: 2 },
    { q: "Nguyên tố nào là 'vua' của các loại axit?", options: ["H", "O", "S", "N"], ans: 2 },
    { q: "Axit nào có trong dạ dày con người?", options: ["H2SO4", "HNO3", "HCl", "CH3COOH"], ans: 2 }
  ];
  const [qIdx, setQIdx] = useState(0);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log("Co-op Lab Mounted. Socket ID:", socket.current.id);
    socket.current.on('connect', () => console.log("Socket Connected!", socket.current.id));
    socket.current.on('connect_error', (err) => console.error("Socket Connect Error:", err));
    
    socket.current.on('room-update', (state) => {
      console.log("Received room-update:", state);
      setRoomState(state);
    });

    return () => {
      socket.current.off('room-update');
      socket.current.off('connect');
      socket.current.off('connect_error');
    };
  }, []);

  const handleJoin = () => {
    if (!roomInput) {
        alert("Vui lòng nhập Mã phòng (VD: COOP-01)");
        return;
    }
    if (loading) return;
    
    setLoading(true);
    console.log(`Attempting to join room: ${roomInput} as ${playerName}`);
    setCurrentRoom(roomInput);
    
    socket.current.emit('join-room', { room: roomInput, playerName }, (response) => {
      setLoading(false);
      if (response && response.success) {
        console.log("Join successful!", response.state);
        setRoomState(response.state);
        setJoined(true);
      } else {
        alert("Lỗi tham gia phòng: " + (response?.error || "Không xác định"));
      }
    });
  };

  const handleAttack = (idx) => {
    if (idx === mockQuestions[qIdx].ans) {
      setIsAttacking(true);
      socket.current.emit('boss-damage', { room: currentRoom, damage: 50 });
      setTimeout(() => setIsAttacking(false), 500);
      setQIdx(prev => (prev + 1) % mockQuestions.length);
    } else {
      socket.current.emit('player-damage', { room: currentRoom, damage: 20 });
      // Shake effect or feedback
    }
  };

  const myPlayer = roomState?.players[socket.current.id];

  if (!joined) {
    return (
      <div className="pt-24 px-6 max-w-lg mx-auto h-screen">
        <button onClick={goBack} className="text-slate-500 mb-8 font-bold uppercase hover:text-white flex items-center gap-2">
            <Sword size={18} /> Trở về
        </button>
        <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          <Users size={64} className="mx-auto text-emerald-400 mb-6 group-hover:scale-110 transition-transform" />
          <h2 className="text-3xl font-black text-white mb-2">PHÒNG TÁC CHIẾI</h2>
          <p className="text-slate-400 mb-8 text-sm uppercase tracking-widest font-bold">Kết nối đồng đội - Tiêu diệt Boss</p>
          
          <div className="space-y-4 relative z-10">
              <input 
                type="text" 
                value={roomInput} 
                onChange={(e) => setRoomInput(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="NHẬP MÃ PHÒNG (VD: COOP-01)" 
                className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl px-6 py-5 outline-none text-emerald-400 text-center font-black placeholder:text-slate-700 transition-all focus:border-emerald-500 cursor-text" 
              />
              <button 
                onClick={handleJoin} 
                disabled={loading}
                className={`w-full py-5 ${loading ? 'bg-slate-700' : 'bg-gradient-to-r from-emerald-600 to-teal-600'} text-white font-black rounded-2xl hover:from-emerald-500 hover:to-teal-500 transition-all uppercase tracking-[0.2em] shadow-xl active:scale-95 shadow-emerald-500/20`}
              >
                {loading ? 'Đang kết nối...' : 'Tiến vào trận chiến'}
              </button>
          </div>
        </div>
      </div>
    );
  }

  if (!roomState) {
    return (
      <div className="pt-24 px-6 max-w-lg mx-auto h-screen text-center flex flex-col items-center justify-center">
        <div className="relative mb-8">
            <Activity size={80} className="text-indigo-500 animate-pulse" />
            <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full"></div>
        </div>
        <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">ĐANG ĐỒNG BỘ...</h2>
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Thiết lập kết nối an toàn tới {currentRoom.toUpperCase()}</p>
      </div>
    );
  }

  const bossHp = roomState.bossHp;

  return (
    <div className="pt-20 px-6 max-w-6xl mx-auto min-h-screen overflow-y-auto flex flex-col pb-20">
      <div className="flex justify-between items-center mb-8">
        <button onClick={goBack} className="px-6 py-2 bg-slate-900 border border-slate-700 text-slate-400 rounded-xl font-black uppercase text-xs hover:text-white hover:border-slate-500 transition-all">Rút lui</button>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-purple-900/30 text-purple-400 px-4 py-2 rounded-xl font-black border border-purple-500/30 text-xs">
                <Crown size={14} /> PHÒNG: {currentRoom.toUpperCase()}
            </div>
            <div className="flex items-center gap-2 bg-emerald-900/30 text-emerald-400 px-4 py-2 rounded-xl font-black border border-emerald-500/30 text-xs">
                <Users size={14} /> {Object.keys(roomState?.players || {}).length} CHIẾN BINH
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-1 overflow-hidden pb-10">
        
        {/* Cột Trái: Danh sách đội hình */}
        <div className="lg:col-span-1 space-y-4 overflow-y-auto pr-2 scrollbar-hide">
            <h4 className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Activity size={14} /> Tình trạng đội hình
            </h4>
            {roomState && Object.values(roomState.players).map(p => (
                <div key={p.id} className={`p-4 rounded-2xl border transition-all ${p.id === socket.current.id ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-black text-sm text-white truncate max-w-[100px]">{p.name} {p.id === socket.current.id && "(BẠN)"}</span>
                        <span className={`text-[10px] font-black ${p.hp > 50 ? 'text-emerald-400' : p.hp > 20 ? 'text-yellow-400' : 'text-red-500'}`}>{p.hp}% HP</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${p.hp}%` }} className={`h-full ${p.hp > 50 ? 'bg-emerald-500' : p.hp > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}></motion.div>
                    </div>
                </div>
            ))}
        </div>

        {/* Cột Giữa: Trận chiến */}
        <div className="lg:col-span-3 flex flex-col gap-6">
            <motion.div 
                animate={{ 
                    x: isAttacking ? [-10, 10, -10, 10, 0] : 0,
                    scale: bossHp === 0 ? 0.9 : 1,
                    opacity: bossHp === 0 ? 0.5 : 1
                }} 
                className="bg-slate-900 border-2 border-slate-800 p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl flex flex-col items-center justify-center py-12"
            >
                <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none"></div>
                
                {bossHp > 0 ? (
                    <>
                        <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
                            <Skull size={120} className="text-purple-500 drop-shadow-[0_0_30px_rgba(168,85,247,0.4)] mb-8" />
                        </motion.div>
                        <h3 className="text-3xl font-black text-center text-white mb-6 uppercase tracking-tighter">THỰC THỂ KHÍ ĐỘC SO2</h3>
                        
                        <div className="w-full max-w-2xl bg-slate-950 rounded-2xl border-2 border-slate-800 p-1.5 relative overflow-hidden">
                            <motion.div animate={{ width: `${(bossHp / 1000) * 100}%` }} className="h-10 bg-gradient-to-r from-red-600 via-purple-600 to-indigo-600 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.3)]"></motion.div>
                            <span className="absolute inset-0 flex items-center justify-center font-black text-white tracking-widest text-lg drop-shadow-md">{bossHp} / 1000 HP</span>
                        </div>
                    </>
                ) : (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
                        <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(16,185,129,0.5)]">
                            <Crown size={48} className="text-white" />
                        </div>
                        <h2 className="text-5xl font-black text-emerald-400 mb-4 tracking-tighter">THANH TẨY THÀNH CÔNG</h2>
                        <p className="text-emerald-200/50 font-bold uppercase tracking-widest">Tổ đội đã cứu lấy bầu khí quyển!</p>
                    </motion.div>
                )}
            </motion.div>

            {/* Phần câu hỏi */}
            {bossHp > 0 && myPlayer && myPlayer.hp > 0 && (
                <div className="bg-slate-900/80 border-2 border-slate-800 p-8 rounded-[2rem] backdrop-blur-xl shadow-2xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                            <Sword size={20} />
                        </div>
                        <h4 className="text-xl font-black text-white">{mockQuestions[qIdx].q}</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {mockQuestions[qIdx].options.map((opt, i) => (
                            <button 
                                key={i} 
                                onClick={() => handleAttack(i)} 
                                className="group p-5 bg-slate-950 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-left transition-all active:scale-95 flex items-center justify-between"
                            >
                                <span className="font-bold text-slate-300 group-hover:text-white transition-colors">{opt}</span>
                                <Zap className="text-slate-700 group-hover:text-indigo-400 transition-colors" size={20}/>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {myPlayer && myPlayer.hp <= 0 && (
                <div className="bg-red-950/40 border-2 border-red-500/50 p-8 rounded-[2rem] text-center">
                    <Skull size={48} className="mx-auto text-red-500 mb-4" />
                    <h3 className="text-2xl font-black text-white mb-2">BẠN ĐÃ HY SINH</h3>
                    <p className="text-red-300/70 font-medium">Đang chờ đồng đội tiếp tục chiến đấu...</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}