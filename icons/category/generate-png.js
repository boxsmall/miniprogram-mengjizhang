// 生成 PNG 分类图标
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const categoryIcons = {
  // 支出分类
  'dining': { name: '餐饮', emoji: '🍜', color: '#FF6B6B' },
  'transport': { name: '交通', emoji: '🚌', color: '#FFB347' },
  'shopping': { name: '购物', emoji: '🛍️', color: '#C3AED6' },
  'entertainment': { name: '娱乐', emoji: '🎮', color: '#FFE066' },
  'housing': { name: '住房', emoji: '🏠', color: '#87CEEB' },
  'medical': { name: '医疗', emoji: '💊', color: '#98D8C8' },
  'education': { name: '教育', emoji: '📚', color: '#A8D8EA' },
  'communication': { name: '通讯', emoji: '📱', color: '#B4A7D6' },
  'social': { name: '人情', emoji: '🎁', color: '#F7B7A3' },
  'investment': { name: '投资', emoji: '📈', color: '#7ED6C6' },
  'insurance': { name: '保险', emoji: '🛡️', color: '#6C7FD8' },
  'other': { name: '其他', emoji: '📝', color: '#B8B8B8' },

  // 收入分类
  'salary': { name: '工资', emoji: '💰', color: '#7ED6C6' },
  'bonus': { name: '奖金', emoji: '🎉', color: '#FFE066' },
  'parttime': { name: '兼职', emoji: '💼', color: '#87CEEB' },
  'income-invest': { name: '投资', emoji: '📈', color: '#7ED6C6' },
  'gift': { name: '礼金', emoji: '🎁', color: '#F7B7A3' },
  'refund': { name: '退款', emoji: '↩️', color: '#98D8C8' },
  'income-other': { name: '其他', emoji: '📝', color: '#B8B8B8' }
};

const size = 128;
const outputDir = path.join(__dirname, 'category-png');

// 创建输出目录
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function generatePngIcons() {
  for (const [filename, data] of Object.entries(categoryIcons)) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // 背景圆角矩形
    const radius = 24;
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(size - radius, 0);
    ctx.quadraticCurveTo(size, 0, size, radius);
    ctx.lineTo(size, size - radius);
    ctx.quadraticCurveTo(size, size, size - radius, size);
    ctx.lineTo(radius, size);
    ctx.quadraticCurveTo(0, size, 0, size - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();

    // 背景渐变
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, data.color + '40');
    gradient.addColorStop(1, data.color + '20');
    ctx.fillStyle = gradient;
    ctx.fill();

    // 边框
    ctx.strokeStyle = data.color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.3;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Emoji
    ctx.font = `${size * 0.5}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.emoji, size / 2, size / 2 + 4);

    // 保存 PNG
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(path.join(outputDir, `${filename}.png`), buffer);
    console.log(`Generated: ${filename}.png - ${data.emoji} ${data.name}`);
  }

  console.log(`\nGenerated ${Object.keys(categoryIcons).length} PNG icons in ${outputDir}/`);
}

generatePngIcons().catch(console.error);
