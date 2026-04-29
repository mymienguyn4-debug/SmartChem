import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Download, Users, AlertTriangle, ArrowLeft, Loader2, Database } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

export default function ScreenAdmin({ goBack }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'users'));
        const data = [];
        querySnapshot.forEach((doc) => {
          data.push({ id: doc.id, ...doc.data() });
        });
        setStudents(data);
      } catch (error) {
        console.error("Lỗi lấy danh sách học sinh:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleExportCSV = () => {
    window.open('http://localhost:5000/api/export-students', '_blank');
  };

  const calculateWeaknesses = () => {
    if (students.length === 0) return { weakMol: 0 };
    
    let weakMolCount = 0;
    
    students.forEach(s => {
      const p = s.progress || {};
      const calcSkill = (score) => Math.min(100, Math.round(((score || 0) / 10) * 100));
      const molSkill = calcSkill(p[1]?.gate3);
      if (molSkill < 50) weakMolCount++;
    });

    return {
      weakMol: Math.round((weakMolCount / students.length) * 100)
    };
  };

  const stats = calculateWeaknesses();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 px-6 max-w-7xl mx-auto min-h-screen pb-20">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <button onClick={goBack} className="p-3 bg-slate-900 border border-slate-700 rounded-xl hover:bg-slate-800 transition-all text-slate-400 hover:text-white">
            <ArrowLeft size={24} />
          </button>
          <div className="h-12 w-2 bg-indigo-500 rounded-full"></div>
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
              <Shield className="text-indigo-500" /> Trạm Quản Trị
            </h2>
            <p className="text-slate-400 font-bold mt-1">Dữ liệu tuyệt mật dành cho Giáo viên</p>
          </div>
        </div>
        <button onClick={handleExportCSV} className="w-full md:w-auto flex items-center justify-center gap-3 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-all uppercase tracking-widest active:scale-95">
          <Download size={24} /> TRÍCH XUẤT EXCEL
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl flex items-center gap-5 relative overflow-hidden group hover:border-indigo-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform"><Users size={100} /></div>
          <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center relative z-10"><Users size={32} /></div>
          <div className="relative z-10">
            <p className="text-slate-400 font-bold uppercase text-sm tracking-widest">Tổng Học Sinh</p>
            <p className="text-4xl font-black text-white">{students.length}</p>
          </div>
        </div>
        
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl flex items-center gap-5 relative overflow-hidden group hover:border-red-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform"><AlertTriangle size={100} /></div>
          <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center relative z-10"><AlertTriangle size={32} /></div>
          <div className="relative z-10">
            <p className="text-slate-400 font-bold uppercase text-sm tracking-widest">Yếu Tính Toán Mol</p>
            <p className="text-4xl font-black text-red-400">{stats.weakMol}%</p>
          </div>
        </div>
        
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl flex items-center gap-5 relative overflow-hidden group hover:border-emerald-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform"><Database size={100} /></div>
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center relative z-10"><Database size={32} /></div>
          <div className="relative z-10">
            <p className="text-slate-400 font-bold uppercase text-sm tracking-widest">Trạng Thái Data</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">ĐỒNG BỘ</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
          <h3 className="text-xl font-black text-white uppercase tracking-widest">Danh Sách Học Viên</h3>
        </div>
        {loading ? (
          <div className="p-20 flex justify-center"><Loader2 size={40} className="text-indigo-500 animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-950 text-slate-500 font-black">
                <tr>
                  <th className="px-6 py-5">Tài Khoản</th>
                  <th className="px-6 py-5">Mảnh Năng Lượng</th>
                  <th className="px-6 py-5">Danh pháp</th>
                  <th className="px-6 py-5">Tính toán Mol</th>
                  <th className="px-6 py-5">Cấu hình Electron</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {students.map((student, i) => {
                  const p = student.progress || {};
                  const calcSkill = (score) => Math.min(100, Math.round(((score || 0) / 10) * 100));
                  return (
                    <tr key={i} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-5 font-bold text-white flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-lg shadow-inner border border-indigo-500/30">
                          {student.email ? student.email.charAt(0).toUpperCase() : '?'}
                        </div>
                        {student.email || 'Ẩn danh'}
                      </td>
                      <td className="px-6 py-5 font-black text-amber-400 text-lg">{student.shards || 0}</td>
                      <td className="px-6 py-5 font-bold">
                        <span className={calcSkill(p[1]?.gate1) < 50 ? 'text-red-400' : 'text-emerald-400'}>{calcSkill(p[1]?.gate1)}%</span>
                      </td>
                      <td className="px-6 py-5 font-bold">
                        <span className={calcSkill(p[1]?.gate3) < 50 ? 'text-red-400' : 'text-emerald-400'}>{calcSkill(p[1]?.gate3)}%</span>
                      </td>
                      <td className="px-6 py-5 font-bold">
                        <span className={calcSkill(p[3]?.gate1) < 50 ? 'text-red-400' : 'text-emerald-400'}>{calcSkill(p[3]?.gate1)}%</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
}
