import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Target, Mail, BellRing, ShieldAlert, CheckCircle2, Loader2, Zap, Lightbulb, Activity } from 'lucide-react';
import { ChemRadarChart } from '../utils';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function MasteryDashboard({ goBack, progress, shards: propShards }) {
    const [isSending, setIsSending] = useState(false);
    const [sendStatus, setSendStatus] = useState(null);
    const [firebaseProgress, setFirebaseProgress] = useState(progress || null);
    const [loading, setLoading] = useState(!progress);

    useEffect(() => {
        if (progress) {
            setFirebaseProgress(progress);
            setLoading(false);
            return;
        }
        const fetchProgress = async () => {
            if (auth.currentUser) {
                try {
                    const docRef = doc(db, 'users', auth.currentUser.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists() && docSnap.data().progress) {
                        setFirebaseProgress(docSnap.data().progress);
                    } else {
                        setFirebaseProgress({ 1: {}, 2: {}, 3: {} });
                    }
                } catch (error) {
                    console.error("Lỗi lấy dữ liệu Mastery:", error);
                }
            }
            setLoading(false);
        };
        fetchProgress();
    }, []);

    const calculateSkills = () => {
        const p = firebaseProgress || { 1: {}, 2: {}, 3: {} };
        return [
            { name: "Nhận biết danh pháp", score: p[1]?.gate1 || 0 },
            { name: "Viết phương trình", score: p[1]?.gate2 || 0 },
            { name: "Tính toán Mol", score: p[1]?.gate3 || 0 },
            { name: "Cấu tạo hạt nhân", score: p[2]?.gate1 || 0 },
            { name: "Vỏ nguyên tử", score: p[2]?.gate2 || 0 },
            { name: "Tính toán Đồng vị", score: p[2]?.gate3 || 0 },
            { name: "Cấu hình Electron", score: p[3]?.gate1 || 0 },
            { name: "Sự phân bố Orbital", score: p[3]?.gate2 || 0 }
        ].map(skill => ({
            ...skill,
            percentage: Math.min(100, Math.round((skill.score / 10) * 100))
        }));
    };

    const handleSendReminder = async () => {
        setIsSending(true);
        setSendStatus(null);
        try {
            const user = auth.currentUser;
            const userName = user.displayName || user.email.split('@')[0];
            const appUrl = window.location.origin;
            const url = 'http://localhost:5000/api/send-email';
            
            const htmlContent = `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background-color: #0f172a; color: #f8fafc; text-align: center; border-radius: 20px;">
                    <div style="background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); padding: 30px; border-radius: 15px; margin-bottom: 20px;">
                        <h1 style="margin: 0; font-size: 28px; color: #fff;">⏰ LỆNH TRIỆU TẬP GIẢ KIM THUẬT</h1>
                    </div>
                    <p style="font-size: 18px; line-height: 1.6;">Chào <strong>\${userName}</strong>,</p>
                    <p style="font-size: 16px; color: #94a3b8;">Lò phản ứng tại SmartChem đang nguội dần! Các nguyên tố đang chờ sự kết hợp của bạn để tạo ra những siêu phân tử mới.</p>
                    <div style="margin: 30px 0;">
                        <a href="\${appUrl}" style="background-color: #f59e0b; color: #000; padding: 15px 35px; border-radius: 10px; text-decoration: none; font-weight: bold; font-size: 18px; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);">QUAY LẠI PHÒNG LAB NGAY</a>
                    </div>
                    <p style="font-style: italic; color: #64748b;">"Kiến thức là vũ khí, thực hành là kỹ năng."</p>
                </div>
            `;

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    to: user.email, 
                    subject: '🔥 [SmartChem] Lệnh triệu tập: Tới giờ luyện Giả Kim rồi!', 
                    html: htmlContent 
                })
            });
            if (res.ok) setSendStatus({ type: 'success', text: `Đã phát lệnh triệu tập tới ${user.email}!` });
        } catch (err) {
            setSendStatus({ type: 'error', text: 'Thất bại khi kết nối trạm phát.' });
        }
        setIsSending(false);
    };

    const handleSendReport = async () => {
        setIsSending(true);
        setSendStatus(null);
        try {
            const user = auth.currentUser;
            const url = 'http://localhost:5000/api/send-email';
            const skills = calculateSkills();
            const mastered = skills.filter(s => s.percentage >= 70);
            const weak = skills.filter(s => s.percentage < 70);

            const masteredList = mastered.length > 0 ? mastered.map(s => `<li style="margin-bottom: 8px;">${s.name}</li>`).join('') : '<li style="color: #94a3b8;">Chưa có dữ liệu làm chủ.</li>';
            const weakList = weak.length > 0 ? weak.map(s => `<li style="margin-bottom: 8px;">${s.name}</li>`).join('') : '<li style="color: #94a3b8;">Không có điểm mù đáng kể!</li>';
            
            const adviceList = weak.map(s => `<li style="margin-bottom: 8px;">${skillAdvice[s.name]?.advice || 'Hãy tiếp tục luyện tập.'}</li>`).join('');

            const htmlContent = `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background-color: #0f172a; color: #f8fafc; border-radius: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #f59e0b; margin: 0; font-size: 24px; text-transform: uppercase;">📊 HỒ SƠ NĂNG LỰC HÓA HỌC</h1>
                        <hr style="border: 0; border-top: 1px dashed #334155; margin: 20px 0;">
                    </div>
                    
                    <p style="font-size: 14px;">Kính chào <strong style="color: #3b82f6;">${user.email}</strong>,</p>
                    <p style="font-size: 14px; color: #94a3b8; margin-bottom: 30px;">Hệ thống AI SmartChem đã phân tích thao tác của bạn và đưa ra chẩn đoán năng lực như sau:</p>

                    <!-- LÀM CHỦ -->
                    <div style="background-color: #064e3b; border: 1px solid #059669; border-radius: 15px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(6, 78, 59, 0.4);">
                        <h3 style="color: #34d399; margin-top: 0; display: flex; align-items: center; gap: 10px; font-size: 16px;">✅ Kỹ năng đã làm chủ</h3>
                        <ul style="color: #ecfdf5; font-size: 14px; padding-left: 20px; margin: 10px 0 0 0;">
                            ${masteredList}
                        </ul>
                    </div>

                    <!-- ĐIỂM MÙ -->
                    <div style="background-color: #7f1d1d; border: 1px solid #dc2626; border-radius: 15px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(127, 29, 29, 0.4);">
                        <h3 style="color: #f87171; margin-top: 0; display: flex; align-items: center; gap: 10px; font-size: 16px;">⚠️ Điểm mù cần khắc phục (Hạn chế)</h3>
                        <ul style="color: #fef2f2; font-size: 14px; padding-left: 20px; margin: 10px 0 0 0;">
                            ${weakList}
                        </ul>
                    </div>

                    <!-- LỘ TRÌNH -->
                    <div style="background-color: #1e3a8a; border: 1px solid #2563eb; border-radius: 15px; padding: 20px; margin-bottom: 30px; box-shadow: 0 4px 10px rgba(30, 58, 138, 0.4);">
                        <h3 style="color: #60a5fa; margin-top: 0; display: flex; align-items: center; gap: 10px; font-size: 16px;">💡 Lộ trình nâng cấp</h3>
                        <ul style="color: #eff6ff; font-size: 14px; padding-left: 20px; margin: 10px 0 0 0;">
                            ${adviceList || '<li style="color: #94a3b8;">Bạn đang đi đúng hướng! Hãy duy trì phong độ.</li>'}
                        </ul>
                    </div>

                    <div style="text-align: center; border-top: 1px solid #1e293b; padding-top: 20px;">
                        <p style="font-style: italic; color: #64748b; font-size: 12px;">"Biết mình biết ta, trăm trận trăm thắng." 🍂</p>
                    </div>
                </div>
            `;

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    to: user.email, 
                    subject: '📊 [SmartChem] Báo cáo Năng lực & Lộ trình học tập cá nhân', 
                    html: htmlContent 
                })
            });
            if (res.ok) setSendStatus({ type: 'success', text: `Báo cáo năng lực đã được gửi về ${user.email}!` });
        } catch (err) {
            setSendStatus({ type: 'error', text: 'Lỗi server khi trích xuất dữ liệu.' });
        }
        setIsSending(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <Loader2 size={60} className="text-amber-500 animate-spin" />
            </div>
        );
    }

    const skills = calculateSkills();
    const skillAdvice = {
        "Nhận biết danh pháp": { lessonId: 1, advice: "Bạn cần xem lại cách gọi tên các hợp chất vô cơ cơ bản và quy tắc IUPAC. Tập trung vào các gốc axit phổ biến." },
        "Viết phương trình": { lessonId: 1, advice: "Luyện tập kỹ năng cân bằng phản ứng bằng phương pháp đại số hoặc bảo toàn electron. Chú ý điều kiện phản ứng." },
        "Tính toán Mol": { lessonId: 1, advice: "Luyện giải các bài tập chuyển đổi giữa m, n, V. Chú ý đơn vị và điều kiện tiêu chuẩn (24.79L ở 25°C)." },
        "Cấu tạo hạt nhân": { lessonId: 2, advice: "Ghi nhớ mối quan hệ giữa Proton (P), Neutron (N) và Số khối (A = P + N). Ôn lại khái niệm Đồng vị." },
        "Vỏ nguyên tử": { lessonId: 2, advice: "Nắm vững số lượng electron tối đa trên mỗi lớp (2n²) và các phân lớp s, p, d, f." },
        "Tính toán Đồng vị": { lessonId: 2, advice: "Luyện tập công thức tính nguyên tử khối trung bình. Chú ý các bài toán tìm % số nguyên tử của mỗi đồng vị." },
        "Cấu hình Electron": { lessonId: 3, advice: "Ghi nhớ dãy Klechkowski (1s 2s 2p...). Chú ý các trường hợp đặc biệt của Cr và Cu (bão hòa/bán bão hòa)." },
        "Sự phân bố Orbital": { lessonId: 3, advice: "Hiểu quy tắc Hund về việc phân bố electron vào các ô orbital để đạt trạng thái năng lượng thấp nhất." }
    };
    const badSkills = skills.filter(s => s.percentage < 70);

    return (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="pt-24 px-6 max-w-5xl mx-auto min-h-screen pb-20">
            <div className="bg-slate-900 border border-amber-500/50 rounded-[3rem] p-8 md:p-12 text-center shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none"></div>
                <button onClick={goBack} className="absolute top-8 left-8 text-slate-500 font-bold hover:text-white uppercase text-sm tracking-widest transition-colors z-10">Trở về</button>
                
                <Target size={64} className="mx-auto text-amber-400 mb-6 relative z-10" />
                <h2 className="text-4xl md:text-5xl font-black text-white mb-4 uppercase tracking-wider relative z-10">Hồ Sơ Năng Lực</h2>
                <p className="text-slate-400 text-lg mb-8 relative z-10 font-medium">Phân tích chuyên sâu từ AI dựa trên lịch sử học tập của bạn.</p>

                {/* Radar Chart Section */}
                <div className="mb-12 bg-slate-950/40 border border-slate-800 rounded-[2rem] p-6 relative z-10 flex flex-col md:flex-row items-center justify-around gap-8">
                    <div className="w-full md:w-1/2">
                        <ChemRadarChart data={skills.map(s => ({
                            subject: s.name.split(' ').slice(-1)[0], // Lấy từ cuối cùng cho gọn
                            value: s.percentage
                        }))} size={280} />
                    </div>
                    <div className="w-full md:w-1/2 text-left space-y-4">
                        <div className="flex items-center gap-3 text-cyan-400 font-black uppercase text-xs tracking-[0.2em]">
                            <Activity size={18} /> Phân tích đa chiều
                        </div>
                        <h4 className="text-2xl font-black text-white uppercase leading-tight">Biểu đồ hình nhện <br/> năng lực thực tế</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Mỗi đỉnh của biểu đồ đại diện cho một mảng kiến thức trọng tâm. 
                            Diện tích vùng màu xanh càng rộng thể hiện sự thông thạo toàn diện của bạn.
                        </p>
                        <div className="pt-4 border-t border-slate-800 flex gap-4">
                            <div className="flex-1">
                                <div className="text-2xl font-black text-amber-500">{skills.filter(s => s.percentage >= 70).length}</div>
                                <div className="text-[9px] text-slate-500 font-bold uppercase">Làm chủ</div>
                            </div>
                            <div className="flex-1 border-x border-slate-800 px-4">
                                <div className="text-2xl font-black text-red-500">{skills.filter(s => s.percentage < 70).length}</div>
                                <div className="text-[9px] text-slate-500 font-bold uppercase">Cần cố gắng</div>
                            </div>
                            <div className="flex-1">
                                <div className="text-2xl font-black text-white">{Math.round(skills.reduce((a, b) => a + b.percentage, 0) / skills.length)}%</div>
                                <div className="text-[9px] text-slate-500 font-bold uppercase">Trung bình</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12 text-left relative z-10">
                    {skills.map((skill, index) => {
                        const isWeak = skill.percentage < 70;
                        return (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                key={index} 
                                className={`p-5 rounded-2xl border-2 flex flex-col justify-center transition-all \${isWeak ? 'bg-red-950/40 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'bg-slate-800/50 border-slate-700 hover:border-emerald-500/50'}`}
                            >
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-4">
                                        {isWeak ? <ShieldAlert className="text-red-400" size={28} /> : <CheckCircle2 className="text-emerald-400" size={28} />}
                                        <span className={`font-bold text-lg uppercase tracking-wider \${isWeak ? 'text-red-300' : 'text-slate-300'}`}>{skill.name}</span>
                                    </div>
                                    <div className={`font-black text-2xl flex items-center gap-1 \${isWeak ? 'text-red-400' : 'text-emerald-400'}`}>
                                        {skill.percentage}%
                                    </div>
                                </div>
                                {isWeak && (
                                    <div className="mt-3 text-sm text-red-300 italic flex items-start gap-2 border-t border-red-500/30 pt-3">
                                        <Zap size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                        <span>AI đề xuất: <strong>Cần tập trung ôn luyện {skill.name}</strong></span>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>

                <div className="mt-8 mb-12 p-8 bg-slate-950/50 border-2 border-indigo-500/30 rounded-[2.5rem] text-left relative z-10 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full"></div>
                    <h3 className="text-2xl font-black text-indigo-400 mb-6 uppercase flex items-center gap-3">
                        <Lightbulb size={28} /> Lộ trình nâng cấp (Cần học như thế nào?)
                    </h3>
                    
                    <div className="space-y-6">
                        {badSkills.length > 0 ? (
                            badSkills.map((skill, i) => (
                                <div key={i} className="flex gap-4 group">
                                    <div className="w-10 h-10 bg-red-900/30 rounded-xl flex items-center justify-center text-red-400 font-black flex-shrink-0 border border-red-500/20 group-hover:scale-110 transition-transform">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-white uppercase text-sm mb-1">{skill.name}</h4>
                                        <p className="text-slate-400 text-sm leading-relaxed mb-2">{skillAdvice[skill.name]?.advice}</p>
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-900/30 text-indigo-400 text-[10px] font-black rounded-lg border border-indigo-500/20 uppercase tracking-tighter">
                                            TRỌNG TÂM: BÀI {skillAdvice[skill.name]?.lessonId} - {skill.name}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-6">
                                <CheckCircle2 size={48} className="text-emerald-400 mx-auto mb-4" />
                                <h4 className="text-xl font-black text-emerald-400 uppercase mb-2">Trạng thái: Hoàn hảo</h4>
                                <p className="text-slate-400">Bạn đã nắm vững các kiến thức trọng tâm. Hãy tiếp tục duy trì và thử thách bản thân ở các bài tập nâng cao hơn!</p>
                            </div>
                        )}
                    </div>
                </div>

                {sendStatus && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`mb-8 p-4 rounded-xl font-bold ${sendStatus.type === 'success' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/50' : 'bg-red-900/40 text-red-400 border border-red-500/50'}`}>
                        {sendStatus.text}
                    </motion.div>
                )}

                <div className="flex flex-col md:flex-row gap-6 max-w-3xl mx-auto relative z-10">
                    <button onClick={handleSendReminder} disabled={isSending} className="flex-1 py-5 bg-slate-800 border-2 border-indigo-500 text-indigo-400 font-black rounded-2xl hover:bg-indigo-900/50 transition-all uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg">
                        <BellRing size={24} /> {isSending ? 'ĐANG PHÁT LỆNH...' : 'TRIỆU TẬP PHÒNG LAB'}
                    </button>
                    <button onClick={handleSendReport} disabled={isSending} className="flex-1 py-5 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-black rounded-2xl hover:from-amber-500 transition-all uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl">
                        <Mail size={24} /> {isSending ? 'ĐANG PHÂN TÍCH...' : 'GỬI BÁO CÁO NĂNG LỰC'}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
