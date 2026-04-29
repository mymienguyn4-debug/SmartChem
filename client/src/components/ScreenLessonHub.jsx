import React from 'react';
import { BookOpen, Play } from 'lucide-react';
import { playSound } from '../utils';

export default function ScreenLessonHub({ navigateTo, lesson }) {
  return (
    <div className="h-screen flex flex-col items-center justify-center px-6 text-center">
      <span className="text-cyan-500 font-black tracking-[0.3em] mb-4 uppercase">Mission Objective</span>
      <h2 className="text-5xl font-black mb-16 text-white">{lesson.title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <div onClick={() => { playSound('click'); navigateTo(3, { lesson }); }} className="bg-slate-900 border-2 border-slate-800 hover:border-cyan-500 rounded-[2rem] p-10 cursor-pointer group transition-all">
          <BookOpen size={64} className="mx-auto mb-6 text-slate-700 group-hover:text-cyan-400" />
          <h3 className="text-2xl font-black text-white uppercase">Lý thuyết</h3>
        </div>
        <div onClick={() => { playSound('click'); navigateTo(4, { lesson }); }} className="bg-slate-900 border-2 border-slate-800 hover:border-pink-500 rounded-[2rem] p-10 cursor-pointer group transition-all">
          <Play size={64} className="mx-auto mb-6 text-slate-700 group-hover:text-pink-500" />
          <h3 className="text-2xl font-black text-white uppercase">Bắt đầu</h3>
        </div>
      </div>
    </div>
  );
}
