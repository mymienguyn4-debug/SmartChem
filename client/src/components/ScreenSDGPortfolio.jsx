import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Droplets, Leaf, Wind, ChevronLeft, Sparkles, Heart, Database, Activity, Zap, Sun, Trees, BookOpen, Microscope, FlaskConical, AlertTriangle, CheckCircle2, ChevronRight, BarChart3, Info } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSound } from '../utils';

export default function ScreenSDGPortfolio({ goBack, shards, setShards }) {
  const [ecoLevel, setEcoLevel] = useState(0); 
  const [selectedProject, setSelectedProject] = useState(null);
  const [stats, setStats] = useState({ co2: 0, water: 0, species: 0 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
        if (ecoLevel > 0) {
            setStats(prev => ({
                co2: prev.co2 + (ecoLevel * 1.5),
                water: prev.water + (ecoLevel * 10),
                species: prev.species + (ecoLevel > 1 ? 0.1 : 0)
            }));
        }
    }, 3000);
    return () => clearInterval(timer);
  }, [ecoLevel]);

  const projects = [
    { 
        level: 1, 
        name: "Khôi Phục Đại Dương (Redox)", 
        cost: 50, 
        icon: Droplets, 
        color: "text-blue-400", 
        agent: "Ozone (O3) & Nano-Fe",
        scienceTitle: "Cơ chế Oxy hóa mạnh",
        scienceDesc: "Sử dụng Ozone (O3) làm chất oxy hóa cực mạnh để phá hủy cấu trúc của các hợp chất hữu cơ độc hại và vi khuẩn. Phản ứng: 2O3 -> 3O2 giải phóng oxy nguyên tử hoạt tính cao.",
        equation: "Hữu cơ + O3 → CO2 + H2O + Axit khoáng",
        impact: "Loại bỏ 99% vi nhựa và kim loại nặng tan trong nước.",
        status: "critical"
    },
    { 
        level: 2, 
        name: "Tái Tạo Đất Phèn (Acid-Base)", 
        cost: 100, 
        icon: Trees, 
        color: "text-emerald-400", 
        agent: "Calcium Hydroxide [Ca(OH)2]",
        scienceTitle: "Trung hòa & Cân bằng pH",
        scienceDesc: "Đất bị chua (pH thấp) do ion H+ dư thừa. Bổ sung vôi tôi Ca(OH)2 để trung hòa acid, đồng thời cung cấp ion Ca2+ giúp cải thiện cấu trúc keo đất, giúp rễ cây hấp thụ dinh dưỡng.",
        equation: "H2SO4 + Ca(OH)2 → CaSO4 + 2H2O",
        impact: "Hồi sinh 500 héc-ta rừng nhiệt đới, tăng mật độ sinh khối.",
        status: "recovering"
    },
    { 
        level: 3, 
        name: "Lưới Điện Hydro (Electrolysis)", 
        cost: 200, 
        icon: Sun, 
        color: "text-amber-400", 
        agent: "Platinum-Catalyst Fuel Cells",
        scienceTitle: "Năng lượng xanh từ Nước",
        scienceDesc: "Điện phân nước bằng năng lượng mặt trời để thu Hydro (H2). Hydro sau đó được đốt cháy trong pin nhiên liệu với xúc tác Platin, tạo ra dòng điện và duy nhất một phụ phẩm là nước tinh khiết.",
        equation: "2H2 + O2 (xúc tác Pt) → 2H2O + Năng lượng",
        impact: "Xóa sổ 100% phát thải CO2 từ giao thông và công nghiệp.",
        status: "optimal"
    }
  ];

  const handleSynthesize = () => {
    if (ecoLevel >= selectedProject.level) return; 
    if (selectedProject.level !== ecoLevel + 1) {
        alert("Hãy hoàn thành dự án trước đó để mở khóa lộ trình này!");
        return;
    }

    if (shards >= selectedProject.cost) {
        setIsAnalyzing(true);
        setTimeout(() => {
            setShards(prev => prev - selectedProject.cost);
            setEcoLevel(selectedProject.level);
            setIsAnalyzing(false);
            setSelectedProject(projects.find(p => p.level === selectedProject.level + 1) || selectedProject);
            playSound('success');
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#3b82f6', '#10b981', '#f59e0b']
            });
        }, 3000);
    } else {
        playSound('fail');
        alert("Năng lượng không đủ để kích hoạt phản ứng!");
    }
  };

  const getStatusText = (lvl) => {
    if (lvl >= 3) return "HỆ SINH THÁI HOÀN HẢO";
    if (lvl >= 2) return "ĐANG PHỦ XANH MẠNH MẼ";
    if (lvl >= 1) return "ĐÃ KIỂM SOÁT ĐỘC TỐ";
    return "CẢNH BÁO: Ô NHIỄM CẤP ĐỘ S";
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-['Inter',_sans-serif] relative overflow-hidden flex flex-col">
      
      {/* Lab Grid Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-emerald-500/5 pointer-events-none"></div>

      {/* Top Navbar */}
      <nav className="h-20 border-b border-slate-800 backdrop-blur-xl bg-slate-950/50 flex items-center justify-between px-8 relative z-[100]">
          <button onClick={goBack} className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all">
              <ChevronLeft size={20} /> <span className="hidden md:inline">Thoát phòng thí nghiệm</span>
          </button>

          <div className="flex items-center gap-12">
              <div className="flex flex-col items-center">
                  <div className="text-[10px] font-black text-emerald-500 tracking-[0.3em] uppercase mb-1">Trạng thái địa cầu</div>
                  <div className="text-sm font-black text-white">{getStatusText(ecoLevel)}</div>
              </div>
              <div className="h-10 w-px bg-slate-800"></div>
              <div className="flex items-center gap-4">
                  <div className="text-right">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">Ngân quỹ Shards</div>
                      <div className="text-xl font-black text-white tabular-nums">{shards}</div>
                  </div>
                  <div className="w-12 h-12 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center text-cyan-400">
                      <Database size={24} />
                  </div>
              </div>
          </div>
      </nav>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
          
          {/* Left Panel: Global Scan & Impact */}
          <section className="w-full lg:w-1/4 border-r border-slate-800 flex flex-col p-8 overflow-y-auto bg-slate-950/20">
              <header className="mb-12">
                  <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2 flex items-center gap-3">
                      <BarChart3 className="text-emerald-500" /> THỐNG KÊ
                  </h2>
              </header>

              <div className="space-y-6 mb-12">
                  {[
                      { icon: Activity, color: 'text-emerald-500', label: 'Carbon Reduced', val: `-${Math.floor(stats.co2).toLocaleString()}`, unit: 'tấn', progress: stats.co2/10 },
                      { icon: Droplets, color: 'text-blue-500', label: 'Water Purified', val: Math.floor(stats.water).toLocaleString(), unit: 'm³', progress: stats.water/100 },
                      { icon: Trees, color: 'text-amber-500', label: 'Life Growth', val: `+${stats.species.toFixed(2)}`, unit: 'pts', progress: stats.species * 10 }
                  ].map((s, i) => (
                    <div key={i} className="p-5 bg-slate-900/50 rounded-2xl border border-slate-800 group transition-all hover:border-slate-700">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.label}</span>
                            <s.icon size={16} className={s.color} />
                        </div>
                        <div className="text-3xl font-black text-white mb-2 tabular-nums">{s.val} <span className="text-xs text-slate-600">{s.unit}</span></div>
                        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div animate={{ width: `${Math.min(100, s.progress)}%` }} className={`h-full ${s.color.replace('text', 'bg')} shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />
                        </div>
                    </div>
                  ))}
              </div>

              <div className="p-6 bg-slate-900/30 border border-slate-800 rounded-3xl mt-auto">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Info size={14} /> Ghi chú
                  </h4>
                  <p className="text-xs text-slate-500 italic leading-relaxed">
                      "Biến đổi khí hậu không phải là bài toán không lời giải. Hóa học cung cấp cho chúng ta các công cụ để kiến tạo tương lai."
                  </p>
              </div>
          </section>

          {/* Middle Panel: Interactive Lab & Globe */}
          <section className="flex-1 relative flex flex-col items-center justify-between p-8 pb-12">
              
              {/* Central Visualization HUD */}
              <div className="relative w-full max-lg:max-w-xs max-w-lg aspect-square flex items-center justify-center">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border border-slate-800/50 rounded-full flex items-center justify-center">
                      <div className="w-[110%] h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent"></div>
                  </motion.div>
                  
                  <div className={`relative z-10 w-64 h-64 md:w-80 md:h-80 transition-all duration-1000 ${ecoLevel >= 3 ? 'scale-110' : 'scale-100'}`}>
                      <div className="absolute inset-0 rounded-full bg-slate-900 shadow-[inset_0_0_80px_rgba(0,0,0,0.9)] border-2 border-slate-800/50"></div>
                      
                      <motion.div 
                        initial={false}
                        animate={{ 
                            boxShadow: ecoLevel === 0 ? "0 0 40px rgba(0,0,0,0.5)" : 
                                       ecoLevel === 1 ? "0 0 80px rgba(59,130,246,0.2)" : 
                                       ecoLevel === 2 ? "0 0 100px rgba(16,185,129,0.3)" : 
                                       "0 0 120px rgba(255,255,255,0.2)"
                        }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <Globe size={220} className={`transition-all duration-1000 ${ecoLevel === 0 ? 'text-slate-700 opacity-60' : 'text-white opacity-90'} drop-shadow-[0_0_20px_rgba(0,0,0,1)]`} />
                      </motion.div>
                  </div>

                  {/* Status Markers - Fixed Positioning */}
                  <div className="absolute -top-4 -left-4 z-20 p-4 bg-slate-900 border border-slate-700 rounded-2xl backdrop-blur-xl shadow-2xl flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center text-red-400">
                          <AlertTriangle size={20} />
                      </div>
                      <div>
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Hiện trạng</div>
                          <div className="text-xs font-black text-white">{ecoLevel < 3 ? 'Báo động đỏ' : 'Đã phục hồi'}</div>
                      </div>
                  </div>
              </div>

              {/* Action Blueprint - More Visible */}
              <div className="w-full space-y-4 max-w-md relative z-20">
                  {projects.map((proj) => (
                      <button 
                        key={proj.level}
                        onClick={() => setSelectedProject(proj)}
                        className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center gap-4 group
                            ${selectedProject?.level === proj.level ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-800 bg-slate-900/50 hover:border-slate-600'}
                            ${ecoLevel >= proj.level ? 'opacity-100' : proj.level === ecoLevel + 1 ? 'opacity-100' : 'opacity-40'}
                        `}
                      >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all 
                            ${ecoLevel >= proj.level ? 'bg-emerald-500 text-white' : proj.level === ecoLevel + 1 ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-600'}
                          `}>
                              <proj.icon size={20} />
                          </div>
                          <div className="text-left flex-1">
                              <div className="text-[10px] font-black uppercase tracking-widest opacity-60">
                                {ecoLevel >= proj.level ? 'Dữ liệu đã đồng bộ' : proj.level === ecoLevel + 1 ? 'Khả dụng' : 'Đang phong tỏa'}
                              </div>
                              <div className="text-sm font-black uppercase text-white">{proj.name}</div>
                          </div>
                          {ecoLevel >= proj.level ? <CheckCircle2 className="text-emerald-400" size={18} /> : <ChevronRight size={18} className="text-slate-700" />}
                      </button>
                  ))}
              </div>
          </section>

          {/* Right Panel: Alchemical Knowledge */}
          <section className="w-full lg:w-1/3 border-l border-slate-800 bg-slate-950/40 backdrop-blur-xl p-8 overflow-y-auto">
              <AnimatePresence mode="wait">
                  {selectedProject ? (
                      <motion.div 
                        key={selectedProject.level}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex flex-col h-full"
                      >
                          <header className="mb-8">
                              <div className="w-14 h-14 bg-slate-900 border border-slate-700 rounded-2xl flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-500/10">
                                  <Microscope size={28} />
                              </div>
                              <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-1">{selectedProject.scienceTitle}</h3>
                              <p className="text-[10px] text-cyan-500 font-black uppercase tracking-widest">{selectedProject.agent}</p>
                          </header>

                          <div className="space-y-6 flex-1">
                              <div className="p-5 bg-slate-900/50 rounded-2xl border border-slate-800">
                                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Cơ sở khoa học</h4>
                                  <p className="text-xs text-slate-300 leading-relaxed italic">{selectedProject.scienceDesc}</p>
                              </div>

                              <div className="p-6 bg-slate-950 border-2 border-dashed border-cyan-500/20 rounded-2xl flex flex-col items-center">
                                  <h4 className="text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-4">Phương trình hóa học</h4>
                                  <div className="text-base font-black text-white font-mono break-all text-center">{selectedProject.equation}</div>
                              </div>

                              <div className="p-5 bg-emerald-950/10 border border-emerald-500/20 rounded-2xl">
                                  <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Tác động dự kiến</h4>
                                  <p className="text-xs font-bold text-emerald-400">{selectedProject.impact}</p>
                              </div>
                          </div>

                          <div className="mt-10">
                              <button 
                                onClick={handleSynthesize}
                                disabled={isAnalyzing || ecoLevel >= selectedProject.level || selectedProject.level !== ecoLevel + 1}
                                className={`w-full py-5 rounded-2xl font-black transition-all flex items-center justify-center gap-4 uppercase tracking-widest relative overflow-hidden
                                    ${ecoLevel >= selectedProject.level 
                                        ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' 
                                        : (selectedProject.level === ecoLevel + 1)
                                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-2xl shadow-emerald-500/20'
                                            : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'}
                                `}
                              >
                                  {isAnalyzing ? (
                                      <div className="flex items-center gap-3"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> XỬ LÝ PHẢN ỨNG...</div>
                                  ) : ecoLevel >= selectedProject.level ? (
                                      <div className="flex items-center gap-2"><CheckCircle2 size={24} /> ĐÃ ĐỒNG BỘ DỮ LIỆU</div>
                                  ) : (
                                      <div className="flex items-center gap-2"><FlaskConical size={24} /> BẮT ĐẦU TỔNG HỢP (-{selectedProject.cost} SHARDS)</div>
                                  )}
                                  {isAnalyzing && (
                                      <motion.div initial={{ x: '-100%' }} animate={{ x: '100%' }} transition={{ duration: 1.5, repeat: Infinity }} className="absolute inset-0 bg-white/10" />
                                  )}
                              </button>
                          </div>
                      </motion.div>
                  ) : (
                      <div className="flex flex-col items-center justify-center h-full text-center opacity-10 py-20">
                          <Microscope size={80} className="mb-6" />
                          <h3 className="text-lg font-black uppercase tracking-widest">Chọn một dự án hóa học</h3>
                      </div>
                  )}
              </AnimatePresence>
          </section>
      </main>
    </div>
  );
}
