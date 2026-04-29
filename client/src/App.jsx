import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, Play, BookOpen, Lock, Star, Award, Zap, Shield, Clock, CheckCircle2, ShieldAlert, Volume2, Rotate3d, Bot, Beaker, Trophy, Swords, FlaskConical, PieChart, Sparkles, Database, Target, Activity, Zap as EnergyIcon, Flame, Users, ScrollText, PenTool, Mail, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, db } from './firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import ScreenStoryMode from './components/ScreenStoryMode';
import ScreenWriting from './components/ScreenWriting';
import ScreenCoopLab from './components/ScreenCoopLab';
import MasteryDashboard from './components/MasteryDashboard';
import ScreenSkillShop from './components/ScreenSkillShop';
import ScreenLeaderboard from './components/ScreenLeaderboard';
import ScreenSDGPortfolio from './components/ScreenSDGPortfolio';
import GatekeeperModal from './components/GatekeeperModal';
import ScreenAdmin from './components/ScreenAdmin';
import ScreenDiary from './components/ScreenDiary';
import ScreenArena from './components/ScreenArena';
import ScreenCrafting from './components/ScreenCrafting';

import ScreenAuth from './components/ScreenAuth';
import ScreenDashboard from './components/ScreenDashboard';
import ScreenLessonHub from './components/ScreenLessonHub';
import UserProfile from './components/UserProfile';
import ScreenTheory from './components/ScreenTheory';
import ScreenGameMap from './components/ScreenGameMap';
import ScreenGamePlay from './components/ScreenGamePlay';
import { playSound, MOCK_DATA as UTILS_MOCK_DATA } from './utils.jsx';

// --- KHAI BÁO DỮ LIỆU MOCK (Dùng cho Radar và Dashboard) ---
const MOCK_DATA = {
  lessons: UTILS_MOCK_DATA?.lessons || [],
  radar: [
    { subject: 'Nhận biết', A: 120, fullMark: 150 },
    { subject: 'Thông hiểu', A: 98, fullMark: 150 },
    { subject: 'Vận dụng', A: 86, fullMark: 150 },
    { subject: 'Tính toán', A: 99, fullMark: 150 },
    { subject: 'Thực hành', A: 85, fullMark: 150 },
  ]
};

export default function App() {
  const [screen, setScreen] = useState(0);
  const [history, setHistory] = useState([]);
  const [playerName, setPlayerName] = useState('');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [currentGame, setCurrentGame] = useState(null);
  const [progress, setProgress] = useState({ 1: { gate1: 0, gate2: 0, gate3: 0 }, 2: { gate1: 0, gate2: 0, gate3: 0 }, 3: { gate1: 0, gate2: 0, gate3: 0 } });
  const [gatekeeperOpen, setGatekeeperOpen] = useState(false);
  const [blindSpots, setBlindSpots] = useState([]);
  const [pendingLesson, setPendingLesson] = useState(null);
  const [shards, setShards] = useState(50);
  const [stars, setStars] = useState(10);
  const [powerUps, setPowerUps] = useState({ fifty: 0, shield: 0, heal: 0, skip: 0 });
  const [inventory, setInventory] = useState({ H: 2, O: 1, Na: 1, Cl: 1 });
  const [discovered, setDiscovered] = useState([]);

  const getBlindSpotsForLesson = (prog, targetLessonId) => {
    const spots = [];
    if (targetLessonId > 1) {
      if ((prog[1]?.gate1 || 0) < 5) spots.push("Nhận biết danh pháp");
      if ((prog[1]?.gate2 || 0) < 5) spots.push("Viết phương trình");
      if ((prog[1]?.gate3 || 0) < 5) spots.push("Tính toán Mol");
    }
    if (targetLessonId > 2) {
      if ((prog[2]?.gate1 || 0) < 5) spots.push("Cấu tạo hạt nhân");
      if ((prog[2]?.gate2 || 0) < 5) spots.push("Vỏ nguyên tử");
      if ((prog[2]?.gate3 || 0) < 5) spots.push("Tính toán Đồng vị");
    }
    return spots;
  };

  const handleSelectLesson = (lesson) => {
    playSound('click');
    const spots = getBlindSpotsForLesson(progress, lesson.id);
    if (spots.length > 0) {
      setBlindSpots(spots);
      setPendingLesson(lesson);
      setGatekeeperOpen(true);
    } else {
      navigateTo(2, { lesson });
    }
  };

  const handleGatekeeperPass = () => {
    setGatekeeperOpen(false);
    if (pendingLesson) {
      playSound('success');
      navigateTo(2, { lesson: pendingLesson });
      setPendingLesson(null);
    }
  };

  const handleGatekeeperFail = () => {
    playSound('fail');
    setShards(s => Math.max(0, s - 10));
  };

  const updateStars = (val) => {
    setStars(prev => {
      const amount = typeof val === 'function' ? val(prev) - prev : val;
      const newTotal = Math.max(0, Number(prev) + Number(amount));
      if (auth.currentUser) {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(docRef, { stars: newTotal }, { merge: true }).catch(err => console.error(err));
      }
      return newTotal;
    });
  };

  const updateProgress = (gate, score) => {
    const lessonId = selectedLesson?.id || 1;
    setProgress(p => {
      const currentGateScore = p[lessonId]?.[`gate${gate}`] || 0;
      const newScore = Math.max(currentGateScore, score);
      const newProgress = { ...p, [lessonId]: { ...p[lessonId], [`gate${gate}`]: newScore } };
      if (auth.currentUser) {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(docRef, { progress: newProgress }, { merge: true }).catch(err => console.error(err));
      }
      return newProgress;
    });
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setPlayerName(user.displayName || user.email.split('@')[0]);
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.progress) setProgress(data.progress);
            if (data.shards !== undefined) setShards(data.shards);
            if (data.stars !== undefined) setStars(data.stars);
            if (data.inventory) setInventory(data.inventory);
            if (data.discovered) setDiscovered(data.discovered);
          }
        } catch (err) { console.error("Lỗi lấy dữ liệu user:", err); }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (auth.currentUser) {
      const docRef = doc(db, 'users', auth.currentUser.uid);
      setDoc(docRef, { shards, stars, inventory, discovered }, { merge: true }).catch(err => console.error("Lỗi lưu dữ liệu:", err));
    }
  }, [shards, stars, inventory, discovered]);

  const navigateTo = (newScreen, params = {}) => {
    if (newScreen === 5) setCurrentGame(params.gate);
    if (params.lesson) setSelectedLesson(params.lesson);
    setHistory(prev => [...prev, screen]);
    setScreen(newScreen);
  };

  const goBack = () => {
    if (history.length > 0) {
      setScreen(history[history.length - 1]);
      setHistory(prev => prev.slice(0, -1));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans relative overflow-x-hidden">
      {screen !== 0 && screen !== 5 && (
        <button onClick={() => { playSound('click'); goBack(); }} className="absolute top-6 left-6 z-50 flex items-center gap-2 px-5 py-2 bg-slate-900/80 backdrop-blur-md border border-slate-700 text-slate-300 rounded-xl hover:text-white transition-all shadow-xl">
          <ArrowLeft size={20} /> <span className="font-black text-xs uppercase tracking-widest">Back</span>
        </button>
      )}
      <GatekeeperModal isOpen={gatekeeperOpen} blindSpots={blindSpots} onPass={handleGatekeeperPass} onFail={handleGatekeeperFail} onClose={() => setGatekeeperOpen(false)} />
      <AnimatePresence mode="wait">
        {(() => {
          switch (screen) {
            case 0: return <motion.div key="auth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ScreenAuth setPlayerName={setPlayerName} navigateTo={navigateTo} /></motion.div>;
            case 1: return <motion.div key="dash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ScreenDashboard navigateTo={navigateTo} onSelectLesson={handleSelectLesson} data={MOCK_DATA.lessons} discovered={discovered} shards={shards} /></motion.div>;
            case 2: return <motion.div key="hub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ScreenLessonHub navigateTo={navigateTo} lesson={selectedLesson} /></motion.div>;
            case 3: return <motion.div key="theory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ScreenTheory navigateTo={navigateTo} lesson={selectedLesson} /></motion.div>;
            case 4: return <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ScreenGameMap navigateTo={navigateTo} lesson={selectedLesson} progress={progress[selectedLesson?.id || 1]} powerUps={powerUps} setPowerUps={setPowerUps} /></motion.div>;
            case 'sandbox': return <ScreenCrafting goBack={() => setScreen(1)} inventory={inventory} setInventory={setInventory} shards={shards} setShards={setShards} discovered={discovered} setDiscovered={setDiscovered} playSound={playSound} />;
            case 'writing': return <ScreenWriting goBack={() => setScreen(1)} addShards={(amount) => setShards(s => s + amount)} />;
            case 'arena': return <ScreenArena goBack={() => setScreen(1)} playSound={playSound} addStars={updateStars} playerName={playerName} />;
            case 'diary': return <ScreenDiary goBack={() => setScreen(1)} discovered={discovered} />;
            case 'mastery': return <motion.div key="mastery" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><MasteryDashboard goBack={goBack} discovered={discovered} shards={shards} progress={progress} /></motion.div>;
            case 'coop': return <ScreenCoopLab goBack={goBack} playerName={playerName} />;
            case 'skillshop': return <ScreenSkillShop goBack={goBack} shards={shards} setShards={setShards} stars={stars} setStars={updateStars} powerUps={powerUps} setPowerUps={setPowerUps} />;
            case 'leaderboard': return <ScreenLeaderboard goBack={() => setScreen(1)} />;
            case 'sdg': return <ScreenSDGPortfolio goBack={goBack} shards={shards} setShards={setShards} />;
            case 'story': return <ScreenStoryMode setScreen={setScreen} progress={progress} setShards={setShards} />;
            case 'profile': return <UserProfile goBack={goBack} />;
            case 'admin': return <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ScreenAdmin goBack={goBack} /></motion.div>;
            case 5: return (
              <motion.div key="gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ScreenGamePlay 
                  goBack={goBack} 
                  lesson={selectedLesson} 
                  gate={currentGame} 
                  addShards={(amount) => setShards(s => s + amount)} 
                  addStars={updateStars}
                  updateProgress={updateProgress} 
                  powerUps={powerUps} 
                  setPowerUps={setPowerUps} 
                />
              </motion.div>
            );
            default: return <ScreenDashboard setScreen={setScreen} navigateTo={handleSelectLesson} data={MOCK_DATA.lessons} discovered={discovered} shards={shards} />;
          }
        })()}
      </AnimatePresence>
    </div>
  );
}