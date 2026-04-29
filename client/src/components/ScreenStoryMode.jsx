import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, ArrowLeft, Play } from 'lucide-react';
import GatekeeperModal from './GatekeeperModal';

const MISSIONS = [
  { id: 1, title: 'BÀN CHẾ TẠO', target: 'sandbox', description: 'Kết hợp các nguyên tố để tạo ra hợp chất mới và tích lũy Mảnh năng lượng.' },
  { id: 2, title: 'VIẾT LÁCH', target: 'writing', description: 'Sáng tạo nội dung Hóa học và kịch bản truyền thông khoa học.' },
  { id: 3, title: 'ĐẤU TRƯỜNG', target: 'arena', description: 'Thách thức tri thức với hệ thống trắc nghiệm phân loại năng lực.' },
  { id: 4, title: 'NHẬT KÝ NHÀ GIẢ KIM', target: 'diary', description: 'Ghi chép hành trình, công thức khám phá và cảm xúc cá nhân.' },
  { id: 5, title: 'MASTERY', target: 'mastery', description: 'Quét điểm mù kiến thức và nhận phác đồ điều trị qua Email.' },
  { id: 6, title: 'TÁC CHIẾN CO-OP', target: 'coop', description: 'Hợp lực cùng tổ đội đánh Boss ô nhiễm thời gian thực.' },
  { id: 7, title: 'CỬA HÀNG KỸ NĂNG', target: 'skillshop', description: 'Dùng Sao và Mảnh năng lượng để đổi vật phẩm hỗ trợ mĩ miều.' },
  { id: 8, title: 'BẢNG VÀNG VINH DANH', target: 'leaderboard', description: 'Vinh danh Top 10 Nhà giả kim dựa trên dữ liệu Firebase.' },
  { id: 9, title: 'HỒ SƠ XANH BỀN VỮNG', target: 'sdg', description: 'Ứng dụng Hóa học để phục hồi hệ sinh thái và bảo vệ môi trường.' }
];

export default function ScreenStoryMode({ setScreen, progress, setShards }) {
  const [selectedMission, setSelectedMission] = useState(null);
  const [gatekeeperOpen, setGatekeeperOpen] = useState(false);
  const [blindSpots, setBlindSpots] = useState([]);

  const getBlindSpots = (prog) => {
    if (!prog) return [];
    const spots = [];
    if ((prog[1]?.gate1 || 0) < 5) spots.push("Nhận biết danh pháp");
    if ((prog[1]?.gate2 || 0) < 5) spots.push("Viết phương trình");
    if ((prog[1]?.gate3 || 0) < 5) spots.push("Tính toán Mol");
    if ((prog[2]?.gate1 || 0) < 5) spots.push("Cấu tạo hạt nhân");
    if ((prog[2]?.gate2 || 0) < 5) spots.push("Vỏ nguyên tử");
    if ((prog[2]?.gate3 || 0) < 5) spots.push("Tính toán Đồng vị");
    if ((prog[3]?.gate1 || 0) < 5) spots.push("Cấu hình Electron");
    if ((prog[3]?.gate2 || 0) < 5) spots.push("Sự phân bố Orbital");
    return spots;
  };

  const handleStartMission = () => {
    const spots = getBlindSpots(progress);
    if (spots.length > 0) {
      setBlindSpots(spots);
      setGatekeeperOpen(true);
    } else {
      setScreen(selectedMission.target);
    }
  };

  const handleGatekeeperPass = () => {
    setGatekeeperOpen(false);
    setScreen(selectedMission.target);
  };

  const handleGatekeeperFail = () => {
    if (setShards) {
      setShards(s => Math.max(0, s - 10));
    }
  };

  if (selectedMission) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative bg-slate-950">
        <GatekeeperModal 
          isOpen={gatekeeperOpen} 
          blindSpots={blindSpots} 
          onPass={handleGatekeeperPass} 
          onFail={handleGatekeeperFail} 
          onClose={() => setGatekeeperOpen(false)} 
        />
        
        <button onClick={() => setSelectedMission(null)} className="absolute top-6 left-6 z-50 flex items-center gap-2 px-5 py-2 bg-slate-900/80 backdrop-blur-md border border-slate-700 text-slate-300 rounded-xl hover:text-white transition-all shadow-xl">
          <ArrowLeft size={20} /> <span className="font-black text-xs uppercase tracking-widest">Trở Về</span>
        </button>
        
        <span className="text-cyan-500 font-black tracking-[0.3em] mb-4 uppercase">Mission Objective</span>
        <h2 className="text-5xl font-black mb-8 text-white">{selectedMission.title}</h2>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-16 leading-relaxed">{selectedMission.description}</p>
        
        <div className="grid grid-cols-1 w-full max-w-sm mx-auto">
          <button onClick={() => {
            console.log("Đang kích hoạt quyền năng:", selectedMission.target);
            if(setScreen) {
              setScreen(selectedMission.target);
            } else {
              alert("Lỗi: Trạm điều hành chưa kết nối được với Bộ não App.jsx!");
            }
          }} className="bg-slate-900 border-2 border-slate-800 hover:border-pink-500 rounded-[2rem] p-10 cursor-pointer group transition-all shadow-2xl hover:shadow-[0_0_40px_rgba(236,72,153,0.3)] hover:-translate-y-2">
            <Play size={64} className="mx-auto mb-6 text-slate-700 group-hover:text-pink-500 transition-colors" />
            <h3 className="text-2xl font-black text-white uppercase">Bắt Đầu</h3>
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 px-6 max-w-6xl mx-auto min-h-screen pb-20 relative">
      <div className="text-center mb-16">
        <Map size={64} className="mx-auto text-indigo-500 mb-6" />
        <h1 className="text-5xl font-black uppercase tracking-widest text-white mb-4">Bản Đồ Nhiệm Vụ</h1>
        <p className="text-slate-400 font-bold text-lg">Lựa chọn trạm chức năng để xem mục tiêu và tiếp tục cuộc hành trình</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MISSIONS.map((mission, idx) => (
          <motion.div 
            key={mission.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => setSelectedMission(mission)}
            className="bg-slate-900 border-2 border-slate-800 hover:border-indigo-500 rounded-3xl p-8 cursor-pointer hover:-translate-y-2 transition-all shadow-lg group flex flex-col h-full"
          >
            <h3 className="text-2xl font-black text-white mb-3 group-hover:text-indigo-400 transition-colors">{mission.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed flex-1">{mission.description}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
