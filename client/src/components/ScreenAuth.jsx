import React, { useState } from 'react';
import { Zap } from 'lucide-react';
import { auth, db, googleProvider } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { playSound } from '../utils';

export default function ScreenAuth({ setPlayerName, navigateTo }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const initUserDoc = async (user) => {
    try {
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        await setDoc(docRef, {
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          shards: 50,
          progress: { 1: { gate1: 0, gate2: 0, gate3: 0 }, 2: { gate1: 0, gate2: 0, gate3: 0 }, 3: { gate1: 0, gate2: 0, gate3: 0 } }
        });
      }
    } catch (err) {
      console.error("Lỗi khởi tạo dữ liệu người dùng:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setErrorMsg('');
    try {
      // Thử tạo tài khoản trước
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await initUserDoc(userCredential.user);
      playSound('success');
      setPlayerName(userCredential.user.displayName || userCredential.user.email.split('@')[0]);
      navigateTo(1);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        // Tài khoản đã tồn tại, thử đăng nhập
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          await initUserDoc(userCredential.user);
          playSound('success');
          setPlayerName(userCredential.user.displayName || userCredential.user.email.split('@')[0]);
          navigateTo(1);
        } catch (loginErr) {
          playSound('fail');
          setErrorMsg('Sai mật khẩu hoặc thông tin đăng nhập!');
        }
      } else if (err.code === 'auth/weak-password') {
        playSound('fail');
        setErrorMsg('Mật khẩu quá yếu (cần ít nhất 6 ký tự).');
      } else if (err.code === 'auth/invalid-email') {
        playSound('fail');
        setErrorMsg('Email không hợp lệ.');
      } else {
        playSound('fail');
        setErrorMsg('Đã có lỗi xảy ra: ' + err.message);
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await initUserDoc(result.user);
      playSound('success');
      setPlayerName(result.user.displayName || result.user.email.split('@')[0]);
      navigateTo(1);
    } catch (err) {
      playSound('fail');
      setErrorMsg('Đăng nhập Google thất bại: ' + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="h-screen flex items-center justify-center bg-slate-950 px-6">
      <div className="bg-slate-900/50 p-12 rounded-[3rem] border border-cyan-500/30 shadow-2xl text-center max-w-md w-full backdrop-blur-xl">
        <Zap size={96} className="text-cyan-400 animate-pulse mx-auto mb-8" />
        <h1 className="text-5xl font-black mb-2 text-white tracking-tighter">CHEM<span className="text-cyan-500">QUEST</span></h1>
        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-8">Giải mã thế giới hóa học</p>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-900/30 border border-red-500/50 rounded-xl text-red-400 text-sm font-bold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl px-6 py-4 outline-none text-cyan-400 text-center text-lg font-black focus:border-cyan-500 transition-all placeholder:text-slate-700" placeholder="EMAIL" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl px-6 py-4 outline-none text-cyan-400 text-center text-lg font-black focus:border-cyan-500 transition-all placeholder:text-slate-700" placeholder="MẬT KHẨU" />
          <button type="submit" disabled={loading} className="w-full py-5 mt-2 bg-cyan-600 text-slate-950 font-black rounded-2xl hover:bg-cyan-400 transition-all shadow-lg text-lg disabled:opacity-50 uppercase tracking-widest">
            {loading ? 'ĐANG KẾT NỐI...' : 'KHỞI ĐỘNG'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-4">
          <div className="h-px bg-slate-800 flex-1"></div>
          <span className="text-slate-500 text-sm font-bold uppercase">HOẶC</span>
          <div className="h-px bg-slate-800 flex-1"></div>
        </div>

        <button 
          onClick={handleGoogleLogin} 
          disabled={loading} 
          className="w-full py-4 mt-6 bg-slate-800 text-white font-black rounded-2xl hover:bg-slate-700 border border-slate-700 transition-all shadow-lg text-md disabled:opacity-50 flex items-center justify-center gap-3"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          ĐĂNG NHẬP BẰNG GOOGLE
        </button>
      </div>
    </div>
  );
}
