import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PenTool, Send, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function ScreenWriting({ goBack, addShards }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      await addDoc(collection(db, 'contributions'), {
        title,
        content,
        timestamp: new Date(),
        author: 'Nhà giả kim' // Tương lai có thể map với playerName
      });

      // Bắn pháo hoa
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#ec4899', '#8b5cf6', '#eab308']
      });

      if (addShards) {
        addShards(50); // Thưởng 50 mảnh năng lượng
      }

      setMessage({ type: 'success', text: 'Tuyệt vời! Bản ghi của bạn đã được lưu lại. Thưởng +50 Mảnh Năng Lượng!' });
      setTitle('');
      setContent('');
    } catch (error) {
      console.error("Error adding document: ", error);
      setMessage({ type: 'error', text: 'Có lỗi xảy ra khi lưu bản ghi: ' + error.message });
    }

    setIsSubmitting(false);
  };

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="pt-24 px-6 max-w-3xl mx-auto min-h-screen pb-10">
      <div className="bg-slate-900 border border-purple-500/50 rounded-3xl p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 text-purple-500/10 pointer-events-none">
          <PenTool size={300} />
        </div>
        
        <div className="text-center mb-10 relative z-10">
          <PenTool size={56} className="mx-auto text-purple-400 mb-4" />
          <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-widest">Khu Vực Viết Lách</h2>
          <p className="text-slate-400 font-medium">Đóng góp câu hỏi trắc nghiệm hoặc ghi chép công thức giả kim của riêng bạn.</p>
        </div>

        {message && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`mb-6 p-4 rounded-xl font-bold flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/50' : 'bg-red-900/40 text-red-400 border border-red-500/50'}`}>
            {message.type === 'success' ? <Sparkles size={24} /> : null}
            {message.text}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
          <div>
            <label className="block text-purple-400 font-black mb-2 uppercase tracking-widest text-sm">Tiêu đề bản ghi</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              placeholder="VD: Bí ẩn đằng sau Phản ứng Nổ..."
              className="w-full bg-slate-950 border-2 border-slate-800 rounded-xl px-5 py-4 outline-none text-white text-lg font-bold focus:border-purple-500 transition-all"
            />
          </div>
          
          <div>
            <label className="block text-purple-400 font-black mb-2 uppercase tracking-widest text-sm">Nội dung chi tiết</label>
            <textarea 
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              required 
              rows="6"
              placeholder="Nhập nội dung câu hỏi trắc nghiệm, lore nguyên tố hoặc công thức sáng tạo..."
              className="w-full bg-slate-950 border-2 border-slate-800 rounded-xl px-5 py-4 outline-none text-white text-lg font-medium focus:border-purple-500 transition-all resize-none"
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-5 bg-purple-600 text-white font-black rounded-xl hover:bg-purple-500 transition-all shadow-[0_0_30px_rgba(147,51,234,0.3)] text-xl flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-widest"
          >
            {isSubmitting ? 'Đang gửi...' : <><Send size={24} /> Gửi Đóng Góp</>}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
