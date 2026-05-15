const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;
  
  // Replace hallucinated models with gemini-1.5-flash
  content = content.replace(/gemini-[23]\.[015]-flash(-tts)?(-preview)?/g, 'gemini-1.5-flash');
  content = content.replace(/gemini-1\.5-flash-preview-tts/g, 'gemini-1.5-flash');
  content = content.replace(/gemini-1\.5-flash-native-audio-preview-09-2025/g, 'gemini-1.5-flash');
  
  if (original !== content) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

const filesToUpdate = [
  'src/components/modules/ImageModule.tsx',
  'src/components/modules/BrandManager.tsx',
  'src/components/modules/AudioModule.tsx',
  'src/services/liveService.ts',
  'scripts/test.ts'
];

filesToUpdate.forEach(replaceInFile);
