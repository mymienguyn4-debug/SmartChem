import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollText, X, ArrowLeft, BookOpen, Users, History, Loader2, Sparkles } from 'lucide-react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

const ELEMENT_NAMES = {
  "H": "Chương I: Hạt mầm Khởi nguyên",
  "O": "Chương II: Hơi thở Thần linh",
  "H2O": "Chương III: Hơi thở Thủy thần",
  "Na": "Chương IV: Hào quang Nộ hỏa",
  "Cl": "Chương V: Màn sương Tử thần",
  "NaCl": "Chương VI: Tinh hoa của Đất",
  "Au": "Chương VII: Ánh sáng Vĩnh cửu"
};

const LORE_DATA = {
  "H": "Ta là tiếng thở dài đầu tiên của vũ trụ. Nhẹ tựa hư không, nhưng mang trong mình ngọn lửa khởi nguyên có thể thiêu rụi mọi thứ.",
  "O": "Hơi thở của sự sống, cái nôi của muôn loài. Ta nuôi dưỡng, nhưng cũng có quyền lấy đi. Chớ đùa với ta, kẻo ta rỉ sét linh hồn ngươi.",
  "H2O": "Hơi thở của mặt đất, khởi nguồn của vạn vật... Nước là nước mắt của thế giới, hòa tan nỗi buồn nhưng chẳng thể giữ được hình hài.",
  "Na": "Kẻ ngông cuồng giấu mình dưới lớp vỏ mềm mại. Chỉ cần một giọt nước cũng đủ khiến ta bùng nổ cơn thịnh nộ.",
  "Cl": "Màu xanh chết chóc ẩn chứa trong làn sương mù. Một hơi thở sai lầm là đủ để đưa kẻ thù vào giấc ngủ ngàn thu.",
  "NaCl": "Hai kẻ độc ác khi kết hợp lại tạo thành nền tảng của sự sống. Thật trớ trêu làm sao, muối mặn đắng nhưng lại ngọt ngào cho máu huyết.",
  "Au": "Ánh sáng mặt trời đông đặc lại thành kim loại. Vĩnh cửu, không phai màu, ta là hiện thân của lòng tham không đáy của con người."
};

export default function ScreenDiary({ goBack, discovered = [] }) {
  const [selectedLore, setSelectedLore] = useState(null);
  const [activeTab, setActiveTab] = useState('lore'); // 'lore' or 'community'
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'community') {
        const fetchContributions = async () => {
            setLoading(true);
            try {
                const q = query(collection(db, 'contributions'), orderBy('timestamp', 'desc'), limit(15));
                const querySnapshot = await getDocs(q);
                const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setContributions(data);
            } catch (err) {
                console.error("Lỗi tải đóng góp:", err);
            }
            setLoading(false);
        };
        fetchContributions();
    }
  }, [activeTab]);

  const getLore = (el) => LORE_DATA[el] || `Bản thảo về ${el} vẫn còn bị phong ấn bởi thời gian...`;
  const getName = (el) => ELEMENT_NAMES[el] || `Chương bí ẩn: ${el}`;

  return (
    <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="min-h-screen bg-[#1a120b] flex flex-col items-center pt-24 px-4 relative overflow-x-hidden font-['Inter',_sans-serif] selection:bg-[#8b5a2b] selection:text-white"
    >
      <button onClick={goBack} className="fixed top-8 left-8 z-[100] flex items-center gap-3 px-6 py-3 bg-[#2c1810] text-[#f4e4bc] border-2 border-[#8b5a2b] rounded-full hover:bg-[#3e2715] transition-all shadow-2xl group">
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> 
        <span className="font-black uppercase text-sm tracking-widest">Đóng Cổ Thư</span>
      </button>

      <div className="w-full max-w-5xl bg-[#f4e4bc] border-[2px] border-[#2c1810]/20 rounded-sm shadow-[0_50px_100px_rgba(0,0,0,0.9)] text-[#2c1810] relative min-h-[85vh] flex flex-col md:flex-row overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 w-12 -ml-6 bg-gradient-to-r from-black/10 via-black/20 to-black/10 z-10 pointer-events-none hidden md:block"></div>
        
        {/* Left Page */}
        <div className="flex-1 p-8 md:p-12 border-r border-[#2c1810]/10 relative overflow-y-auto max-h-[85vh]">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')] opacity-30 pointer-events-none"></div>
            
            <header className="relative z-10 mb-8 text-center">
                <ScrollText size={40} className="mx-auto text-[#8b5a2b] mb-4" />
                <h1 className="text-3xl font-black uppercase tracking-tighter mb-4">Nhật Ký Giả Kim</h1>
                
                {/* Tab Switcher */}
                <div className="flex bg-[#2c1810]/5 rounded-xl p-1 gap-1 border border-[#2c1810]/10">
                    <button 
                        onClick={() => setActiveTab('lore')}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'lore' ? 'bg-[#2c1810] text-[#f4e4bc]' : 'text-[#2c1810]/60 hover:bg-[#2c1810]/10'}`}
                    >
                        <History size={14} className="inline mr-2 mb-0.5" /> Bản thảo
                    </button>
                    <button 
                        onClick={() => setActiveTab('community')}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'community' ? 'bg-[#2c1810] text-[#f4e4bc]' : 'text-[#2c1810]/60 hover:bg-[#2c1810]/10'}`}
                    >
                        <Users size={14} className="inline mr-2 mb-0.5" /> Hội học giả
                    </button>
                </div>
            </header>

            <div className="relative z-10 space-y-3">
                {activeTab === 'lore' ? (
                    discovered.length > 0 ? discovered.map((el, index) => (
                        <div 
                            key={el}
                            onClick={() => setSelectedLore({ id: el, text: getLore(el), name: getName(el), type: 'lore' })}
                            className="group flex items-center justify-between p-4 bg-[#ede0bb] border-b-2 border-[#2c1810]/5 cursor-pointer hover:bg-[#e8d5a0] transition-all rounded-lg"
                        >
                            <div className="flex items-center gap-4">
                                <span className="w-8 h-8 bg-[#2c1810] text-[#f4e4bc] rounded-md flex items-center justify-center font-black text-xs">{el}</span>
                                <span className="font-bold text-xs truncate max-w-[150px] uppercase tracking-tight">{getName(el)}</span>
                            </div>
                            <BookOpen size={14} className="opacity-0 group-hover:opacity-100 text-[#8b5a2b]" />
                        </div>
                    )) : (
                        <div className="text-center py-20 opacity-40 italic text-xs">Chưa có chương nào được khai mở...</div>
                    )
                ) : (
                    loading ? (
                        <div className="flex flex-col items-center py-20 opacity-40">
                            <Loader2 className="animate-spin mb-2" size={24} />
                            <span className="text-[10px] font-bold uppercase">Đang lật mở trang mới...</span>
                        </div>
                    ) : contributions.length > 0 ? contributions.map((post, index) => (
                        <div 
                            key={post.id}
                            onClick={() => setSelectedLore({ ...post, type: 'community' })}
                            className="group flex items-center justify-between p-4 bg-[#ede0bb] border-b-2 border-[#2c1810]/5 cursor-pointer hover:bg-[#e8d5a0] transition-all rounded-lg border-l-4 border-[#8b5a2b]"
                        >
                            <div className="flex-1">
                                <h4 className="font-black text-[11px] uppercase truncate text-[#2c1810]">{post.title}</h4>
                                <p className="text-[10px] text-[#8b5a2b] font-bold mt-1 uppercase italic opacity-70">Tác giả: {post.author || 'Ẩn danh'}</p>
                            </div>
                            <Sparkles size={14} className="text-[#8b5a2b] opacity-40" />
                        </div>
                    )) : (
                        <div className="text-center py-20 opacity-40 italic text-xs">Phòng trưng bày đang trống...</div>
                    )
                )}
            </div>
        </div>

        {/* Right Page */}
        <div className="flex-1 p-8 md:p-12 bg-[#fcf8ed] relative flex flex-col items-center justify-center min-h-[500px]">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')] opacity-20 pointer-events-none"></div>
            
            <AnimatePresence mode="wait">
                {selectedLore ? (
                    <motion.div 
                        key={selectedLore.id || selectedLore.title}
                        initial={{ rotateY: 90, opacity: 0 }}
                        animate={{ rotateY: 0, opacity: 1 }}
                        exit={{ rotateY: -90, opacity: 0 }}
                        transition={{ duration: 0.5, type: 'spring' }}
                        className="relative z-10 w-full text-center"
                    >
                        <header className="mb-8">
                            {selectedLore.type === 'lore' ? (
                                <div className="w-20 h-20 bg-[#2c1810] text-[#f4e4bc] text-4xl font-black mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-6">{selectedLore.id}</div>
                            ) : (
                                <div className="w-16 h-16 bg-[#8b5a2b] text-[#f4e4bc] mx-auto rounded-full flex items-center justify-center shadow-xl mb-6"><ScrollText size={32} /></div>
                            )}
                            <h2 className="text-2xl font-black uppercase tracking-tight text-[#2c1810] mb-2">{selectedLore.name || selectedLore.title}</h2>
                            <div className="flex items-center justify-center gap-2">
                                <div className="h-[2px] w-10 bg-[#8b5a2b]/20"></div>
                                <div className="w-2 h-2 rounded-full bg-[#8b5a2b]"></div>
                                <div className="h-[2px] w-10 bg-[#8b5a2b]/20"></div>
                            </div>
                        </header>
                        
                        <div className="bg-[#ede0bb]/30 p-8 rounded-[2rem] border border-[#2c1810]/5 relative shadow-inner italic font-medium text-lg leading-relaxed text-[#5d4037]">
                            <span className="absolute top-4 left-4 text-4xl text-[#8b5a2b]/20 font-serif">"</span>
                            {selectedLore.text || selectedLore.content}
                            <span className="absolute bottom-4 right-4 text-4xl text-[#8b5a2b]/20 font-serif">"</span>
                        </div>

                        <div className="mt-8 text-[11px] font-black uppercase tracking-[0.2em] text-[#8b5a2b]">
                            — {selectedLore.type === 'lore' ? 'Ghi chép bởi Nhà giả kim đời đầu' : `Học giả ${selectedLore.author || 'Ẩn danh'}`}
                        </div>
                    </motion.div>
                ) : (
                    <div className="text-center opacity-20">
                        <ScrollText size={100} className="mx-auto mb-4" />
                        <p className="font-black uppercase tracking-[0.3em]">Chọn một trang để đọc</p>
                    </div>
                )}
            </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
