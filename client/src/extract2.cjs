const fs = require('fs');
const path = require('path');

const appFile = path.join(__dirname, 'App.jsx');
let content = fs.readFileSync(appFile, 'utf8');

function extractBetween(startStr, endStr) {
    const startIdx = content.indexOf(startStr);
    if (startIdx === -1) return "";
    const endIdx = content.indexOf(endStr, startIdx);
    if (endIdx === -1) return "";
    return content.substring(startIdx, endIdx).trim();
}

const compMap = {
    'ScreenGamePlay': {
        start: 'function ScreenGamePlay',
        end: '// ==========================================\n// 5. CÁC TÍNH NĂNG MỚI',
        imports: "import React, { useState, useEffect } from 'react';\nimport { Star, Shield, Clock, CheckCircle2, ShieldAlert, Bot, Activity, Zap as EnergyIcon } from 'lucide-react';\nimport { playSound, RadarChart } from '../utils';\n\nexport default "
    },
    'ScreenAuth': {
        start: 'function ScreenAuth',
        end: '// ScreenStoryMode and ScreenMarketplace',
        imports: "import React, { useState } from 'react';\nimport { Zap } from 'lucide-react';\nimport { auth } from '../firebase';\nimport { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';\nimport { playSound } from '../utils';\n\nexport default "
    },
    'ScreenDashboard': {
        start: 'function ScreenDashboard',
        end: 'function ScreenLessonHub',
        imports: "import React from 'react';\nimport { BookOpen, Shield, Zap as EnergyIcon, FlaskConical, Swords, ScrollText, PenTool, Target, Users, Sparkles, Trophy, Leaf } from 'lucide-react';\nimport { auth } from '../firebase';\n\nexport default "
    },
    'ScreenLessonHub': {
        start: 'function ScreenLessonHub',
        end: 'function ScreenTheory',
        imports: "import React from 'react';\nimport { BookOpen, Play } from 'lucide-react';\nimport { playSound } from '../utils';\n\nexport default "
    },
    'ScreenTheory': {
        start: 'function ScreenTheory',
        end: 'function ScreenGameMap',
        imports: "import React from 'react';\nimport { Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets } from '../utils';\n\nexport default "
    },
    'ScreenGameMap': {
        start: 'function ScreenGameMap',
        end: '// ==========================================\n// 6. MAIN APP COMPONENT',
        imports: "import React from 'react';\nimport { Lock, Star } from 'lucide-react';\nimport { playSound } from '../utils';\n\nexport default "
    }
};

let newContent = content;
for (const [compName, info] of Object.entries(compMap)) {
    const compCode = extractBetween(info.start, info.end);
    if (compCode) {
        const fullCode = info.imports + compCode + "\n";
        fs.writeFileSync(path.join(__dirname, 'components', `${compName}.jsx`), fullCode, 'utf8');
        newContent = newContent.replace(compCode, `// Extracted ${compName}`);
    }
}

// Ensure the old utils are removed since we already generated utils.jsx earlier
const soundMatch = newContent.match(/(\/\/ ==========================================\n\/\/ 1\. HỆ THỐNG ÂM THANH[\s\S]*?)\/\/ ==========================================/);
if (soundMatch) newContent = newContent.replace(soundMatch[1], "// Extracted playSound\n");

const mockMatch = newContent.match(/(\/\/ ==========================================\n\/\/ 2\. HỆ THỐNG DỮ LIỆU ĐÃ CẬP NHẬT[\s\S]*?)(\/\/ ==========================================)/);
if (mockMatch) newContent = newContent.replace(mockMatch[1], "// Extracted MOCK_DATA\n");

const modelsMatch = newContent.match(/(\/\/ ==========================================\n\/\/ 3\. THÀNH PHẦN MÔ HÌNH 3D[\s\S]*?)\/\/ ==========================================/);
if (modelsMatch) newContent = newContent.replace(modelsMatch[1], "// Extracted 3D Models\n");

const radarMatch = newContent.match(/(\/\/ ==========================================\n\/\/ COMPONENT RADAR CHART[\s\S]*?)\/\/ ==========================================/);
if (radarMatch) newContent = newContent.replace(radarMatch[1], "// Extracted RadarChart\n");

// Ensure goBack(() => setScreen('story')) is replaced with setScreen(1)
newContent = newContent.replace(/goBack=\{\(\) => setScreen\('story'\)\}/g, "goBack={() => setScreen(1)}");

fs.writeFileSync(appFile, newContent, 'utf8');
console.log("Done!");
