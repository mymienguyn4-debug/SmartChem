import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Flame, Crown, Star, Loader2 } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

export default function ScreenLeaderboard() {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const q = query(collection(db, 'users'), orderBy('shards', 'desc'), limit(10));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc, index) => ({
          id: doc.id,
          name: doc.data().email ? doc.data().email.split('@')[0] : 'Người chơi',
          email: doc.data().email,
          score: doc.data().shards || 0,
          rank: index + 1,
          icon: index === 0 ? "👑" : index === 1 ? "🥈" : index === 2 ? "🥉" : "🎖️"
        }));
        setLeaderboardData(data);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center pt-24 px-6 relative overflow-hidden pb-20">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-yellow-500/10 rounded-full blur-[150px] pointer-events-none"></div>
      
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-16 relative z-10"
      >
        <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600 mb-6 uppercase tracking-tighter flex items-center justify-center gap-4 drop-shadow-[0_0_20px_rgba(234,179,8,0.5)]">
          <Trophy size={60} className="text-yellow-400" />
          Bảng Vàng
          <Trophy size={60} className="text-yellow-400" />
        </h1>
        <p className="text-yellow-500/80 font-black uppercase tracking-widest text-sm md:text-lg">Vinh danh các nhà thông thái xuất sắc nhất</p>
      </motion.div>

      <div className="w-full max-w-4xl flex flex-col gap-6 z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={60} className="text-yellow-500 animate-spin mb-4" />
            <p className="text-yellow-400 font-bold uppercase tracking-widest animate-pulse">Đang tải bảng vàng...</p>
          </div>
        ) : leaderboardData.map((group, index) => {
          const isTop1 = group.rank === 1;
          const isCurrentUser = auth.currentUser && group.email === auth.currentUser.email;

          return (
            <motion.div
              key={group.id}
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.15 }}
              className={`relative flex items-center justify-between p-6 md:p-8 rounded-[2rem] border-2 transition-all overflow-hidden
                ${isTop1 
                  ? 'bg-gradient-to-r from-yellow-900/60 to-amber-900/60 border-yellow-400 shadow-[0_0_40px_rgba(234,179,8,0.4)] scale-105 my-4 backdrop-blur-md' 
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-600 backdrop-blur-sm'
                }
                ${isCurrentUser && !isTop1 ? 'border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.4)]' : ''}
              `}
            >
              {isTop1 && (
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay animate-[spin_120s_linear_infinite]"></div>
              )}
              {isTop1 && (
                <div className="absolute left-0 top-0 w-2 h-full bg-yellow-400 shadow-[0_0_20px_yellow]"></div>
              )}
              {isCurrentUser && !isTop1 && (
                <div className="absolute left-0 top-0 w-1 h-full bg-yellow-500 shadow-[0_0_10px_yellow]"></div>
              )}
              
              <div className="flex items-center gap-6 relative z-10">
                <div className="flex flex-col items-center justify-center min-w-[3rem]">
                   <span className={`text-2xl font-black ${isTop1 || isCurrentUser ? 'text-yellow-400' : 'text-slate-500'}`}>#{group.rank}</span>
                </div>
                <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-4xl border-4
                  ${isTop1 ? 'bg-gradient-to-br from-yellow-300 to-yellow-600 border-yellow-200 shadow-[0_0_30px_yellow] text-slate-900' : (isCurrentUser ? 'bg-slate-800 border-yellow-500 text-yellow-400' : 'bg-slate-800 border-slate-700 text-slate-300')}
                `}>
                  {group.icon}
                </div>
                <div>
                  <h3 className={`text-3xl font-black uppercase tracking-wider ${isTop1 ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]' : (isCurrentUser ? 'text-yellow-400' : 'text-white')}`}>
                    {group.name} {isCurrentUser && <span className="text-yellow-500 text-lg md:text-xl ml-2 normal-case font-bold opacity-80">(Bạn)</span>}
                  </h3>
                  {isTop1 && (
                    <div className="text-xs md:text-sm font-black text-yellow-300 uppercase tracking-widest mt-2 flex items-center gap-2 bg-yellow-950/50 px-3 py-1 rounded-full border border-yellow-500/50 w-max">
                      <Flame size={16} className="animate-pulse" /> ĐỘI HÌNH VÔ ĐỊCH
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 relative z-10">
                <div className="flex items-center gap-2">
                  <span className={`text-4xl md:text-5xl font-black ${isTop1 || isCurrentUser ? 'text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]' : 'text-cyan-400'}`}>
                    {group.score}
                  </span>
                </div>
                <span className={`font-bold uppercase tracking-widest ${isTop1 || isCurrentUser ? 'text-yellow-500/80' : 'text-slate-500'}`}>
                  Mảnh Năng Lượng
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
