const fs = require('fs');
const path = require('path');

const appFile = path.join(__dirname, 'App.jsx');
const utilsFile = path.join(__dirname, 'utils.jsx');

const content = fs.readFileSync(appFile, 'utf8');
const lines = content.split('\n');

// Lines 32 to 880 are the utils in the current App.jsx
// Note: array is 0-indexed, so line 32 is index 31, line 880 is index 879
const utilsLines = lines.slice(32, 881);

const utilsContent = `import React, { useState } from 'react';
import { Zap } from 'lucide-react';

${utilsLines.join('\n')}

export { playSound, MOCK_DATA, Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets, RadarChart };
`;

fs.writeFileSync(utilsFile, utilsContent, 'utf8');

// Now remove them from App.jsx
const newLines = [...lines.slice(0, 31), ...lines.slice(881)];
fs.writeFileSync(appFile, newLines.join('\n'), 'utf8');

console.log("Utils extracted and removed from App.jsx");
