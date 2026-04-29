import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Zap as EnergyIcon, Sparkles, X } from 'lucide-react';
import confetti from 'canvas-confetti';

const ALCHEMY_RECIPES = {
  "H,H,O": { id: "H2O", name: "Nước", icon: "💧", desc: "Sự sống của Trái Đất!" },
  "C,O,O": { id: "CO2", name: "Khí Carbonic", icon: "💨", desc: "Khí nhà kính cơ bản!" },
  "Cl,Na": { id: "NaCl", name: "Muối ăn", icon: "🧂", desc: "Không thể thiếu trong nhà bếp!" },
  "Fe,O,O,O": { id: "Fe2O3", name: "Rỉ sét", icon: "🟤", desc: "Sắt bị oxi hóa." },
  "C,O": { id: "CO", name: "Khí độc (CO)", icon: "☠️", desc: "Khí độc sinh ra khi đốt thiếu oxy." },
  "H,H,H,N": { id: "NH3", name: "Amoniac", icon: "🧪", desc: "Khí có mùi khai đặc trưng." },
  "O,O,S": { id: "SO2", name: "Khí Lưu Huỳnh", icon: "🏭", desc: "Khí gây mưa axit." },
  "C,H,H,H,H": { id: "CH4", name: "Khí Metan/Gas", icon: "🔥", desc: "Thành phần chính của khí thiên nhiên." },
  "H,N,O,O,O": { id: "HNO3", name: "Axit Nitric", icon: "☣️", desc: "Axit mạnh dùng trong công nghiệp." },
  "Cl,H": { id: "HCl", name: "Axit Clohydric", icon: "🧪", desc: "Axit có trong dạ dày." },
  "H,H,O,O,O,O,S": { id: "H2SO4", name: "Axit Sunfuric", icon: "⚠️", desc: "Hóa chất công nghiệp quan trọng nhất." },
  "C,C,H,H,H,H,H,H,O": { id: "C2H5OH", name: "Rượu/Cồn", icon: "🍷", desc: "Sản phẩm của quá trình lên men." },
  "C,Ca,O,O,O": { id: "CaCO3", name: "Đá vôi", icon: "🪨", desc: "Thành phần chính của đá vôi, vỏ sò." },
  "K,Mn,O,O,O,O": { id: "KMnO4", name: "Thuốc tím", icon: "🟪", desc: "Chất oxi hóa mạnh, sát trùng." },
  "Ag,N,O,O,O": { id: "AgNO3", name: "Bạc Nitrat", icon: "⚪", desc: "Hợp chất quan trọng của Bạc." },
  "C,C,C,C,C,C,H,H,H,H,H,H,O,O,O,O,O,O": { id: "C6H12O6", name: "Đường Glucose", icon: "🍬", desc: "Nguồn năng lượng chính cho tế bào." },
  "Al,Al,O,O,O": { id: "Al2O3", name: "Nhôm Oxit", icon: "💎", desc: "Thành phần của đá Sapphire/Ruby." },
  "Mg,O": { id: "MgO", name: "Magie Oxit", icon: "💊", desc: "Dùng trong y tế/thể thao." },
  "Cu,O,O,O,O,S": { id: "CuSO4", name: "Phèn xanh", icon: "🔷", desc: "Hợp chất diệt nấm mốc." },
  "O,O,Si": { id: "SiO2", name: "Thạch anh/Cát", icon: "🏖️", desc: "Thành phần chính của thủy tinh." },
  "N,O,O": { id: "N2O", name: "Khí gây cười", icon: "😂", desc: "Dùng trong nha khoa." },
  "O,O,O,O,O,P,P": { id: "P2O5", name: "Diphotpho pentaoxit", icon: "☁️", desc: "Chất hút ẩm cực mạnh." },
  "H,Na,O": { id: "NaOH", name: "Xút ăn da", icon: "🧼", desc: "Dùng làm xà phòng." },
  "H,H,O,O": { id: "H2O2", name: "Oxy già", icon: "🩹", desc: "Dung dịch sát trùng." }
};

const GACHA_POOL = [
  { el: 'H', rarity: 'common', color: 'text-blue-400' }, { el: 'O', rarity: 'common', color: 'text-blue-400' },
  { el: 'C', rarity: 'common', color: 'text-blue-400' }, { el: 'N', rarity: 'common', color: 'text-blue-400' },
  { el: 'Na', rarity: 'rare', color: 'text-yellow-400' }, { el: 'Cl', rarity: 'rare', color: 'text-yellow-400' },
  { el: 'S', rarity: 'rare', color: 'text-yellow-400' }, { el: 'Fe', rarity: 'rare', color: 'text-yellow-400' },
  { el: 'Mg', rarity: 'rare', color: 'text-yellow-400' }, { el: 'Al', rarity: 'rare', color: 'text-yellow-400' },
  { el: 'Ca', rarity: 'rare', color: 'text-yellow-400' }, { el: 'K', rarity: 'rare', color: 'text-yellow-400' },
  { el: 'Si', rarity: 'epic', color: 'text-purple-400' }, { el: 'P', rarity: 'epic', color: 'text-purple-400' },
  { el: 'Mn', rarity: 'epic', color: 'text-purple-400' }, { el: 'Ag', rarity: 'epic', color: 'text-purple-400' },
  { el: 'Cu', rarity: 'epic', color: 'text-purple-400' }
];

export default function ScreenCrafting({ inventory, discovered, shards, setInventory, setShards, setDiscovered, goBack, playSound }) {
  const [mix, setMix] = useState([]);
  const mixRef = React.useRef(mix);
  React.useEffect(() => { mixRef.current = mix; }, [mix]);

  React.useEffect(() => {
    return () => {
      if (mixRef.current.length > 0) {
        const itemsToReturn = [...mixRef.current];
        setInventory(prev => {
          const newInv = { ...prev };
          itemsToReturn.forEach(el => newInv[el] = (newInv[el] || 0) + 1);
          return newInv;
        });
      }
    };
  }, []);

  const [result, setResult] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isDarkened, setIsDarkened] = useState(false);
  const [gachaReveal, setGachaReveal] = useState(null);

  const handleMix = () => {
    if(playSound) playSound('click');
    const sortedMix = [...mix].sort().join(',');
    const foundRecipe = ALCHEMY_RECIPES[sortedMix];
    if (foundRecipe) {
      if(playSound) playSound('success');
      setResult(foundRecipe);
      if (!discovered.includes(foundRecipe.id)) {
        setDiscovered(prev => [...prev, foundRecipe.id]);
        if (foundRecipe.id === 'H2O') {
          // Track H2O for Lore unlocking if needed globally
        }
      }
    } else {
      if(playSound) playSound('fail');
      setResult({ name: "HỖN HỢP BÙNG NỔ!", desc: "Không có phản ứng phù hợp. Thử lại nhé!", icon: "💥", isFail: true });
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
    setMix([]);
  };

  const handleSpin = () => {
    if (shards >= 10 && !isSpinning) {
      if(playSound) playSound('click');
      setShards(s => s - 10);
      setIsSpinning(true);
      setResult(null);

      const rand = Math.random();
      let isRare = false;
      let rarityPool = GACHA_POOL.filter(p => p.rarity === 'common');
      if (rand > 0.6) {
        rarityPool = GACHA_POOL.filter(p => p.rarity === 'rare');
        isRare = true;
      }
      if (rand > 0.9) {
        rarityPool = GACHA_POOL.filter(p => p.rarity === 'epic');
        isRare = true;
      }

      if (isRare) {
        setIsDarkened(true);
        setIsShaking(true);
      }

      setTimeout(() => {
        const dropped = rarityPool[Math.floor(Math.random() * rarityPool.length)];
        if(playSound) playSound('victory');
        
        if (dropped.rarity === 'epic') {
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#a855f7', '#d8b4fe', '#7e22ce']
          });
        } else if (dropped.rarity === 'rare') {
          confetti({
            particleCount: 100,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#eab308', '#fef08a', '#a16207']
          });
        }

        setInventory(prev => ({ ...prev, [dropped.el]: (prev[dropped.el] || 0) + 1 }));
        setGachaReveal(dropped);
        setIsSpinning(false);
        setIsShaking(false);
        setIsDarkened(false);
      }, 1500);
    }
  };

  return (
    <motion.div animate={{ x: isShaking ? [-10, 10, -10, 10, 0] : 0 }} transition={{ duration: 0.4 }} className="pt-24 px-6 max-w-6xl mx-auto h-screen pb-10 flex flex-col lg:flex-row gap-8 relative">
      <AnimatePresence>
        {(isDarkened || gachaReveal) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-6 backdrop-blur-md">
            {gachaReveal && (
              <motion.div 
                initial={{ rotateY: 180, scale: 0.5, opacity: 0 }}
                animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className={`w-full max-w-[320px] aspect-[2/3] bg-slate-900 border-4 ${gachaReveal.rarity === 'epic' ? 'border-purple-500 shadow-[0_0_50px_rgba(168,85,247,0.5)]' : gachaReveal.rarity === 'rare' ? 'border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.5)]' : 'border-blue-500'} rounded-[2.5rem] flex flex-col items-center justify-center relative overflow-hidden`}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className={`text-9xl font-black ${gachaReveal.color} mb-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]`}
                >
                  {gachaReveal.el}
                </motion.div>
                <div className={`text-2xl font-black uppercase tracking-[0.3em] ${gachaReveal.color} mb-2`}>
                  {gachaReveal.rarity}
                </div>
                <div className="px-6 py-2 bg-slate-800 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest border border-slate-700">
                  Đã thêm vào kho
                </div>
                <button 
                  onClick={() => setGachaReveal(null)}
                  className="mt-12 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors border border-white/20 relative z-50"
                >
                  <X className="text-white" />
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full lg:w-1/3 flex flex-col gap-6 relative z-50">
        <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 text-center shadow-xl">
          <h2 className="text-3xl font-black text-cyan-400 mb-2 flex items-center justify-center gap-3"><FlaskConical size={32} />BÀN CHẾ TẠO</h2>
          <div className="inline-block px-4 py-1 bg-slate-800 text-yellow-400 rounded-full font-bold text-xs mb-4 border border-yellow-500/20">
            DANH HIỆU: {discovered.length >= 20 ? "BẬC THẦY" : discovered.length >= 10 ? "TẬP SỰ" : "NGƯỜI MỚI"} ({discovered.length}/25)
          </div>
          <p className="text-slate-400 text-sm">Kết hợp nguyên tố tạo ra hợp chất mới!</p>
        </div>
        <div className="bg-gradient-to-b from-indigo-900/40 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 text-center flex-1 shadow-2xl">
          <EnergyIcon size={48} className="mx-auto text-blue-400 mb-4 animate-pulse" />
          <h3 className="text-2xl font-black text-white mb-1 uppercase tracking-tighter">{shards} MẢNH</h3>
          <p className="text-indigo-400 text-xs font-bold mb-8 uppercase tracking-widest">Năng lượng triệu hồi</p>
          <button onClick={handleSpin} disabled={shards < 10 || isSpinning} className={`w-full py-5 rounded-2xl font-black text-lg transition-all shadow-xl ${shards >= 10 ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/30' : 'bg-slate-800 text-slate-500'}`}>
            {isSpinning ? 'ĐANG TRIỆU HỒI...' : 'TRIỆU HỒI (10 MẢNH)'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="bg-slate-900/50 border border-slate-700 p-5 rounded-3xl overflow-x-auto whitespace-nowrap scrollbar-hide shadow-inner">
          <div className="flex gap-4">
            {Object.entries(inventory).map(([el, count]) => count > 0 && (
              <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                key={el} 
                onClick={() => { 
                  if (mix.length < 18 && inventory[el] > 0) { 
                    setMix([...mix, el]); 
                    setInventory(prev => ({ ...prev, [el]: prev[el] - 1 }));
                    if(playSound) playSound('click'); 
                  } 
                }} 
                className="inline-flex flex-col items-center justify-center min-w-[80px] bg-slate-800 border-2 border-slate-700 hover:border-cyan-500 rounded-2xl p-4 cursor-pointer transition-all shadow-lg"
              >
                <span className="text-3xl font-black text-white">{el}</span>
                <span className="text-xs text-cyan-400 font-bold mt-1">x{count}</span>
              </motion.div>
            ))}
            {Object.values(inventory).every(c => c === 0) && <p className="text-slate-500 italic p-4 font-bold uppercase tracking-widest">Kho đồ trống. Hãy triệu hồi nguyên tố!</p>}
          </div>
        </div>

        <div className="flex-1 bg-slate-900/80 border-2 border-dashed border-cyan-900/50 rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
            <div className="w-[30rem] h-[30rem] border-[10px] border-cyan-500 rounded-full animate-spin-slow"></div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mb-8 min-h-[6rem] z-10 w-full max-w-xl">
            <AnimatePresence>
              {mix.map((item, i) => (
                <motion.div 
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0 }}
                  key={i} 
                  onClick={() => { 
                    const nm = [...mix]; 
                    const removed = nm.splice(i, 1)[0]; 
                    setMix(nm); 
                    setInventory(prev => ({ ...prev, [removed]: (prev[removed] || 0) + 1 }));
                    if(playSound) playSound('click'); 
                  }} 
                  className="w-16 h-20 bg-gradient-to-br from-slate-700 to-slate-900 border-2 border-cyan-500 rounded-xl flex items-center justify-center text-3xl font-black text-white cursor-pointer hover:border-red-500 shadow-lg"
                >
                  {item}
                </motion.div>
              ))}
            </AnimatePresence>
            {mix.length === 0 && !result && <span className="text-cyan-600/30 font-black text-2xl uppercase tracking-[0.3em] animate-pulse">Chọn nguyên tố</span>}
          </div>

          {result && (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`w-full max-w-lg mb-8 p-8 rounded-[2.5rem] flex items-center gap-8 ${result.isFail ? 'bg-red-950/60 border-red-500' : 'bg-cyan-950/60 border-cyan-400'} border-2 shadow-[0_0_40px_rgba(0,0,0,0.5)] z-20 backdrop-blur-xl relative overflow-hidden`}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles size={64} /></div>
              <div className={`text-7xl ${result.isGacha ? result.color : ''}`}>{result.isGacha ? result.icon : result.icon}</div>
              <div>
                <h4 className={`text-3xl font-black ${result.isGacha ? result.color : 'text-cyan-400'} uppercase leading-none mb-2`}>{result.name}</h4>
                <p className="text-slate-300 font-bold leading-tight">{result.desc}</p>
                {result.id && <div className="mt-3 inline-block px-3 py-1 bg-yellow-500 text-black text-[10px] font-black rounded-full tracking-widest uppercase animate-bounce">Mới! Đã lưu cổ thư</div>}
              </div>
            </motion.div>
          )}

          <div className="flex gap-6 z-10 mt-auto">
            <button onClick={handleMix} disabled={mix.length === 0} className="px-12 py-5 bg-pink-600 disabled:opacity-30 text-white font-black rounded-2xl shadow-[0_0_30px_rgba(219,39,119,0.5)] hover:bg-pink-500 uppercase tracking-widest transition-all text-xl">
              <Sparkles className="inline mr-3" /> Phản ứng
            </button>
            <button onClick={() => { 
              const newInv = { ...inventory };
              mix.forEach(el => newInv[el] = (newInv[el] || 0) + 1);
              setInventory(newInv);
              setMix([]); 
              setResult(null); 
              if(playSound) playSound('click'); 
            }} className="px-10 py-5 bg-slate-800 text-slate-300 font-black rounded-2xl hover:bg-slate-700 uppercase tracking-widest transition-all">
              Làm mới
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

