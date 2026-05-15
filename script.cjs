const fs = require('fs');

const path = 'src/components/modules/BrandManager.tsx';
let content = fs.readFileSync(path, 'utf8');

// Container bg
content = content.replace(/bg-\[\#1C1C1F\]/g, 'bg-white dark:bg-[#1C1C1F]');

// We must be careful not to replace already correctly prefixed classes
// Or we can just temporarily replace the correctly prefixed ones with a token, 
// then replace the unprefixed ones, then restore the token.
content = content.replace(/dark:bg-\[\#141416\]/g, '___DARK_BG___');
content = content.replace(/bg-white ___DARK_BG___/g, '___WHITE_DARK_BG___');

// Now replace unprefixed
content = content.replace(/bg-\[\#141416\]/g, 'bg-white dark:bg-[#141416]');

// Restore correctly prefixed
content = content.replace(/___WHITE_DARK_BG___/g, 'bg-white dark:bg-[#141416]');
content = content.replace(/___DARK_BG___/g, 'dark:bg-[#141416]');

// Same for border
content = content.replace(/dark:border-\[\#26262A\]/g, '___DARK_BORDER___');
content = content.replace(/border-\[\#E5E5E7\] ___DARK_BORDER___/g, '___LIGHT_DARK_BORDER___');

content = content.replace(/border-\[\#26262A\]/g, 'border-[#E5E5E7] dark:border-[#26262A]');

content = content.replace(/___LIGHT_DARK_BORDER___/g, 'border-[#E5E5E7] dark:border-[#26262A]');
content = content.replace(/___DARK_BORDER___/g, 'dark:border-[#26262A]');

// Same for text
content = content.replace(/dark:text-\[\#F5F5F7\]/g, '___DARK_TEXT___');
content = content.replace(/text-\[\#09090B\] ___DARK_TEXT___/g, '___LIGHT_DARK_TEXT___');

content = content.replace(/text-\[\#F5F5F7\]/g, 'text-[#09090B] dark:text-[#F5F5F7]');

content = content.replace(/___LIGHT_DARK_TEXT___/g, 'text-[#09090B] dark:text-[#F5F5F7]');
content = content.replace(/___DARK_TEXT___/g, 'dark:text-[#F5F5F7]');

fs.writeFileSync(path, content, 'utf8');
console.log('Replaced successfully');
