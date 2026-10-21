/**
 * Pantheon Oracle - Amulet & IG Story Canvas Poster Generator
 * 純前端 HTML5 Canvas 即時合成超高解析度 (1080x1920) 金箔御守手機桌布與限動卡
 */

class AmuletPosterGenerator {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1080;
    this.canvas.height = 1920;
    this.ctx = this.canvas.getContext('2d');
  }

  // 繪製圓角矩形
  drawRoundRect(x, y, w, h, r) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // 載入圖片承諾
  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null); // 容錯不阻斷流程
      img.src = src;
    });
  }

  // 計算自動換行文字行數
  getWrappedLines(text, maxWidth) {
    const ctx = this.ctx;
    const chars = text.split('');
    let line = '';
    const lines = [];

    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        lines.push(line);
        line = chars[i];
      } else {
        line = testLine;
      }
    }
    lines.push(line);
    return lines;
  }

  // 自動換行繪製文字 (支援頂部基準或置中基準)
  wrapText(text, x, y, maxWidth, lineHeight, align = 'center', fromTop = false) {
    const ctx = this.ctx;
    ctx.textAlign = align;
    const lines = this.getWrappedLines(text, maxWidth);

    const startY = fromTop ? y : y - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((l, index) => {
      ctx.fillText(l, x, startY + index * lineHeight);
    });
    return lines.length * lineHeight;
  }

  // 核心生成方法
  async generate({ deity, poem, languageMeta, dateStr }) {
    const ctx = this.ctx;
    const w = 1080;
    const h = 1920;

    // 1. 深邃暗黑神聖背景底色
    const bgGrad = ctx.createRadialGradient(w / 2, h / 3, 50, w / 2, h / 2, 1100);
    bgGrad.addColorStop(0, '#1c1610');
    bgGrad.addColorStop(0.5, '#0e0c0a');
    bgGrad.addColorStop(1, '#050403');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. 金箔邊框與四角神聖紋飾
    ctx.save();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(55, 55, w - 110, h - 110);

    // 四角金鉚釘與轉角裝飾
    const corners = [
      [40, 40],
      [w - 40, 40],
      [40, h - 40],
      [w - 40, h - 40]
    ];
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#fde68a';
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.stroke();
    });
    ctx.restore();

    // 3. 頂部標題與文明徽記
    ctx.save();
    ctx.fillStyle = '#d4af37';
    ctx.font = '600 32px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '6px';
    ctx.fillText('萬 神 殿 堂 · 宇 宙 靈 籤 御 守', w / 2, 130);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '400 24px "Noto Sans TC", sans-serif';
    ctx.letterSpacing = '2px';
    const langTitle = languageMeta ? `${languageMeta.icon} ${languageMeta.name_zh}` : '十七大文明神諭';
    ctx.fillText(`${langTitle} · ${dateStr || new Date().toLocaleDateString('zh-TW')}`, w / 2, 180);
    ctx.restore();

    // 4. 繪製中央主卡牌 (神明卡或神諭卡)
    let cardW = 800;
    let cardH = 600;
    let cardX = 140;
    let cardY = 230;

    const cardImgPath = deity ? deity.imagePath : poem ? window.oracleData.getCardImagePath(poem.languageId || 'chinese', poem.id) : null;
    let img = null;
    if (cardImgPath) {
      img = await this.loadImage(cardImgPath);
    }

    if (poem && img) {
      // 豎版神諭卡保持大氣比例，高度放大至 880px
      cardH = 880;
      const ratio = img.width / img.height;
      cardW = Math.min(840, Math.round(cardH * ratio));
      cardX = Math.round((w - cardW) / 2);
      cardY = 210;
    } else if (deity && img) {
      // 橫版神祇卡 4:3 放大至 840x720，成為絕對視覺主體
      cardW = 840;
      cardH = 720;
      cardX = Math.round((w - cardW) / 2);
      cardY = 210;
    }

    // 卡牌外光暈與立體金邊
    ctx.save();
    ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
    ctx.shadowBlur = 50;
    this.drawRoundRect(cardX, cardY, cardW, cardH, 20);
    ctx.fillStyle = '#181410';
    ctx.fill();
    ctx.restore();

    // 繪製卡牌圖片
    if (img) {
      ctx.save();
      this.drawRoundRect(cardX + 4, cardY + 4, cardW - 8, cardH - 8, 16);
      ctx.clip();
      ctx.drawImage(img, cardX + 4, cardY + 4, cardW - 8, cardH - 8);
      ctx.restore();
    }

    // 卡牌金屬邊框
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    this.drawRoundRect(cardX, cardY, cardW, cardH, 20);
    ctx.stroke();
    ctx.restore();

    // 5. 神祇稱號 / 籤號與吉凶印章
    let currentY = cardY + cardH + 75;

    if (deity) {
      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 52px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 10;
      ctx.fillText(`${deity.zh} · ${deity.en}`, w / 2, currentY);

      currentY += 48;
      ctx.fillStyle = '#f59e0b';
      ctx.font = '500 28px "Noto Sans TC", sans-serif';
      ctx.fillText(`【${deity.role}】`, w / 2, currentY);
      currentY += 65;
      ctx.restore();
    } else if (poem) {
      ctx.save();
      // 吉凶印章徽記
      const rank = poem.fortune_rank || '上上 (大吉)';
      ctx.fillStyle = '#b91c1c';
      this.drawRoundRect(w / 2 - 140, currentY - 45, 280, 58, 14);
      ctx.fill();
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(rank, w / 2, currentY - 4);

      currentY += 65;
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 46px "Noto Serif TC", serif';
      ctx.fillText(`${poem.title || '神諭籤詩'} · ${poem.work_title || ''}`, w / 2, currentY);
      currentY += 65;
      ctx.restore();
    }

    // 6. 傳世書法聖籤 (超大字 52px 蒼勁金箔書法，視覺通透大氣)
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 52px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 16;

    let poemLines = [];
    if (Array.isArray(poem?.original_poem) && poem.original_poem.length >= 2) {
      if (poem.original_poem.length === 4) {
        poemLines = [
          `${poem.original_poem[0]}，${poem.original_poem[1]}`,
          `${poem.original_poem[2]}，${poem.original_poem[3]}`
        ];
      } else {
        poemLines = poem.original_poem;
      }
    } else {
      const raw = poem ? (poem.original_poem_text || '') : (deity ? deity.symbols : '天道酬勤，心誠則靈。');
      const parts = raw.split(/[，,。]/).filter(Boolean);
      if (parts.length === 4) {
        poemLines = [`${parts[0]}，${parts[1]}`, `${parts[2]}，${parts[3]}`];
      } else if (parts.length === 2) {
        poemLines = [`${parts[0]}，${parts[1]}`];
      } else {
        poemLines = [raw];
      }
    }

    const poemLineHeight = 76;
    poemLines.forEach((pLine, pIdx) => {
      ctx.fillText(pLine, w / 2, currentY + pIdx * poemLineHeight);
    });
    ctx.restore();

    // 7. 底部朱砂紅官印與萬神殿堂官方銘文 (留白呼吸感，無任何密集說明框)
    ctx.save();
    const sealW = 96;
    const sealH = 96;
    const sealX = (w - sealW) / 2;
    const sealY = 1580;

    // 朱砂官印 (雙層金邊紅底)
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(sealX, sealY, sealW, sealH);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sealX + 4, sealY + 4, sealW - 8, sealH - 8);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('萬神', w / 2, sealY + 38);
    ctx.fillText('護佑', w / 2, sealY + 76);

    // 底部金色浮水印銘文
    ctx.fillStyle = '#9ca3af';
    ctx.font = '500 22px "Noto Sans TC", sans-serif';
    ctx.letterSpacing = '5px';
    ctx.fillText('✦ SEVENTEEN SACRED CIVILIZATIONS ORACLE ✦', w / 2, h - 140);
    ctx.restore();

    return this.canvas;
  }

  // 便利包裝器：直接生成並觸發下載
  async generatePoster(poem, deity, cultureId) {
    const cult = cultureId || poem?.languageId || deity?.culture_key || 'chinese';
    const langMeta = window.oracleData.getLanguage(cult);
    const dateStr = new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
    const cvs = await this.generate({ deity, poem, languageMeta: langMeta, dateStr });
    const filename = `pantheon_amulet_${cult}_card${poem?.id || 'oracle'}.png`;
    this.download(cvs, filename);
    return cvs;
  }

  // 觸發下載
  download(canvas, filename = 'pantheon_sacred_amulet.png') {
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  }
}

window.amuletGenerator = new AmuletPosterGenerator();
window.canvasPoster = window.amuletGenerator;
