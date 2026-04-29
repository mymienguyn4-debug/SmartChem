import os

app_file = r'd:\SmartChem\client\src\App.jsx'
with open(app_file, 'r', encoding='utf-8') as f:
    content = f.read()

def extract_between(start_str, end_str):
    start_idx = content.find(start_str)
    if start_idx == -1: return ""
    end_idx = content.find(end_str, start_idx)
    if end_idx == -1: return ""
    return content[start_idx:end_idx].strip()

# Extract components
comp_map = {
    'ScreenGamePlay': {
        'start': 'function ScreenGamePlay',
        'end': '// ==========================================\n// 5. CÁC TÍNH NĂNG MỚI',
        'imports': "import React, { useState, useEffect } from 'react';\nimport { Star, Shield, Clock, CheckCircle2, ShieldAlert, Bot, Activity, Zap as EnergyIcon } from 'lucide-react';\nimport { playSound, RadarChart } from '../utils';\n\nexport default "
    },
    'ScreenAuth': {
        'start': 'function ScreenAuth',
        'end': '// ScreenStoryMode and ScreenMarketplace',
        'imports': "import React, { useState } from 'react';\nimport { Zap } from 'lucide-react';\nimport { auth } from '../firebase';\nimport { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';\nimport { playSound } from '../utils';\n\nexport default "
    },
    'ScreenDashboard': {
        'start': 'function ScreenDashboard',
        'end': 'function ScreenLessonHub',
        'imports': "import React from 'react';\nimport { BookOpen, Shield, Zap as EnergyIcon, FlaskConical, Swords, ScrollText, PenTool, Target, Users, Sparkles, Trophy, Leaf } from 'lucide-react';\nimport { auth } from '../firebase';\n\nexport default "
    },
    'ScreenLessonHub': {
        'start': 'function ScreenLessonHub',
        'end': 'function ScreenTheory',
        'imports': "import React from 'react';\nimport { BookOpen, Play } from 'lucide-react';\nimport { playSound } from '../utils';\n\nexport default "
    },
    'ScreenTheory': {
        'start': 'function ScreenTheory',
        'end': 'function ScreenGameMap',
        'imports': "import React from 'react';\nimport { Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets } from '../utils';\n\nexport default "
    },
    'ScreenGameMap': {
        'start': 'function ScreenGameMap',
        'end': '// ==========================================\n// 6. MAIN APP COMPONENT',
        'imports': "import React from 'react';\nimport { Lock, Star } from 'lucide-react';\nimport { playSound } from '../utils';\n\nexport default "
    }
}

new_content = content
for comp_name, info in comp_map.items():
    comp_code = extract_between(info['start'], info['end'])
    if comp_code:
        # write to file
        full_code = info['imports'] + comp_code + "\n"
        with open(fr'd:\SmartChem\client\src\components\{comp_name}.jsx', 'w', encoding='utf-8') as f:
            f.write(full_code)
        
        # replace in App.jsx
        new_content = new_content.replace(comp_code, f"// Extracted {comp_name}")

with open(app_file, 'w', encoding='utf-8') as f:
    f.write(new_content)
print("Done!")
