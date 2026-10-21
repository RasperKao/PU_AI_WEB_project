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
      // 豎版神諭卡保持 1:1.7 比例
      cardH = 680;
      const ratio = img.width / img.height;
      cardW = Math.round(cardH * ratio);
      cardX = Math.round((w - cardW) / 2);
      cardY = 220;
    } else if (deity && img) {
      // 橫版神祇卡 4:3
      cardW = 800;
      cardH = 600;
      cardX = 140;
      cardY = 230;
    }

    // 卡牌外光暈
    ctx.save();
    ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
    ctx.shadowBlur = 40;
    this.drawRoundRect(cardX, cardY, cardW, cardH, 16);
    ctx.fillStyle = '#181410';
    ctx.fill();
    ctx.restore();

    // 繪製卡牌圖片
    if (img) {
      ctx.save();
      this.drawRoundRect(cardX + 4, cardY + 4, cardW - 8, cardH - 8, 12);
      ctx.clip();
      ctx.drawImage(img, cardX + 4, cardY + 4, cardW - 8, cardH - 8);
      ctx.restore();
    }

    // 卡牌金屬邊框
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    this.drawRoundRect(cardX, cardY, cardW, cardH, 16);
    ctx.stroke();
    ctx.restore();

    // 5. 神祇稱號 / 籤號與吉凶印章
    let currentY = cardY + cardH + 65;

    if (deity) {
      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 48px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${deity.zh} · ${deity.en}`, w / 2, currentY);

      currentY += 45;
      ctx.fillStyle = '#f59e0b';
      ctx.font = '500 28px "Noto Sans TC", sans-serif';
      ctx.fillText(`【${deity.role}】`, w / 2, currentY);
      currentY += 60;
      ctx.restore();
    } else if (poem) {
      ctx.save();
      // 吉凶印章徽記
      const rank = poem.fortune_rank || '上上(最好)';
      ctx.fillStyle = '#b91c1c';
      this.drawRoundRect(w / 2 - 140, currentY - 45, 280, 60, 12);
      ctx.fill();
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(rank, w / 2, currentY - 3);

      currentY += 65;
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 42px "Noto Serif TC", serif';
      ctx.fillText(`${poem.title || '神諭籤詩'} · ${poem.work_title || ''}`, w / 2, currentY);
      currentY += 60;
      ctx.restore();
    }

    // 6. 靈籤聖詩或神祇祈福語 (書法金句，大幅加粗放大，對稱排版)
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 46px "Noto Serif TC", serif';
    ctx.textAlign = 'center';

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

    const poemLineHeight = 66;
    const poemStartY = currentY + 30;
    poemLines.forEach((pLine, pIdx) => {
      ctx.fillText(pLine, w / 2, poemStartY + pIdx * poemLineHeight);
    });
    currentY += 30 + poemLines.length * poemLineHeight + 25;
    ctx.restore();

    // 7. 核心哲學 / 鎖定桌布警醒箴言 (精粹大字，不再塞入密密麻麻長篇)
    let affirmText = poem?.core_philosophy;
    if (!affirmText && poem?.vernacular_explanation) {
      const sents = poem.vernacular_explanation.split(/[。！？]/).filter(Boolean);
      affirmText = sents.slice(0, 2).join('。') + '。';
      if (affirmText.length > 70) {
        affirmText = sents[0] + '。';
      }
    }
    if (!affirmText) {
      affirmText = deity ? `守護職掌：${deity.role}。今日心定，萬事吉祥。` : '天道酬勤，心誠則靈。';
    }

    if (affirmText) {
      ctx.save();
      const panelX = 90;
      const panelW = w - 180;
      const innerW = panelW - 100; // 左右各 50px 充裕內邊距
      const textLineHeight = 56;   // 放大行距，提升至 56px

      ctx.font = '600 32px "Noto Sans TC", sans-serif'; // 字體由 26px 大幅升級至 32px
      const lines = this.getWrappedLines(affirmText, innerW);
      const textBlockHeight = lines.length * textLineHeight;
      const badgeH = 46;
      const panelTopPadding = 26;
      const spaceBetweenBadgeAndText = 36;
      const panelBottomPadding = 30;
      const panelH = panelTopPadding + badgeH + spaceBetweenBadgeAndText + textBlockHeight + panelBottomPadding;

      // 底板陰影與背景
      ctx.fillStyle = 'rgba(217, 119, 6, 0.12)';
      this.drawRoundRect(panelX, currentY, panelW, panelH, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 標題膠囊徽章 (精緻古典膠囊)
      const badgeW = 240;
      const badgeX = (w - badgeW) / 2;
      const badgeY = currentY + panelTopPadding;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      this.drawRoundRect(badgeX, badgeY, badgeW, badgeH, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.font = '700 24px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❖ 神 諭 啟 示 ❖', w / 2, badgeY + 31);

      // 解釋內文 (大字 32px 醒目易讀，清晰無比)
      ctx.fillStyle = '#f3f4f6';
      ctx.font = '600 32px "Noto Sans TC", sans-serif';
      const textStartY = badgeY + badgeH + spaceBetweenBadgeAndText;
      this.wrapText(affirmText, w / 2, textStartY, innerW, textLineHeight, 'center', true);

      currentY += panelH + 35;
      ctx.restore();
    }

    // 8. 幸運指標 (時令 / 方位 / 幸運色 / 貴人，簡潔大方不擁擠)
    if (poem && poem.fortune_indicators) {
      const fi = poem.fortune_indicators;
      ctx.save();
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '600 22px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';

      const cleanDir = (fi.lucky_direction || '南方').replace(/（.*?）/g, '');
      const cleanCol = (fi.lucky_colors || '赤紅金橙').replace(/（.*?）/g, '');
      const indicatorText = `【方位】${cleanDir}    ·    【幸運色】${cleanCol}    ·    【吉數】${fi.overall_score || 92}分`;
      ctx.fillText(indicatorText, w / 2, currentY + 5);
      currentY += 45;
      ctx.restore();
    }

    // 9. 底部朱砂紅印章與官方印記
    ctx.save();
    // 朱砂印章 (方形)
    const sealX = w / 2 - 40;
    const sealY = h - 180;
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(sealX, sealY, 80, 80);
    ctx.strokeStyle = '#fee2e2';
    ctx.lineWidth = 2;
    ctx.strokeRect(sealX + 3, sealY + 3, 74, 74);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('萬神', w / 2, sealY + 33);
    ctx.fillText('加持', w / 2, sealY + 63);

    // 底部浮水印版權
    ctx.fillStyle = '#6b7280';
    ctx.font = '400 20px "Noto Sans TC", sans-serif';
    ctx.letterSpacing = '4px';
    ctx.fillText('SEVENTEEN SACRED CIVILIZATIONS ORACLE DECK', w / 2, h - 70);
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
