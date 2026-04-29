const fs = require('fs');
const path = require('path');

const appFile = path.join(__dirname, 'App.jsx');
let content = fs.readFileSync(appFile, 'utf8');

// 1. Extract utils
let utilsContent = "import React, { useState } from 'react';\n";
utilsContent += "import { Zap } from 'lucide-react';\n\n";

const soundMatch = content.match(/(\/\/ ==========================================\n\/\/ 1\. HỆ THỐNG ÂM THANH[\s\S]*?)\/\/ ==========================================/);
if (soundMatch) utilsContent += soundMatch[1];

const mockMatch = content.match(/(\/\/ ==========================================\n\/\/ 2\. HỆ THỐNG DỮ LIỆU ĐÃ CẬP NHẬT[\s\S]*?)(\/\/ ==========================================)/);
if (mockMatch) utilsContent += mockMatch[1];

const modelsMatch = content.match(/(\/\/ ==========================================\n\/\/ 3\. THÀNH PHẦN MÔ HÌNH 3D[\s\S]*?)\/\/ ==========================================/);
if (modelsMatch) utilsContent += modelsMatch[1];

const radarMatch = content.match(/(\/\/ ==========================================\n\/\/ COMPONENT RADAR CHART[\s\S]*?)\/\/ ==========================================/);
if (radarMatch) utilsContent += radarMatch[1];

utilsContent += "\nexport { playSound, MOCK_DATA, Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets, RadarChart };\n";

fs.writeFileSync(path.join(__dirname, 'utils.jsx'), utilsContent, 'utf8');

// Components to extract
function getFuncContent(funcName) {
    const startStr = `function ${funcName}(`;
    const idx = content.indexOf(startStr);
    if (idx === -1) return "";
    
    let braceCount = 0;
    let inStr = false;
    let strChar = '';
    const startBrace = content.indexOf('{', idx);
    if (startBrace === -1) return "";
    
    for (let i = startBrace; i < content.length; i++) {
        const char = content[i];
        const prevChar = i > 0 ? content[i-1] : '';
        
        if (['\'', '"', '`'].includes(char) && prevChar !== '\\') {
            if (!inStr) {
                inStr = true;
                strChar = char;
            } else if (strChar === char) {
                inStr = false;
            }
        }
        
        if (!inStr) {
            if (char === '{') {
                braceCount++;
            } else if (char === '}') {
                braceCount--;
                if (braceCount === 0) {
                    return content.substring(idx, i + 1);
                }
            }
        }
    }
    return "";
}

const importsMap = {
    'ScreenAuth': "import React, { useState } from 'react';\nimport { Zap } from 'lucide-react';\nimport { auth } from '../firebase';\nimport { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';\nimport { playSound } from '../utils';\n",
    'ScreenDashboard': "import React from 'react';\nimport { BookOpen, Shield, Zap as EnergyIcon, FlaskConical, Swords, ScrollText, PenTool, Target, Users, Sparkles, Trophy, Leaf } from 'lucide-react';\nimport { auth } from '../firebase';\n",
    'ScreenLessonHub': "import React from 'react';\nimport { BookOpen, Play } from 'lucide-react';\nimport { playSound } from '../utils';\n",
    'ScreenTheory': "import React from 'react';\nimport { Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets } from '../utils';\n",
    'ScreenGameMap': "import React from 'react';\nimport { Lock, Star } from 'lucide-react';\nimport { playSound } from '../utils';\n",
    'ScreenGamePlay': "import React, { useState, useEffect } from 'react';\nimport { Star, Shield, Clock, CheckCircle2, ShieldAlert, Bot, Activity, Zap as EnergyIcon } from 'lucide-react';\nimport { playSound, RadarChart } from '../utils';\n"
};

['ScreenAuth', 'ScreenDashboard', 'ScreenLessonHub', 'ScreenTheory', 'ScreenGameMap', 'ScreenGamePlay'].forEach(comp => {
    let compContent = getFuncContent(comp);
    if (compContent) {
        compContent = compContent.replace(`function ${comp}(`, `export default function ${comp}(`);
        
        const fullContent = importsMap[comp] + "\n" + compContent + "\n";
        fs.writeFileSync(path.join(__dirname, 'components', `${comp}.jsx`), fullContent, 'utf8');
        
        content = content.replace(getFuncContent(comp), `// Extracted ${comp}`);
    }
});

// Remove utils from App.jsx
if (soundMatch) content = content.replace(soundMatch[1], "// Extracted playSound\n");
if (mockMatch) content = content.replace(mockMatch[1], "// Extracted MOCK_DATA\n");
if (modelsMatch) content = content.replace(modelsMatch[1], "// Extracted 3D Models\n");
if (radarMatch) content = content.replace(radarMatch[1], "// Extracted RadarChart\n");

// Add new imports to App.jsx
const newImports = `
import ScreenAuth from './components/ScreenAuth';
import ScreenDashboard from './components/ScreenDashboard';
import ScreenLessonHub from './components/ScreenLessonHub';
import ScreenTheory from './components/ScreenTheory';
import ScreenGameMap from './components/ScreenGameMap';
import ScreenGamePlay from './components/ScreenGamePlay';
import { playSound, MOCK_DATA } from './utils';
`;
content = content.replace("import ScreenCrafting from './components/ScreenCrafting';", "import ScreenCrafting from './components/ScreenCrafting';\n" + newImports);

// Replace goBack in App.jsx switch case
content = content.replace(/goBack=\{\(\) => setScreen\('story'\)\}/g, "goBack={() => setScreen(1)}");

fs.writeFileSync(appFile, content, 'utf8');
console.log('Extraction complete');
