import React, { useState } from 'react';
import { Bot, Sparkles, BrainCircuit, Video, Network, ChevronRight, X, AlertCircle } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { CONFIG } from '../config';

export default function ScreenAILab({ goBack }) {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setIsAnalyzing(true);
    setResult(null);

    try {
      // Khởi tạo AI từ cấu hình trung tâm
      const genAI = new GoogleGenerativeAI(CONFIG.GEMINI_API_KEY);
      
      // Sử dụng model 1.5 Flash (ổn định và mạnh mẽ nhất hiện nay)
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        systemInstruction: 'Bạn là chuyên gia Hóa học STEM. Hãy giải thích các khái niệm khó một cách đơn giản, thú vị. Trả lời bằng tiếng Việt, ngắn gọn, có cấu trúc.'
      });

      const response = await model.generateContent(input);
      const text = response.response.text();

      setResult({
        text: text,
        media: [
          { type: '3d', title: 'Mô phỏng 3D', icon: Video, color: 'text-pink-400' },
          { type: 'mindmap', title: 'Sơ đồ tư duy', icon: Network, color: 'text-cyan-400' }
        ]
      });
    } catch (error) {
      console.error("AI Error:", error);
      setResult({
        error: true,
        text: `Trạm AI không phản hồi (Lỗi: ${error.message}). Vui lòng kiểm tra lại API Key trong file config.js hoặc đảm bảo bạn đã bật 'Generative Language API' trên Google Cloud.`
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="pt-24 px-6 max-w-4xl mx-auto h-screen overflow-y-auto pb-20">
      <button onClick={goBack} className="text-slate-500 font-bold uppercase mb-8 hover:text-white transition-colors">← Trở về</button>
      
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black text-white uppercase tracking-tight flex items-center justify-center gap-3">
          <BrainCircuit className="text-purple-400" size={40} /> AI CHEM-LAB
        </h2>
        <p className="text-slate-500 mt-2 font-medium">Trạm Tư vấn STEM Hóa học Thông minh</p>
      </div>

      {/* Ô nhập liệu */}
      <div className="bg-slate-900 border-2 border-slate-800 p-6 rounded-[2rem] shadow-2xl focus-within:border-purple-500 transition-all mb-8">
        <textarea 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Hỏi AI về hóa học (ví dụ: Cấu tạo nguyên tử, Phản ứng oxi hóa khử...)" 
          className="w-full h-32 bg-transparent text-white outline-none resize-none placeholder:text-slate-700 text-lg"
        ></textarea>
        <button 
          onClick={handleAnalyze} 
          disabled={isAnalyzing || !input}
          className="w-full mt-4 py-4 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-2xl transition-all uppercase tracking-widest flex justify-center items-center gap-3"
        >
          {isAnalyzing ? <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div> : <><Sparkles size={20} /> Phân tích Học thuật</>}
        </button>
      </div>

      {/* Kết quả */}
      {result && (
        <div className="animate-slide-up space-y-6">
          <div className={`p-8 rounded-[2rem] border-2 ${result.error ? 'bg-red-950/20 border-red-500/50 text-red-200' : 'bg-slate-900 border-emerald-500/30 text-slate-200 shadow-xl'}`}>
            <div className="flex items-center gap-2 mb-4">
              {result.error ? <AlertCircle className="text-red-500" /> : <Bot className="text-emerald-500" />}
              <span className="font-black uppercase text-xs tracking-widest">{result.error ? 'Lỗi kết nối' : 'Phản hồi từ AI'}</span>
            </div>
            <p className="text-lg leading-relaxed whitespace-pre-wrap">{result.text}</p>
          </div>

          {!result.error && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.media.map((item, idx) => (
                <div key={idx} onClick={() => setActiveMedia(item.type)} className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-slate-800 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 bg-slate-950 rounded-xl ${item.color}`}><item.icon size={24} /></div>
                    <span className="font-bold">{item.title}</span>
                  </div>
                  <ChevronRight className="text-slate-600" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals mô phỏng */}
      {activeMedia === 'mindmap' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6" onClick={() => setActiveMedia(null)}>
           <div className="bg-slate-900 p-8 rounded-3xl border border-cyan-500 max-w-2xl w-full" onClick={e => e.stopPropagation()}>
              <h3 className="text-cyan-400 font-black mb-4 uppercase">Sơ đồ tư duy AI</h3>
              <p className="text-slate-400 italic text-sm">Tính năng đang được kết xuất dữ liệu...</p>
              <button onClick={() => setActiveMedia(null)} className="mt-6 w-full py-3 bg-slate-800 rounded-xl font-bold">Đóng</button>
           </div>
        </div>
      )}
      {activeMedia === '3d' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6" onClick={() => setActiveMedia(null)}>
           <div className="bg-slate-900 p-8 rounded-3xl border border-pink-500 max-w-2xl w-full" onClick={e => e.stopPropagation()}>
              <h3 className="text-pink-400 font-black mb-4 uppercase">Mô phỏng 3D AI</h3>
              <p className="text-slate-400 italic text-sm">Đang tải không gian 3D trực quan...</p>
              <button onClick={() => setActiveMedia(null)} className="mt-6 w-full py-3 bg-slate-800 rounded-xl font-bold">Đóng</button>
           </div>
        </div>
      )}
    </div>
  );
}
