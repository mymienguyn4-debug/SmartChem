import React from 'react';
import { BookOpen, Shield, Zap as EnergyIcon, FlaskConical, Swords, ScrollText, PenTool, Target, Users, Sparkles, Trophy, Leaf, BrainCircuit, User } from 'lucide-react';
import { auth } from '../firebase';

export default function ScreenDashboard({ navigateTo, onSelectLesson, data, discovered, shards }) {
  
  const menuItems = [
    { 
        id: 'profile', 
        title: 'HỒ SƠ CỦA TÔI', 
        sub: 'RADAR NĂNG LỰC', 
        icon: <User size={24} />, 
        color: 'from-blue-950 to-indigo-950', 
        border: 'border-blue-500/30', 
        action: () => navigateTo('profile') 
    },
    { 
        id: 'sandbox', 
        title: 'CHẾ TẠO', 
        sub: `${discovered.length}/25 CÔNG THỨC`, 
        icon: <FlaskConical size={24} />, 
        color: 'from-cyan-950 to-blue-950', 
        border: 'border-cyan-500/30',
        action: () => navigateTo('sandbox')
    },
    { 
        id: 'arena', 
        title: 'ĐẤU TRƯỜNG', 
        sub: 'TỐC ĐỘ', 
        icon: <Swords size={24} />, 
        color: 'from-red-950 to-pink-950', 
        border: 'border-pink-500/30',
        action: () => navigateTo('arena')
    },
    { 
        id: 'diary', 
        title: 'NHẬT KÝ', 
        sub: 'CỐT TRUYỆN', 
        icon: <ScrollText size={24} />, 
        color: 'from-emerald-950 to-teal-950', 
        border: 'border-emerald-500/30',
        action: () => navigateTo('diary')
    },
    { 
        id: 'writing', 
        title: 'VIẾT LÁCH', 
        sub: 'SÁNG TẠO', 
        icon: <PenTool size={24} />, 
        color: 'from-purple-950 to-fuchsia-950', 
        border: 'border-purple-500/30',
        action: () => navigateTo('writing')
    },
    { 
        id: 'mastery', 
        title: 'MASTERY', 
        sub: 'THÔNG THẠO', 
        icon: <Target size={24} />, 
        color: 'from-amber-950 to-orange-950', 
        border: 'border-amber-500/30',
        action: () => navigateTo('mastery')
    },
    { 
        id: 'coop', 
        title: 'TỔ ĐỘI CO-OP', 
        sub: 'CO-OP LAB', 
        icon: <Users size={24} />, 
        color: 'from-indigo-950 to-blue-950', 
        border: 'border-indigo-500/30', 
        action: () => navigateTo('coop') 
    },
    { 
        id: 'skillshop', 
        title: 'CHỢ KỸ NĂNG', 
        sub: 'KỸ NĂNG', 
        icon: <Sparkles size={24} />, 
        color: 'from-fuchsia-950 to-pink-950', 
        border: 'border-fuchsia-500/30', 
        action: () => navigateTo('skillshop') 
    },
    { 
        id: 'leaderboard', 
        title: 'BẢNG VÀNG', 
        sub: 'VINH DANH', 
        icon: <Trophy size={24} />, 
        color: 'from-yellow-950 to-amber-950', 
        border: 'border-yellow-500/30',
        action: () => navigateTo('leaderboard')
    },
    { 
        id: 'sdg', 
        title: 'HỒ SƠ XANH SDG', 
        sub: 'BỀN VỮNG', 
        icon: <Leaf size={24} />, 
        color: 'from-emerald-950 to-green-950', 
        border: 'border-emerald-500/30', 
        action: () => navigateTo('sdg') 
    },
  ];

  return (
    <div className="pt-24 px-6 max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="h-12 w-2 bg-cyan-500 rounded-full"></div>
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Nhiệm vụ</h2>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-4 py-2 rounded-xl text-blue-400 font-black">
          <EnergyIcon size={20} /> {shards} MẢNH
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
        {menuItems.map((item, idx) => (
            <div 
                key={item.id} 
                onClick={item.action} 
                className={`bg-gradient-to-br ${item.color} border ${item.border} p-5 rounded-[2rem] cursor-pointer hover:border-white/50 hover:-translate-y-1 transition-all shadow-lg text-center flex flex-col items-center justify-center relative overflow-hidden group 
                    ${idx === 0 ? 'col-span-2 md:col-span-3 py-8' : ''}
                `}
            >
                <div className="w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform relative z-10">
                    {item.icon}
                </div>
                <h3 className={`${idx === 0 ? 'text-2xl' : 'text-lg'} font-black text-white mb-1 relative z-10 uppercase`}>{item.title}</h3>
                <p className="text-white/60 text-[10px] font-bold relative z-10 tracking-widest">{item.sub}</p>
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {data.map(lesson => (
          <div key={lesson.id} onClick={() => onSelectLesson(lesson)} className="group bg-slate-900 border-2 border-slate-800 hover:border-cyan-500/50 p-10 rounded-[2.5rem] cursor-pointer transition-all hover:-translate-y-2">
            <div className="w-20 h-20 bg-slate-950 border border-slate-800 text-cyan-400 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"><BookOpen size={32} /></div>
            <h3 className="text-2xl font-black text-white mb-3 leading-tight">{lesson.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}
