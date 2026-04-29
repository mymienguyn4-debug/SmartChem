import React, { useState, useEffect } from 'react';
import { Star, Shield, Clock, CheckCircle2, ShieldAlert, Bot, Activity, Zap as EnergyIcon, BookOpen, Heart, Percent, X } from 'lucide-react';
import { playSound, ChemRadarChart } from '../utils';

export default function ScreenGamePlay({ goBack, lesson, gate, updateProgress, addShards, addStars, powerUps, setPowerUps }) {
  const data = lesson.gameData[`gate${gate}`];
  const GATE_CONFIG = {
    1: { time: 20, title: "ATOMIC STEPS", type: "branch" },
    2: { time: 40, title: "MOLECULAR BOND", type: "switch" },
    3: { time: 60, title: "FINAL SUBSTANCE", type: "input" }
  };

  const [qIdx, setQIdx] = useState(0);
  const [levelType, setLevelType] = useState('main');
  const [health, setHealth] = useState(3);
  const [stars, setStars] = useState(0);
  const [timer, setTimer] = useState(GATE_CONFIG[gate].time);
  const [gameState, setGameState] = useState('playing');
  const [feedback, setFeedback] = useState(null);
  const [answers, setAnswers] = useState([null, null, null, null]);
  const [inputVal, setInputVal] = useState("");

  const [hiddenOptions, setHiddenOptions] = useState([]);
  const [activeShield, setActiveShield] = useState(false);

  const [stats, setStats] = useState({ theory: 0, calc: 0, ident: 0, speed: 0, acc: 0 });
  const [wrongLog, setWrongLog] = useState([]);
  const [correctLog, setCorrectLog] = useState([]);
  const [earnedShards, setEarnedShards] = useState(0);

  const qData = gate === 1 ? data[qIdx]?.[levelType] : data[qIdx];

  const useFiftyFifty = () => {
    if (powerUps.fifty > 0 && gate === 1 && hiddenOptions.length === 0) {
      setPowerUps(p => ({ ...p, fifty: p.fifty - 1 }));
      const wrongIndices = qData.options
        .map((_, i) => i)
        .filter(i => i !== qData.ans);
      const toHide = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);
      setHiddenOptions(toHide);
      playSound('click');
    }
  };

  const useHeal = () => {
    if (powerUps.heal > 0 && health < 3) {
      setPowerUps(p => ({ ...p, heal: p.heal - 1 }));
      setHealth(3);
      playSound('success');
    }
  };

  const useShield = () => {
    if (powerUps.shield > 0 && !activeShield) {
      setPowerUps(p => ({ ...p, shield: p.shield - 1 }));
      setActiveShield(true);
      playSound('success');
    }
  };

  useEffect(() => {
    let interval;
    if (gameState === 'playing' && !feedback && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0 && !feedback && gameState === 'playing') {
      handleAction(null, true);
    }
    return () => clearInterval(interval);
  }, [timer, gameState, feedback]);

  const calculateRadarStats = (finalStars, timeSaved, healthLeft, wLog, cLog) => {
    const getTagStats = (tag) => {
      const wrong = wLog.filter(l => l.tag === tag).length;
      const correct = cLog.filter(t => t === tag).length;
      const total = wrong + correct;
      if (total === 0) return 50; // Base score
      return (correct / total) * 100;
    };

    return {
      theory: getTagStats('ly-thuyet'),
      calc: getTagStats('tinh-toan'),
      ident: getTagStats('nhan-dien'),
      speed: Math.min(100, (timeSaved / (data.length * GATE_CONFIG[gate].time)) * 100 * 2),
      acc: (healthLeft / 3) * 100
    };
  };

  const handleAction = (val, isTimeout = false) => {
    let isCorrect = false;
    let earnedStar = 0;
    let correctCount = 0;

    if (gate === 1) {
      isCorrect = !isTimeout && val === qData.ans;
      if (isCorrect) {
        if (levelType === 'main') earnedStar = 1;
        else earnedStar = 0.5;
        setCorrectLog(prev => [...prev, qData.tag || 'ly-thuyet']);
      }
    } else if (gate === 2) {
      if (!isTimeout && val) {
        val.forEach((ans, idx) => {
          if (ans === qData.ans[idx]) correctCount++;
        });
        earnedStar = correctCount * 0.25;
        isCorrect = correctCount > 0;
        if (isCorrect) setCorrectLog(prev => [...prev, qData.tag || 'nhan-dien']);
      } else {
        isCorrect = false;
        earnedStar = 0;
      }
    } else if (gate === 3) {
      const cleanInput = inputVal.trim().toLowerCase().replace(/\s/g, "");
      const cleanAns = qData.ans.toLowerCase().replace(/\s/g, "");
      isCorrect = !isTimeout && cleanInput === cleanAns;
      if (isCorrect) {
        earnedStar = 1;
        setCorrectLog(prev => [...prev, qData.tag || 'tinh-toan']);
      } else {
        earnedStar = 0;
      }
    }

    if (isCorrect) {
      playSound('success');
      setFeedback({ isC: true, msg: gate === 2 ? `ĐÚNG ${correctCount}/4 Ý!` : "CHÍNH XÁC!", exp: qData.exp, earned: earnedStar, userAns: val });
    } else {
      if (activeShield) {
        setActiveShield(false);
        playSound('success');
        setFeedback({ isC: false, msg: "KHIÊN ĐÃ ĐỠ ĐÒN!", exp: "Rất may mắn, lá chắn hộ thân đã giúp bạn thoát khỏi một lần bị trừ máu.", isDead: false, userAns: val });
        return;
      }
      playSound('fail');
      const newHealth = health - 1;
      setHealth(newHealth);
      setWrongLog(prev => [...prev, { q: gate === 2 ? "Xác định Đúng/Sai" : qData.q, tag: qData.tag || 'ly-thuyet' }]);
      setFeedback({
        isC: false,
        msg: isTimeout ? "HẾT GIỜ!" : (gate === 2 ? "SAI TOÀN BỘ!" : "PHẢN ỨNG THẤT BẠI!"),
        exp: qData.exp,
        isDead: newHealth <= 0,
        userAns: val
      });
    }
  };

  const triggerGameOver = (win, finalStars) => {
    setGameState(win ? 'won' : 'over');
    const radarStats = calculateRadarStats(finalStars, timer, health, wrongLog, correctLog);
    setStats(radarStats);
    const shardsCalc = win ? Math.floor(finalStars * 10) + 20 : 5;
    setEarnedShards(shardsCalc);
    addShards(shardsCalc);
    addStars(finalStars);
    updateProgress(gate, finalStars);
    const currentRecord = JSON.parse(localStorage.getItem('ghost_record')) || { progress: 0 };
    if (win && finalStars > (currentRecord.stars || 0)) {
      localStorage.setItem('ghost_record', JSON.stringify({ stars: finalStars, speed: radarStats.speed, time: new Date().getTime() }));
    }
  }

  const handleNext = () => {
    setHiddenOptions([]);
    if (feedback.isDead) {
      triggerGameOver(false, stars);
      return;
    }
    if (feedback.isC || feedback.msg === "KHIÊN ĐÃ ĐỠ ĐÒN!") {
      const newStars = stars + (feedback.earned || 0);
      setStars(newStars);
      if (qIdx + 1 < data.length) {
        setQIdx(qIdx + 1);
        setLevelType('main');
        setTimer(GATE_CONFIG[gate].time);
        setFeedback(null);
        setAnswers([null, null, null, null]);
        setInputVal("");
        if (gate === 1) setHealth(3);
      } else {
        playSound('victory');
        triggerGameOver(true, newStars);
      }
    } else {
      if (gate === 1) {
        if (levelType === 'main') setLevelType('sub1');
        else if (levelType === 'sub1') setLevelType('sub2');
        else {
          if (qIdx + 1 < data.length) {
            setQIdx(qIdx + 1);
            setLevelType('main');
            setHealth(3);
          } else {
            triggerGameOver(true, stars);
          }
        }
        setTimer(GATE_CONFIG[gate].time);
        setFeedback(null);
      } else {
        if (qIdx + 1 < data.length) {
          setQIdx(qIdx + 1);
          setTimer(GATE_CONFIG[gate].time);
          setFeedback(null);
          setAnswers([null, null, null, null]);
          setInputVal("");
        } else {
          triggerGameOver(true, stars);
        }
      }
    }
  };

  if (gameState !== 'playing') {
    return (
      <div className="h-screen flex items-center justify-center p-6 bg-slate-950 overflow-y-auto">
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-700 w-full max-w-4xl shadow-2xl mt-20 mb-10">
          <div className="text-center mb-8">
            <h2 className="text-cyan-400 font-black tracking-[0.3em] uppercase text-sm mb-2"><Activity className="inline mr-2" /> Chem-Analysis Report</h2>
            <h3 className={`text-4xl font-black ${gameState === 'won' ? 'text-white' : 'text-red-500'}`}>
              {gameState === 'won' ? 'TỔNG KẾT NHIỆM VỤ' : 'THỬ THÁCH THẤT BẠI'}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col items-center">
              <h4 className="text-slate-400 font-bold mb-4 uppercase text-xs">Biểu đồ Năng lực</h4>
              <ChemRadarChart stats={stats} />
            </div>
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4 text-yellow-400 font-black text-xl">
                  <Star size={24} fill="currentColor" /> {stars.toFixed(1)} SAO
                </div>
                <h4 className="text-slate-400 font-bold mb-3 uppercase text-xs">Phân tích Điểm mù</h4>
                {wrongLog.length === 0 ? (
                  <div className="p-4 bg-emerald-900/30 border border-emerald-500/30 rounded-xl">
                    <p className="text-emerald-400 text-sm font-medium"><CheckCircle2 className="inline mr-2" size={16} /> Tuyệt vời! Bạn không có lỗ hổng kiến thức nào trong phiên này.</p>
                  </div>
                ) : (
                  <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-xl space-y-3">
                    <p className="text-red-400 text-sm font-bold flex items-start gap-2">
                      <ShieldAlert className="shrink-0 mt-0.5" size={16} />
                      <span>⚠️ Cảnh báo: Bạn đã sai {wrongLog.length} lần, chủ yếu ở phần <span className="uppercase text-white">[{wrongLog[0]?.tag}]</span>.</span>
                    </p>
                    <p className="text-yellow-400 text-sm italic border-t border-red-800/50 pt-2">
                      💡 Gợi ý của Chem-Bot: "Hãy xem lại Dữ liệu lý thuyết mục Cấu trúc hạt nhân."
                    </p>
                  </div>
                )}
              </div>
              <div className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 border border-blue-500/30 rounded-2xl p-6 flex justify-between items-center">
                <div>
                  <h4 className="text-blue-400 font-bold uppercase text-xs mb-1">Chiến lợi phẩm</h4>
                  <p className="text-white font-black text-2xl">+{earnedShards} Mảnh</p>
                </div>
                <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                  <EnergyIcon size={28} />
                </div>
              </div>
            </div>
          </div>
          <button onClick={() => { playSound('click'); goBack(); }} className="w-full bg-cyan-600 py-4 font-black text-xl rounded-xl text-slate-900 hover:bg-cyan-500 transition-all shadow-lg shadow-cyan-600/20 uppercase tracking-widest">TRỞ VỀ BẢN ĐỒ</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen pt-20 px-4 max-w-2xl mx-auto flex flex-col overflow-y-auto scrollbar-hide pb-10 relative">
      <button 
        onClick={() => { playSound('click'); goBack(); }} 
        className="absolute top-6 left-4 p-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-400 hover:text-white hover:border-red-500/50 transition-all z-[60]"
        title="Bỏ cuộc"
      >
        <X size={24} />
      </button>

      <div className="flex justify-between items-center mb-6 pl-14">
        <div className="flex gap-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 ${i < health ? 'border-red-500 bg-red-500/20 text-red-500' : 'border-slate-800 text-slate-800'}`}>
              <Shield size={18} fill={i < health ? "currentColor" : "none"} />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 px-5 py-2 bg-slate-900 border border-slate-700 rounded-2xl shadow-inner">
          <Clock size={20} className={timer < 10 ? "text-red-500 animate-pulse" : "text-cyan-400"} />
          <span className={`font-mono font-bold text-2xl ${timer < 10 ? 'text-red-500' : 'text-white'}`}>{timer}s</span>
        </div>
        <div className="text-yellow-400 font-black text-xl flex items-center gap-2">
          {stars.toFixed(1)} <Star size={20} fill="currentColor" />
        </div>
      </div>
      <div className="flex-1">
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 h-1 bg-cyan-500 transition-all duration-1000" style={{ width: `${(timer / GATE_CONFIG[gate].time) * 100}%` }}></div>
          <span className="text-xs font-black text-cyan-500 uppercase tracking-widest mb-3 block">
            CÂU {qIdx + 1}/{data.length} — {levelType === 'main' ? 'CÂU CHÍNH' : `CÂU PHỤ ${levelType.slice(-1)}`}
          </span>
          <h2 className="text-2xl font-bold text-white leading-tight">
            {gate === 2 ? (qData.q || "Hãy xác định các ý sau là Đúng hay Sai:") : qData.q}
          </h2>
        </div>
        <div className="space-y-4">
          {gate === 1 && qData.options.map((o, i) => (
            <button 
                key={i} 
                onClick={() => handleAction(i)} 
                disabled={hiddenOptions.includes(i)}
                className={`w-full bg-slate-900 p-5 rounded-2xl text-left border-2 border-slate-800 hover:border-cyan-500 group transition-all
                    ${hiddenOptions.includes(i) ? 'opacity-20 cursor-not-allowed scale-95 grayscale' : ''}
                `}
            >
              <span className="inline-block w-10 h-10 rounded-xl bg-slate-800 group-hover:bg-cyan-500 group-hover:text-slate-900 text-center leading-10 mr-4 text-cyan-400 font-black">{String.fromCharCode(65 + i)}</span>
              <span className="font-bold text-slate-300">{o}</span>
            </button>
          ))}
          {gate === 2 && (
            <div className="space-y-3">
              {qData.stmt.map((s, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-900 p-4 rounded-2xl border border-slate-800">
                  <span className="text-sm font-medium text-slate-300 flex-1 pr-4">{s}</span>
                  <div className="flex bg-slate-950 p-1 rounded-xl">
                    <button onClick={() => { setAnswers(a => { const n = [...a]; n[i] = true; return n; }); }} className={`px-3 py-1 rounded-lg font-black text-xs ${answers[i] === true ? 'bg-cyan-500 text-slate-900' : 'text-slate-500'}`}>ĐÚNG</button>
                    <button onClick={() => { setAnswers(a => { const n = [...a]; n[i] = false; return n; }); }} className={`px-3 py-1 rounded-lg font-black text-xs ${answers[i] === false ? 'bg-red-500 text-white' : 'text-slate-500'}`}>SAI</button>
                  </div>
                </div>
              ))}
              <button onClick={() => handleAction(answers)} disabled={answers.slice(0, 4).includes(null)} className="w-full bg-indigo-600 py-5 font-black rounded-2xl disabled:opacity-20 mt-6 shadow-lg uppercase tracking-widest">Xác nhận kết quả</button>
            </div>
          )}
          {gate === 3 && (
            <div className="flex flex-col items-center">
              <div className="w-full bg-slate-900 p-8 rounded-3xl border-2 border-slate-800 focus-within:border-cyan-500 transition-all mb-6">
                <input type="text" value={inputVal} onChange={e => setInputVal(e.target.value)} className="w-full bg-transparent text-3xl font-black text-center outline-none text-white placeholder:text-slate-800" placeholder="Nhập đáp án..." autoFocus />
              </div>
              <button onClick={() => handleAction()} className="w-full bg-cyan-600 py-5 font-black rounded-2xl shadow-xl hover:bg-cyan-500 uppercase tracking-widest transition-all">Gửi đáp án</button>
            </div>
          )}
        </div>
      </div>

      {/* Power-up Toolbar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-slate-900/80 backdrop-blur-xl p-3 rounded-[2rem] border border-slate-700 shadow-2xl z-50">
          <button 
            onClick={useFiftyFifty}
            disabled={gate !== 1 || powerUps.fifty === 0 || hiddenOptions.length > 0}
            className="flex flex-col items-center gap-1 group disabled:opacity-30 transition-all"
          >
              <div className="w-12 h-12 bg-cyan-500/20 text-cyan-400 rounded-full flex items-center justify-center group-hover:scale-110 border border-cyan-500/30">
                  <Percent size={20} />
              </div>
              <span className="text-[10px] font-black text-cyan-400">{powerUps.fifty}</span>
          </button>
          
          <button 
            onClick={useShield}
            disabled={powerUps.shield === 0 || activeShield}
            className="flex flex-col items-center gap-1 group disabled:opacity-30 transition-all"
          >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 border ${activeShield ? 'bg-emerald-500 text-slate-900 border-emerald-400 animate-pulse' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'}`}>
                  <Shield size={20} />
              </div>
              <span className="text-[10px] font-black text-emerald-400">{powerUps.shield}</span>
          </button>

          <button 
            onClick={useHeal}
            disabled={powerUps.heal === 0 || health === 3}
            className="flex flex-col items-center gap-1 group disabled:opacity-30 transition-all"
          >
              <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center group-hover:scale-110 border border-red-500/30">
                  <Heart size={20} />
              </div>
              <span className="text-[10px] font-black text-red-400">{powerUps.heal}</span>
          </button>
      </div>

      {feedback && (
        <div className="fixed inset-0 bg-slate-950/98 z-[100] flex items-center justify-center p-6 backdrop-blur-md">
          <div className={`w-full max-w-lg bg-slate-900 rounded-[2.5rem] p-10 border-t-[12px] shadow-2xl relative ${feedback.isC ? 'border-cyan-500' : 'border-red-600'}`}>
            {!feedback.isC && gate === 1 && (
              <div className="absolute -top-20 right-0 lg:-right-24 animate-bounce z-50">
                <div className="bg-indigo-900/90 backdrop-blur-sm border border-indigo-500 text-indigo-100 p-4 rounded-2xl shadow-xl max-w-[200px] text-xs font-bold relative">
                  <Bot className="inline mb-1 mr-1 text-indigo-400" /><span className="text-cyan-400">Chem-Bot: </span><br />"{feedback.exp}"
                  <div className="absolute -bottom-2 left-1/2 w-4 h-4 bg-indigo-900 border-b border-r border-indigo-500 transform rotate-45 -translate-x-1/2"></div>
                </div>
              </div>
            )}
            <div className="flex items-center gap-5 mb-8">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${feedback.isC ? 'bg-cyan-500/20 text-cyan-500' : 'bg-red-500/20 text-red-500'}`}>
                {feedback.isC ? <CheckCircle2 size={40} /> : <ShieldAlert size={40} />}
              </div>
              <div>
                <h3 className={`text-4xl font-black ${feedback.isC ? 'text-cyan-400' : 'text-red-500'}`}>{feedback.msg}</h3>
                {feedback.isC && <p className="text-yellow-500 font-bold">+{feedback.earned} STAR</p>}
              </div>
            </div>

            {gate === 2 && feedback.userAns && (
              <div className="bg-slate-900/80 p-4 rounded-2xl mb-6 border border-slate-700 space-y-2 max-h-[40vh] overflow-y-auto scrollbar-hide">
                <p className="text-slate-400 text-xs font-bold uppercase mb-2">Chi tiết đáp án:</p>
                {qData.stmt.map((s, i) => {
                  const isUserCorrect = feedback.userAns[i] === qData.ans[i];
                  return (
                    <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${isUserCorrect ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-red-900/20 border-red-500/30'}`}>
                      <div className="mt-0.5">
                        {isUserCorrect ? <CheckCircle2 size={16} className="text-emerald-400" /> : <ShieldAlert size={16} className="text-red-400" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-slate-300">{s}</p>
                        <p className="text-xs mt-1 font-bold">
                          <span className="text-slate-500">Bạn chọn: </span>
                          <span className={feedback.userAns[i] === true ? 'text-cyan-400' : 'text-pink-400'}>{feedback.userAns[i] ? 'ĐÚNG' : 'SAI'}</span>
                          <span className="text-slate-500 mx-2">|</span>
                          <span className="text-slate-500">Đáp án: </span>
                          <span className={qData.ans[i] === true ? 'text-cyan-400' : 'text-pink-400'}>{qData.ans[i] ? 'ĐÚNG' : 'SAI'}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="bg-slate-950/50 p-6 rounded-2xl mb-10 border border-slate-800/50">
              <p className="text-slate-500 font-black mb-3 uppercase text-[10px] tracking-[0.2em] flex items-center gap-2"><BookOpen size={14} /> Giải thích kiến thức</p>
              <p className="text-slate-200 text-lg leading-relaxed italic">"{feedback.exp}"</p>
            </div>
            <button onClick={() => handleNext()} className="w-full py-5 bg-white text-slate-950 font-black rounded-2xl text-xl shadow-xl active:scale-95 transition-transform">
              {feedback.isDead ? 'KẾT THÚC' : (feedback.isC ? 'TIẾP TỤC' : 'THỬ LẠI')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
