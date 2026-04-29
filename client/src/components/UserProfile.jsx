import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Award, Zap, Target, ChevronLeft, LogOut, Settings, Bell, FileText, CheckCircle2, ShieldAlert, Clock, Edit2, Check, X as CloseIcon } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ChemRadarChart, playSound } from '../utils';

export default function UserProfile({ goBack }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [settings, setSettings] = useState({ 
    morningReminder: true, 
    morningTime: "07:00",
    eveningReport: true, 
    eveningTime: "20:00"
  });
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (auth.currentUser) {
        try {
          const docRef = doc(db, 'users', auth.currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUserData(data);
            setNewName(data.displayName || '');
            if (data.settings) setSettings({ ...settings, ...data.settings });
          }
        } catch (error) {
          console.error("Lỗi lấy dữ liệu Profile:", error);
        }
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleUpdateName = async () => {
    if (!newName.trim()) return;
    if (auth.currentUser) {
      try {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        await setDoc(docRef, { displayName: newName }, { merge: true });
        setUserData({ ...userData, displayName: newName });
        setIsEditingName(false);
        setSaveStatus({ type: 'success', text: 'Đã đổi tên!' });
        setTimeout(() => setSaveStatus(null), 2000);
        playSound('success');
      } catch (err) {
        setSaveStatus({ type: 'error', text: 'Lỗi đổi tên!' });
      }
    }
  };

  const handleUpdateSettings = async (updates) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    if (auth.currentUser) {
      try {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        await setDoc(docRef, { settings: newSettings }, { merge: true });
        setSaveStatus({ type: 'success', text: 'Đã cập nhật hệ thống!' });
        setTimeout(() => setSaveStatus(null), 2000);
      } catch (err) {
        setSaveStatus({ type: 'error', text: 'Lỗi đồng bộ!' });
      }
    }
  };

  const handleLogout = () => {
    auth.signOut().then(() => {
      window.location.reload();
    });
  };

  const calculateRadarData = () => {
    if (!userData || !userData.progress) return [
      { subject: 'Lý thuyết', value: 60 },
      { subject: 'Tính toán', value: 60 },
      { subject: 'Nhận diện', value: 60 },
      { subject: 'Phản xạ', value: 60 },
      { subject: 'Chính xác', value: 60 },
    ];
    
    const p = userData.progress;
    const lessons = Object.values(p);
    const count = lessons.length || 1;

    const avgTheory = lessons.reduce((acc, curr) => acc + (curr.gate1 || 0), 0) / count;
    const avgIdent = lessons.reduce((acc, curr) => acc + (curr.gate2 || 0), 0) / count;
    const avgCalc = lessons.reduce((acc, curr) => acc + (curr.gate3 || 0), 0) / count;
    
    return [
      { subject: 'Lý thuyết', value: Math.min(100, Math.round(avgTheory * 10)) },
      { subject: 'Tính toán', value: Math.min(100, Math.round(avgCalc * 10)) },
      { subject: 'Nhận diện', value: Math.min(100, Math.round(avgIdent * 10)) },
      { subject: 'Phản xạ', value: 75 }, // Placeholder cho tốc độ phản xạ tổng thể
      { subject: 'Chính xác', value: Math.min(100, Math.round(((avgTheory + avgIdent + avgCalc) / 3) * 10)) },
    ];
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-950 gap-6">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-20 h-20 border-4 border-cyan-500 border-t-transparent rounded-full shadow-[0_0_20px_rgba(6,182,212,0.3)]"></motion.div>
        <div className="text-cyan-400 font-black uppercase text-xl tracking-widest animate-pulse">Đang nạp dữ liệu nguyên tử...</div>
    </div>
  );

  const radarData = calculateRadarData();

  return (
    <div className="pt-24 px-6 max-w-6xl mx-auto min-h-screen pb-20 font-['Inter',_sans-serif]">
      {/* Top Profile Card */}
      <div className="bg-slate-900 border-2 border-slate-800 rounded-[3rem] p-10 md:p-14 mb-10 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 blur-[120px] -mr-40 -mt-40 group-hover:bg-cyan-500/20 transition-all duration-700"></div>
        <div className="absolute top-8 left-8">
            <button onClick={goBack} className="flex items-center gap-2 px-5 py-2 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500 hover:text-white font-black uppercase text-[10px] transition-all shadow-xl">
                <ChevronLeft size={16} /> Quay lại
            </button>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-12 mt-8 md:mt-0 relative z-10">
          <div className="relative">
            <div className="w-40 h-40 md:w-52 md:h-52 bg-gradient-to-br from-cyan-500 to-blue-700 rounded-[3.5rem] flex items-center justify-center shadow-[0_25px_60px_rgba(6,182,212,0.4)] rotate-3 group-hover:rotate-6 transition-transform">
                <User size={100} className="text-white -rotate-3 group-hover:-rotate-6 transition-transform" />
            </div>
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-950 border-4 border-slate-900 rounded-3xl flex items-center justify-center text-cyan-400 shadow-xl">
                <Settings size={32} />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input 
                      autoFocus
                      type="text" 
                      value={newName} 
                      onChange={(e) => setNewName(e.target.value)}
                      className="bg-slate-950 border-2 border-cyan-500 rounded-2xl px-4 py-2 text-3xl font-black text-white w-full max-w-md outline-none"
                    />
                    <button onClick={handleUpdateName} className="p-3 bg-emerald-500 text-white rounded-2xl hover:bg-emerald-600"><Check size={24} /></button>
                    <button onClick={() => setIsEditingName(false)} className="p-3 bg-slate-800 text-slate-400 rounded-2xl hover:bg-slate-700"><CloseIcon size={24} /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-tight">
                        {userData?.displayName || 'NHÀ GIẢ KIM'}
                    </h2>
                    <button onClick={() => setIsEditingName(true)} className="p-2 text-slate-500 hover:text-cyan-400 transition-colors">
                      <Edit2 size={24} />
                    </button>
                  </div>
                )}
                {saveStatus && (
                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-2">
                        {saveStatus.text}
                    </motion.div>
                )}
            </div>
            <p className="text-slate-500 font-bold text-xl mb-10 tracking-widest lowercase italic opacity-80">{userData?.email}</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-6">
                <div className="px-8 py-5 bg-slate-950/60 backdrop-blur-md border-2 border-yellow-500/20 rounded-[2rem] flex items-center gap-5 group/stat hover:border-yellow-500/50 transition-all">
                    <Award className="text-yellow-400 group-hover/stat:scale-125 transition-transform" size={32} />
                    <div>
                        <div className="text-4xl font-black text-white leading-none">{userData?.stars || 0}</div>
                        <div className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] mt-2">Tổng Sao</div>
                    </div>
                </div>
                <div className="px-8 py-5 bg-slate-950/60 backdrop-blur-md border-2 border-cyan-500/20 rounded-[2rem] flex items-center gap-5 group/stat hover:border-cyan-500/50 transition-all">
                    <Zap className="text-cyan-400 group-hover/stat:scale-125 transition-transform" size={32} />
                    <div>
                        <div className="text-4xl font-black text-white leading-none">{userData?.shards || 0}</div>
                        <div className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] mt-2">Mảnh Năng Lực</div>
                    </div>
                </div>
                <button onClick={handleLogout} className="px-8 py-5 bg-red-950/20 border-2 border-red-500/30 text-red-500 font-black rounded-[2rem] hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest flex items-center gap-4 group/logout">
                    <LogOut size={24} className="group-hover/logout:-translate-x-1 transition-transform" /> <span>Đăng xuất</span>
                </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Advanced Settings Panel */}
        <div className="bg-slate-900 border-2 border-slate-800 rounded-[3rem] p-10 shadow-2xl">
          <h3 className="text-3xl font-black text-white mb-10 uppercase tracking-tight flex items-center gap-4">
            <Settings className="text-cyan-500" size={32} /> Lịch trình AI
          </h3>
          <div className="space-y-8">
            <div className="p-8 bg-slate-950/50 border-2 border-slate-800 rounded-[2.5rem] group hover:border-amber-500/30 transition-all">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
                            <Bell size={28} />
                        </div>
                        <div>
                            <h4 className="font-black text-white uppercase text-sm tracking-widest">Truyền cảm hứng sáng</h4>
                            <p className="text-slate-500 text-xs mt-1">Gửi lời nhắc học tập hàng ngày.</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => handleUpdateSettings({ morningReminder: !settings.morningReminder })}
                        className={`w-16 h-9 rounded-full relative p-1.5 transition-all ${settings.morningReminder ? 'bg-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.4)]' : 'bg-slate-800'}`}
                    >
                        <div className={`w-6 h-6 bg-white rounded-full transition-all ${settings.morningReminder ? 'translate-x-7' : 'translate-x-0'}`} />
                    </button>
                </div>
                <div className="flex items-center gap-4 px-6 py-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                    <Clock size={18} className="text-slate-500" />
                    <span className="text-xs font-bold text-slate-400 uppercase flex-1">Chọn giờ gửi:</span>
                    <input 
                        type="time" 
                        value={settings.morningTime} 
                        onChange={(e) => handleUpdateSettings({ morningTime: e.target.value })}
                        className="bg-slate-950 text-white border-none rounded-lg p-2 font-mono font-bold text-sm focus:ring-2 focus:ring-amber-500/50 outline-none"
                    />
                </div>
            </div>

            <div className="p-8 bg-slate-950/50 border-2 border-slate-800 rounded-[2.5rem] group hover:border-indigo-500/30 transition-all">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500">
                            <FileText size={28} />
                        </div>
                        <div>
                            <h4 className="font-black text-white uppercase text-sm tracking-widest">Báo cáo phân tích tối</h4>
                            <p className="text-slate-500 text-xs mt-1">Gửi dữ liệu radar & lời khuyên AI.</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => handleUpdateSettings({ eveningReport: !settings.eveningReport })}
                        className={`w-16 h-9 rounded-full relative p-1.5 transition-all ${settings.eveningReport ? 'bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.4)]' : 'bg-slate-800'}`}
                    >
                        <div className={`w-6 h-6 bg-white rounded-full transition-all ${settings.eveningReport ? 'translate-x-7' : 'translate-x-0'}`} />
                    </button>
                </div>
                <div className="flex items-center gap-4 px-6 py-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                    <Clock size={18} className="text-slate-500" />
                    <span className="text-xs font-bold text-slate-400 uppercase flex-1">Chọn giờ gửi:</span>
                    <input 
                        type="time" 
                        value={settings.eveningTime} 
                        onChange={(e) => handleUpdateSettings({ eveningTime: e.target.value })}
                        className="bg-slate-950 text-white border-none rounded-lg p-2 font-mono font-bold text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none"
                    />
                </div>
            </div>
          </div>
        </div>

        {/* Radar Chart Panel */}
        <div className="bg-slate-900 border-2 border-slate-800 rounded-[3rem] p-10 shadow-2xl flex flex-col items-center">
          <h3 className="text-3xl font-black text-white mb-10 uppercase tracking-tight self-start flex items-center gap-4">
            <Target className="text-cyan-500" size={32} /> Radar Năng lực
          </h3>
          
          <ChemRadarChart data={radarData} size={320} />

          <div className="grid grid-cols-2 gap-6 mt-12 w-full">
                <div className="p-6 bg-slate-950/50 rounded-3xl border border-emerald-500/20 flex flex-col items-center">
                    <CheckCircle2 size={32} className="text-emerald-400 mb-3" />
                    <span className="text-[11px] text-slate-500 font-black uppercase tracking-widest text-center">Mạnh nhất</span>
                    <span className="text-white font-black text-sm uppercase mt-1">
                      {radarData.reduce((prev, current) => (prev.value > current.value) ? prev : current).subject}
                    </span>
                </div>
                <div className="p-6 bg-slate-950/50 rounded-3xl border border-amber-500/20 flex flex-col items-center">
                    <ShieldAlert size={32} className="text-amber-400 mb-3" />
                    <span className="text-[11px] text-slate-500 font-black uppercase tracking-widest text-center">Cần lưu ý</span>
                    <span className="text-white font-black text-sm uppercase mt-1">
                      {radarData.reduce((prev, current) => (prev.value < current.value) ? prev : current).subject}
                    </span>
                </div>
          </div>
        </div>
      </div>
    </div>
  );
}
