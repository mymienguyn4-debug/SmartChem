import React from 'react';
import { Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets } from '../utils';

export default function ScreenTheory({ navigateTo, lesson }) {
  return (
    <div className="pt-24 pb-32 px-6 max-w-4xl mx-auto h-screen overflow-y-auto scrollbar-hide">
      <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-10 shadow-2xl">
        <h2 className="text-4xl font-black text-white mb-10">{lesson.title}</h2>
        <div className="text-slate-300 leading-relaxed text-lg whitespace-pre-line font-medium mb-12 border-l-4 border-cyan-500 pl-6 bg-cyan-500/5 p-6 rounded-r-xl">{lesson.theoryText}</div>
        {lesson.id === 1 && <><Lithium3D /><SodiumShells /></>}
        {lesson.id === 2 && <><ElementIdentityCube /><IsotopeBalance /></>}
        {lesson.id === 3 && <><OrbitalGallery /><EnergyFiller /><EPlanets /></>}
      </div>
      <div className="fixed bottom-0 left-0 w-full bg-slate-950/80 backdrop-blur-md p-6 border-t border-slate-800 flex justify-center z-40">
        <button onClick={() => navigateTo(4, { lesson })} className="px-12 py-4 bg-pink-600 text-white font-black rounded-full shadow-lg hover:bg-pink-500 transition-all uppercase tracking-widest">BẮT ĐẦU THỬ THÁCH</button>
      </div>
    </div>
  );
}
