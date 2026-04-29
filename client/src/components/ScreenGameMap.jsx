import React from 'react';
import { Lock, Star } from 'lucide-react';
import { playSound } from '../utils';

export default function ScreenGameMap({ navigateTo, lesson, progress, powerUps, setPowerUps }) {
  const gates = [
    { id: 1, name: "Gate 1", icon: "🧬" },
    { id: 2, name: "Gate 2", icon: "🔗" },
    { id: 3, name: "Gate 3", icon: "💎" }
  ];

  // LOGIC KIỂM TRA MỞ KHÓA MỚI: 6 SAO TRỞ LÊN
  const checkGateLocked = (gateIndex) => {
    if (gateIndex === 0) return false; // Gate 1 luôn mở
    const prevGateStars = progress[`gate${gateIndex}`] || 0;
    return prevGateStars < 6; // Khóa nếu gate trước đó < 6 sao
  };

  const handleGateClick = (g, i, isLocked) => {
    if (!isLocked) {
      playSound('click');
      navigateTo(5, { lesson, gate: g.id });
      return;
    }

    if (powerUps.skip > 0) {
      if (window.confirm('Gate này đang bị khóa. Bạn có muốn dùng 1 Lệnh Bài Thông Quan để mở khóa ngay lập tức không?')) {
        setPowerUps(p => ({ ...p, skip: p.skip - 1 }));
        playSound('success');
        navigateTo(5, { lesson, gate: g.id });
      }
    } else {
      playSound('fail');
      alert(`Bạn cần ít nhất 6 sao ở Gate ${i} để mở khóa, hoặc mua Lệnh Bài Thông Quan ở Cửa Hàng.`);
    }
  };

  return (
    <div className="pt-24 px-6 max-w-5xl mx-auto text-slate-100">
      <div className="text-center mb-16"><h3 className="text-5xl font-black text-white mb-4 uppercase tracking-tighter">BẢN ĐỒ</h3></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {gates.map((g, i) => {
          const isLocked = checkGateLocked(i);
          return (
            <div key={g.id} onClick={() => handleGateClick(g, i, isLocked)} className={`relative p-10 rounded-[2.5rem] border-2 transition-all group ${isLocked ? 'border-slate-900 bg-slate-950/50 cursor-pointer shadow-none opacity-80' : 'border-slate-800 cursor-pointer bg-slate-900 hover:border-cyan-500 hover:-translate-y-2'}`}>
              {isLocked && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600/20 text-red-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-500/50">
                  {powerUps.skip > 0 ? 'Dùng Lệnh Bài để Mở' : `Cần 6 sao ở Gate ${i}`}
                </div>
              )}
              <div className="text-6xl mb-6 text-center">{isLocked ? <Lock className="mx-auto text-slate-700" size={60} /> : g.icon}</div>
              <h4 className="text-xl font-black text-white mb-3 text-center uppercase">{g.name}</h4>
              {!isLocked ? (
                <div className="flex justify-center items-center gap-1 bg-slate-950 py-2 rounded-xl text-yellow-400 font-black">
                  {progress[`gate${g.id}`] || 0} <Star size={16} fill="currentColor" />
                </div>
              ) : (
                <div className="bg-slate-950 py-2 rounded-xl text-slate-600 font-black text-center flex items-center justify-center gap-1">
                  {progress[`gate${g.id}`] || 0} <Star size={16} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-12 text-center text-slate-500 font-bold italic bg-slate-900/30 p-4 rounded-2xl border border-slate-800 max-w-lg mx-auto">
        ⚡ Mẹo:Hãy trả lời chính xác tất cả các câu chính để đạt ít nhất 6 sao mở Gate tiếp theo!
      </div>
    </div>
  );
}
