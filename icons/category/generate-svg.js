// 支出分类图标 - SVG 格式
const fs = require('fs');
const path = require('path');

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

// 创建 SVG 图标
function createSvgIcon(emoji, color, size = 128) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${color};stop-opacity:0.2" />
      <stop offset="100%" style="stop-color:${color};stop-opacity:0.1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="24" fill="url(#bg)"/>
  <rect x="4" y="4" width="${size-8}" height="${size-8}" rx="20" fill="white" stroke="${color}" stroke-width="2" opacity="0.3"/>
  <text x="50%" y="55%" font-size="${size * 0.5}" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
</svg>`;
}

// 生成所有图标
const outputDir = path.join(__dirname, 'category-svg');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

Object.entries(categoryIcons).forEach(([filename, data]) => {
  const svg = createSvgIcon(data.emoji, data.color);
  fs.writeFileSync(path.join(outputDir, `${filename}.svg`), svg);
  console.log(`Generated: ${filename}.svg - ${data.emoji} ${data.name}`);
});

console.log(`\nGenerated ${Object.keys(categoryIcons).length} icons in ${outputDir}/`);
