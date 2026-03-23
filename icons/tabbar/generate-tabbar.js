// 生成 TabBar 普通状态图标（灰色）
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const tabbarIcons = [
  { name: 'home', label: '首页', emoji: '🏠' },
  { name: 'bill', label: '账单', emoji: '📝' },
  { name: 'stats', label: '统计', emoji: '📊' },
  { name: 'user', label: '我的', emoji: '👤' }
];

const size = 81;
const color = '#CCCCCC'; // 普通状态颜色
const activeColor = '#FF9EAB'; // 选中状态颜色

const outputDir = __dirname;

async function generateIcons() {
  // 生成普通状态图标
  for (const icon of tabbarIcons) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // 背景（可选，透明）
    ctx.fillStyle = 'transparent';

    // Emoji
    ctx.font = `${size * 0.6}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(icon.emoji, size / 2, size / 2 + 2);

    // 保存
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(path.join(outputDir, `${icon.name}.png`), buffer);
    console.log(`Generated: ${icon.name}.png - ${icon.label}`);
  }

  console.log(`\nGenerated ${tabbarIcons.length} tabbar icons in ${outputDir}/`);
}

generateIcons().catch(console.error);
