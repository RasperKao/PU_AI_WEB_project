/**
 * Pantheon Oracle - Application Main Controller
 * 萬神殿堂 · 十七大世界經典文明神諭系統 主邏輯控制
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. 初始化星空粒子背景 Canvas
  initCosmosCanvas();

  // 2. 載入資料核心
  const loaded = await window.oracleData.init();
  if (!loaded) {
    console.error('Data initialization failed.');
  }

  // 3. 綁定音訊浮動按鈕與初次互動解鎖
  setupAudioControls();

  // 4. 綁定頂部導航頁籤
  setupNavTabs();

  // 5. 初始化三大模式
  initOracleMode();
  initDailyMode();
  initCodexMode();
});

/* ==========================================================================
   1. 星空金箔漂浮微粒背景 (Cosmos Particle Engine)
   ========================================================================== */
function initCosmosCanvas() {
  const canvas = document.getElementById('cosmosCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = Math.min(65, Math.floor((w * h) / 18000));

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      radius: Math.random() * 2 + 0.5,
      speedY: Math.random() * 0.4 + 0.1,
      speedX: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.7 + 0.2,
      goldHue: Math.random() > 0.4 ? '#fcd34d' : '#f59e0b',
      pulseSpeed: Math.random() * 0.02 + 0.005,
      pulsePhase: Math.random() * Math.PI * 2
    });
  }

  function render() {
    ctx.clearRect(0, 0, w, h);

    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX;
      p.pulsePhase += p.pulseSpeed;

      if (p.y < -10) p.y = h + 10;
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulsePhase));

      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.goldHue;
      ctx.globalAlpha = currentAlpha;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   2. 音訊控制器 (Web Audio BGM & SFX)
   ========================================================================== */
function setupAudioControls() {
  const bgmBtn = document.getElementById('bgmToggleBtn');
  const muteBtn = document.getElementById('muteToggleBtn');

  // 使用者初次點擊任何地方時解除 Web Audio Context 鎖定
  const unlockAudio = () => {
    window.soundEngine.ensureContext();
    document.removeEventListener('click', unlockAudio);
    document.removeEventListener('touchstart', unlockAudio);
  };
  document.addEventListener('click', unlockAudio);
  document.addEventListener('touchstart', unlockAudio);

  if (bgmBtn) {
    bgmBtn.addEventListener('click', () => {
      const isPlaying = window.soundEngine.toggleBgm();
      if (isPlaying) {
        bgmBtn.classList.add('active');
        bgmBtn.title = '關閉 432Hz 宇宙冥想氛圍音';
      } else {
        bgmBtn.classList.remove('active');
        bgmBtn.title = '開啟 432Hz 宇宙冥想氛圍音';
      }
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      const isMuted = window.soundEngine.toggleMute();
      muteBtn.textContent = isMuted ? '🔇' : '🔔';
      muteBtn.title = isMuted ? '開啟音效' : '靜音音效';
    });
  }
}

/* ==========================================================================
   3. 頂部導航分頁切換
   ========================================================================== */
function setupNavTabs() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      window.soundEngine.playCardFlip();
      const targetId = btn.getAttribute('data-tab');

      navBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetTab = document.getElementById(targetId);
      if (targetTab) {
        targetTab.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   4. 模式一：切片式命運神諭系統 (Oracle Mode - 7-Slice Sacred Deck)
   ========================================================================== */
let selectedDomain = null;
let selectedScenario = null;
let customInquiryText = '';
let selectedCulture = null;
let selectedDeity = null;
let currentDrawnPoem = null;
let currentSliceIndex = 0;

// 10 大跨文明哲學與心靈箴言庫 (Zen Quotes)
const ZEN_QUOTES = [
  { text: "當你向內看時，你的視野才會變得清晰。向外看的人在做夢，向內看的人才是清醒的。", author: "── 卡爾·榮格 · 靈魂心靈對話" },
  { text: "致虛極，守靜篤。萬物並作，吾以觀復。夫物芸芸，各復歸其根。", author: "── 老子 ·《道德經》第十六章" },
  { text: "認識你自己（Gnōthi seauton），凡事勿過度。", author: "── 德爾菲阿波羅神殿神諭箴銘" },
  { text: "命由己作，福自己求。一切福田，不離方寸；從心而覓，感無不通。", author: "── 明代先賢 ·《了凡四訓》" },
  { text: "日日是好日。當下即是道場，步步皆生清蓮。", author: "── 雲門文偃禪師 · 禪宗法語" },
  { text: "風起於青萍之末，浪成於微瀾之間。靜心觀照，自得其時。", author: "── 古老東方智者哲思" },
  { text: "知止而後有定，定而後能靜，靜而後能安，安而後能慮，慮而後能得。", author: "──《禮記·大學》古聖箴言" },
  { text: "不要抗拒命運的河流；當你放鬆雙槳，星辰自會為你引航。", author: "── 斯多葛哲學宗師 · 馬可·奧理略" },
  { text: "眾里尋他千百度，驀然回首，那人卻在，燈火闌珊處。", author: "── 宋·辛棄疾 ·《青玉案·元夕》" },
  { text: "一切有為法，如夢幻泡影，如露亦如電，應作如是觀。", author: "──《金剛般若波羅蜜經》" }
];

// 智慧文化鍵名辨識與標準化 (支援 17 大文明所有縮寫、別名、資料夾路徑與神名特徵)
function resolveCultureKey(target) {
  let key = '';
  let deityObj = null;

  if (typeof target === 'string') {
    key = target;
  } else if (target && typeof target === 'object') {
    deityObj = target;
    key = target.culture_key || target.culture_id || target.lang || target.language || '';
    if (!key && target.folder) {
      key = target.folder.split('/').pop();
    }
    if (!key && target.imagePath) {
      const parts = target.imagePath.split('/');
      if (parts.length >= 2) key = parts[parts.length - 2];
    }
  }

  if (!key && typeof selectedCulture === 'string') {
    key = selectedCulture;
  }

  key = (key || '').toLowerCase().trim();

  // 17 大文明標準別名映射
  if (['greek', 'grecolatin', 'greco_roman', 'roman', 'greco'].includes(key)) return 'grecolatin';
  if (['norse', 'norse_german', 'german', 'viking'].includes(key)) return 'norse_german';
  if (['indigenous', 'indigenous_taiwan', 'taiwan_indigenous', 'taiwan'].includes(key)) return 'indigenous_taiwan';
  if (['inca', 'inca_quechua', 'quechua', 'andes'].includes(key)) return 'inca_quechua';
  if (['maya', 'aztec', 'mesoamerica', 'mesoamerican'].includes(key)) return 'mesoamerica';
  if (['slav', 'slavic', 'russian', 'russia'].includes(key)) return 'russian';
  if (['india', 'indian', 'hindu', 'sanskrit'].includes(key)) return 'sanskrit';
  if (['celtic', 'arthurian', 'english', 'avalon'].includes(key)) return 'english';
  if (['gaul', 'druid', 'french'].includes(key)) return 'french';
  if (['rome', 'roman_italy', 'italian', 'italy'].includes(key)) return 'italian';
  if (['iberian', 'spanish', 'spain'].includes(key)) return 'spanish';
  if (['persia', 'persian', 'zoroastrian'].includes(key)) return 'persian';
  if (['arab', 'arabic', 'islamic'].includes(key)) return 'arabic';
  if (['egypt', 'egyptian'].includes(key)) return 'egyptian';
  if (['japan', 'japanese', 'shinto'].includes(key)) return 'japanese';
  if (['yoruba', 'orisha', 'africa', 'african'].includes(key)) return 'africa';
  if (['china', 'chinese', 'taoist', 'taiwanese'].includes(key)) return 'chinese';

  // 若仍無法判定，針對神明中文名進行特徵智慧識別
  const zh = deityObj?.zh || '';
  if (zh) {
    if (/宙斯|赫拉|波塞頓|雅典娜|阿波羅|阿提米絲|阿芙蘿黛蒂|阿瑞斯|赫菲斯托斯|狄蜜特|荷米斯|戴歐尼修斯|黑帝斯|普羅米修斯|珀耳塞福涅|赫斯提亞|厄洛斯|潘|尼刻|海克力士|阿斯克勒庇俄斯|克洛諾斯|蓋亞|烏拉諾斯/.test(zh)) return 'grecolatin';
    if (/奧丁|索爾|洛基|芙蕾雅|海姆達爾|提爾|巴德爾|尼約德|伊登|弗雷|赫爾|芬里爾|耶夢加德|絲卡蒂|布拉基|維達|瓦利|凡賽堤|諾恩|希芙|烏勒爾/.test(zh)) return 'norse_german';
    if (/拉|阿努比斯|歐西里斯|伊西斯|荷魯斯|賽特|托特|芭絲特|哈索爾|塞赫麥特|索貝克|阿普皮斯|奈芙蒂斯|普塔|克努姆|阿蒙|泰芙努特|舒|努特|蓋布|瑪特|凱布利|塞勒凱特|貝斯/.test(zh)) return 'egyptian';
    if (/天照|月讀|素盞嗚|須佐之男|大國主|稻荷|伊邪那岐|伊邪那美|八幡|猿田彥|建御雷|天宇受賣|少彥名|迦具土|木花開耶姬|瓊瓊杵|保食神|水波能賣|志那都比古|海幸彥|山幸彥|宗像三女神|火遠理|菊理媛/.test(zh)) return 'japanese';
    if (/梵天|濕婆|毗濕奴|象鼻神|迦尼薩|難近母|吉祥天女|妙音天女|閻摩|因陀羅|阿耆尼|伐樓那|伐由|蘇利耶|旃陀羅|迦樓羅|哈奴曼|迦梨|卡莉/.test(zh)) return 'sanskrit';
    if (/亞瑟王|梅林|摩根勒菲|湖中仙子|薇薇安|格妮薇兒|蘭斯洛特|高文|珀西瓦爾|崔斯坦|綠騎士|吉爾德拉米爾/.test(zh)) return 'english';
    if (/羽蛇神|庫庫爾坎|奎茲爾科亞特爾|特斯卡特利波卡|威齊洛波契特利|特拉洛克|查克|希佩托特克|托納蒂烏|米克特蘭特庫特利|科亞特利庫埃|查爾奇烏特利奎/.test(zh)) return 'mesoamerica';
    if (/因蒂|帕查卡馬克|帕查瑪瑪|維拉科查|瑪瑪基利亞|伊拉帕|蘇佩|通帕|曼科·卡帕克|瑪瑪·奧克略|烏爾卡帕查/.test(zh)) return 'inca_quechua';
    if (/佩倫|韋萊斯|達日博格|莫科什|斯瓦羅格|拉達|莫拉納|斯特里博格|切爾諾博格|別洛博格|西瑪爾格爾|雅利洛/.test(zh)) return 'russian';
    if (/奧圖姆|阿胡拉|阿里曼|密特拉|阿娜希塔|提什特亞|阿塔爾|沃胡·瑪納|阿莎·瓦希什塔|斯潘塔·阿爾邁蒂|哈羅瓦塔特|阿梅雷塔特/.test(zh)) return 'persian';
    if (/奧里莎|奧倫米拉|奧貢|香戈|奧順|耶瑪雅|奧雅|埃舒|巴巴盧·阿耶|奧索西|奧洛昆|奧巴塔拉/.test(zh)) return 'africa';
  }

  return 'chinese';
}

// 文化專屬 CSS 樣式映射
function getCultureClass(cultureId) {
  const c = resolveCultureKey(cultureId);
  if (c === 'chinese') return 'cult-chinese';
  if (c === 'japanese') return 'cult-japanese';
  if (c === 'grecolatin') return 'cult-grecolatin';
  if (c === 'egyptian') return 'cult-egyptian';
  if (c === 'persian') return 'cult-persian';
  if (c === 'arabic') return 'cult-arabic';
  if (c === 'sanskrit') return 'cult-sanskrit';
  if (c === 'indigenous_taiwan') return 'cult-indigenous';
  if (c === 'mesoamerica') return 'cult-mesoamerica';
  if (c === 'inca_quechua') return 'cult-inca';
  if (c === 'africa') return 'cult-africa';
  if (c === 'norse_german') return 'cult-german';
  if (c === 'english') return 'cult-literature';
  if (c === 'french') return 'cult-french';
  if (c === 'spanish') return 'cult-spanish';
  if (c === 'italian') return 'cult-italian';
  if (c === 'russian') return 'cult-russian';
  return 'cult-chinese';
}

function getVesselClass(cultureId) {
  const c = resolveCultureKey(cultureId);
  if (c === 'chinese') return 'vessel-chinese';
  if (c === 'japanese') return 'vessel-japanese';
  if (c === 'grecolatin') return 'vessel-grecolatin';
  if (c === 'egyptian') return 'vessel-egyptian';
  if (c === 'persian') return 'vessel-persian';
  if (c === 'arabic') return 'vessel-arabic';
  if (c === 'sanskrit') return 'vessel-sanskrit';
  if (c === 'indigenous_taiwan') return 'vessel-indigenous';
  if (c === 'mesoamerica') return 'vessel-mesoamerica';
  if (c === 'inca_quechua') return 'vessel-inca';
  if (c === 'africa') return 'vessel-africa';
  if (c === 'english') return 'vessel-literature';
  if (c === 'french') return 'vessel-french';
  if (c === 'norse_german') return 'vessel-german';
  if (c === 'spanish') return 'vessel-spanish';
  if (c === 'italian') return 'vessel-italian';
  if (c === 'russian') return 'vessel-russian';
  return 'vessel-chinese';
}

// 切片控制器 (Slice Controller)
window.sliceController = {
  goToSlice(sliceIndex) {
    if (sliceIndex < 0 || sliceIndex > 6) return;
    currentSliceIndex = sliceIndex;

    // 音效提示 (防禦性包覆，絕不阻斷 UI 切換)
    try {
      if (window.soundEngine) {
        if (sliceIndex === 1) {
          window.soundEngine.playSingingBowl();
        } else {
          window.soundEngine.playCardFlip();
        }
      }
    } catch (err) {
      console.warn('Sound play bypassed:', err);
    }

    // 若即將進入第三幕，在切片啟用前先同步設置好文明專屬祈禱場景（零延遲無縫顯現）
    if (sliceIndex === 3) {
      try {
        prepareSlice3PrayerScene();
      } catch (e) {
        console.warn('prepareSlice3PrayerScene error:', e);
      }
    }

    // 切換顯示切片
    for (let i = 0; i <= 6; i++) {
      const sliceEl = document.getElementById(`oracleSlice${i}`);
      if (sliceEl) {
        sliceEl.classList.toggle('active', i === sliceIndex);
      }
    }

    // 平滑滾動至甲板頂部
    const deck = document.getElementById('oracleSliceDeck');
    if (deck) {
      deck.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // 觸發該切片專屬渲染
    try {
      onEnterSlice(sliceIndex);
    } catch (err) {
      console.error('Error on entering slice:', err);
    }
  }
};

// 進入切片時的渲染邏輯
function onEnterSlice(sliceIndex) {
  switch (sliceIndex) {
    case 0:
      renderZenQuote();
      break;
    case 1: {
      const slice1 = document.getElementById('oracleSlice1');
      if (slice1) {
        slice1.classList.remove('active');
        void slice1.offsetWidth;
        slice1.classList.add('active');
      }
      renderDomainsAndScenarios();
      break;
    }
    case 2: {
      const slice2 = document.getElementById('oracleSlice2');
      if (slice2) {
        slice2.classList.remove('active');
        void slice2.offsetWidth;
        slice2.classList.add('active');
      }
      renderDeitySelector();
      break;
    }
    case 3:
      triggerDeitySummonStage();
      break;
    case 4:
      setupCulturalRitualArena();
      break;
    case 5:
      renderArtifactVesselReveal(currentDrawnPoem);
      break;
    case 6:
      renderJourneyRecapLedger();
      break;
  }
}

/* --------------------------------------------------------------------------
   Slice 0: 開場箴言 (Zen Quote)
   -------------------------------------------------------------------------- */
let currentZenIndex = 0;
let zenTimer = null;

function renderZenQuote() {
  const quoteText = document.getElementById('zenQuoteText');
  const quoteAuthor = document.getElementById('zenQuoteAuthor');
  const q = ZEN_QUOTES[currentZenIndex % ZEN_QUOTES.length];

  if (!quoteText) return;

  // 1. 移除動畫 class 並重置作者透明度
  quoteText.classList.remove('animate-settle');
  if (quoteAuthor) {
    quoteAuthor.classList.remove('visible');
    quoteAuthor.textContent = '';
  }

  // 強制觸發重繪 (Reflow) 以重啟 keyframe 動畫
  void quoteText.offsetWidth;

  // 2. 注入金句並觸發從大到小停頓收斂動畫
  quoteText.textContent = `「${q.text.replace(/^[「」]/g, '')}」`;
  quoteText.classList.add('animate-settle');

  // 3. 在金句定格收斂縮小之時 (約 1.2 秒)，優雅浮現作者出處
  if (zenTimer) clearTimeout(zenTimer);
  zenTimer = setTimeout(() => {
    if (quoteAuthor) {
      quoteAuthor.textContent = q.author;
      quoteAuthor.classList.add('visible');
    }
  }, 1200);
}

function nextZenQuote() {
  currentZenIndex = (currentZenIndex + 1) % ZEN_QUOTES.length;
  try {
    if (window.soundEngine) window.soundEngine.playChime();
  } catch (e) {}
  renderZenQuote();
}

/* --------------------------------------------------------------------------
   Slice 1: 澄心提問 (Questions & Micro-Scenarios)
   -------------------------------------------------------------------------- */
function renderDomainsAndScenarios() {
  const domainsContainer = document.getElementById('domainsGrid');
  const scenariosSection = document.getElementById('scenariosSection');
  const domainHint = document.getElementById('domainSelectHint');
  const nextBtn = document.getElementById('slice1NextBtn');
  if (!domainsContainer) return;

  const domains = window.oracleData.domainsMap;

  // 1. 渲染 7 大領域
  domainsContainer.innerHTML = '';
  Object.keys(domains).forEach(key => {
    const d = domains[key];
    const card = document.createElement('div');
    card.className = `domain-card ${key === selectedDomain ? 'selected' : ''}`;
    card.innerHTML = `
      <span class="domain-icon">${d.icon}</span>
      <div class="domain-name">${d.name}</div>
      <div class="domain-desc">${d.desc}</div>
    `;
    card.addEventListener('click', () => {
      window.soundEngine.playChime();
      selectedDomain = key;
      document.querySelectorAll('.domain-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      // 展開第二階段：細分微情境 (Option A: 一個一個選)
      if (domainHint) domainHint.classList.add('hidden');
      if (scenariosSection) {
        scenariosSection.classList.remove('hidden');
      }

      const scenariosTitle = document.getElementById('scenariosTitle');
      if (scenariosTitle) {
        scenariosTitle.textContent = `❖ 困局細分微情境（精準對焦【${d.name}】命運指引）：`;
      }

      renderScenarioChipsForDomain(key);
      updateSelectedInquiryBadge();

      // 微幅平滑捲動，讓展開的微情境自然進入問事者視線中央
      setTimeout(() => {
        if (scenariosSection) {
          scenariosSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 150);
    });
    domainsContainer.appendChild(card);
  });

  // 2. 判斷是否有已選取的領域（初次進入為未選狀態）
  if (selectedDomain && domains[selectedDomain]) {
    if (domainHint) domainHint.classList.add('hidden');
    if (scenariosSection) scenariosSection.classList.remove('hidden');
    renderScenarioChipsForDomain(selectedDomain);
    updateSelectedInquiryBadge();
    if (nextBtn) {
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
    }
  } else {
    // 尚未選擇大方向：隱藏微情境，顯示提示
    if (domainHint) domainHint.classList.remove('hidden');
    if (scenariosSection) scenariosSection.classList.add('hidden');
    const badge = document.getElementById('selectedInquiryBadge');
    if (badge) badge.textContent = '請先選取上方人生方向';
    if (nextBtn) {
      nextBtn.style.opacity = '0.5';
      nextBtn.style.pointerEvents = 'none';
    }
  }
}

function renderScenarioChipsForDomain(domainKey) {
  const scenariosContainer = document.getElementById('scenarioChips');
  const nextBtn = document.getElementById('slice1NextBtn');
  if (!scenariosContainer) return;
  scenariosContainer.innerHTML = '';

  const scenarios = window.oracleData.domainsMap[domainKey]?.scenarios || {};
  const scenarioKeys = Object.keys(scenarios);
  if (!selectedScenario || !scenarios[selectedScenario]) {
    selectedScenario = scenarioKeys[0];
  }

  scenarioKeys.forEach((sKey, idx) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `scenario-chip ${sKey === selectedScenario ? 'selected' : ''}`;
    chip.style.animationDelay = `${idx * 0.05}s`;
    chip.textContent = scenarios[sKey];
    chip.addEventListener('click', () => {
      window.soundEngine.playWoodenBlocks();
      selectedScenario = sKey;
      document.querySelectorAll('.scenario-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      updateSelectedInquiryBadge();
      if (nextBtn) {
        nextBtn.style.opacity = '1';
        nextBtn.style.pointerEvents = 'auto';
      }
    });
    scenariosContainer.appendChild(chip);
  });

  if (nextBtn) {
    nextBtn.style.opacity = '1';
    nextBtn.style.pointerEvents = 'auto';
  }
}

function updateSelectedInquiryBadge() {
  const badge = document.getElementById('selectedInquiryBadge');
  if (!badge) return;
  if (!selectedDomain || !window.oracleData.domainsMap[selectedDomain]) {
    badge.textContent = '請先選取上方人生方向';
    return;
  }
  const dName = window.oracleData.domainsMap[selectedDomain].name;
  const sName = window.oracleData.domainsMap[selectedDomain].scenarios[selectedScenario] || '命運指引';
  badge.textContent = `${dName} · ${sName}`;
}

/* --------------------------------------------------------------------------
   Slice 2: 挑選神明 (24 Deities per Culture)
   -------------------------------------------------------------------------- */
function renderDeitySelector() {
  const culturesGrid = document.getElementById('culturesGrid');
  const deitiesSection = document.getElementById('deitiesSection');
  const cultureHint = document.getElementById('cultureSelectHint');
  const deitiesDeckTitle = document.getElementById('deitiesDeckTitle');
  if (!culturesGrid) return;

  const languages = window.oracleData.getLanguages();

  // 1. 渲染 17 大世界經典文明神聖矩陣 (無水平滾動條，整齊平鋪)
  culturesGrid.innerHTML = '';
  languages.forEach(lang => {
    const card = document.createElement('div');
    const isSelected = selectedCulture === lang.id;
    card.className = `culture-pantheon-card ${isSelected ? 'selected' : ''}`;
    
    const nameParts = lang.name_zh.split('·');
    const mainName = nameParts[0] || lang.name_zh;
    const subName = nameParts[1] || '神聖殿堂神諭';

    card.innerHTML = `
      <span class="culture-card-icon">${lang.icon || '🏛️'}</span>
      <div class="culture-card-name serif">${mainName}</div>
      <div class="culture-card-sub" title="${subName}">${subName}</div>
    `;

    card.addEventListener('click', () => {
      window.soundEngine?.playCardFlip();
      selectedCulture = lang.id;
      document.querySelectorAll('.culture-pantheon-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      // 展開第二階段：推開該文明神殿大門，綻放 24 位神祇
      if (cultureHint) cultureHint.classList.add('hidden');
      if (deitiesSection) deitiesSection.classList.remove('hidden');

      if (deitiesDeckTitle) {
        deitiesDeckTitle.textContent = `❖ 【${mainName}】殿堂 · 24 尊智慧神祇 ❖`;
      }

      renderDeityCardsForCulture(lang.id);

      // 微幅平滑捲動，讓神明卡片滑入問事者視線中央
      setTimeout(() => {
        if (deitiesSection) {
          deitiesSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 150);
    });

    culturesGrid.appendChild(card);
  });

  // 2. 判斷是否有已選取的文明（初次進入為未選狀態）
  if (selectedCulture) {
    if (cultureHint) cultureHint.classList.add('hidden');
    if (deitiesSection) deitiesSection.classList.remove('hidden');
    const langObj = languages.find(l => l.id === selectedCulture);
    const mainName = langObj ? langObj.name_zh.split('·')[0] : '神聖';
    if (deitiesDeckTitle) deitiesDeckTitle.textContent = `❖ 【${mainName}】殿堂 · 24 尊智慧神祇 ❖`;
    renderDeityCardsForCulture(selectedCulture);
  } else {
    // 尚未選擇文明：隱藏神明卡片，顯示指引提示
    if (cultureHint) cultureHint.classList.remove('hidden');
    if (deitiesSection) deitiesSection.classList.add('hidden');
  }
}

function renderDeityCardsForCulture(cultureId) {
  const deitiesGrid = document.getElementById('deitySelectGrid');
  if (!deitiesGrid) return;
  deitiesGrid.innerHTML = '';

  const deities = window.oracleData.getDeities(cultureId);
  if (!deities || deities.length === 0) {
    deitiesGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: #9ca3af; padding: 24px;">此文明神祇凝聚中...</div>`;
    return;
  }

  // 預設選中第一位神明 (若尚未選中該文明的神祇)
  if (!selectedDeity || selectedDeity.culture_key !== cultureId) {
    selectedDeity = { ...deities[0], culture_key: cultureId };
  }

  deities.forEach(deity => {
    const isSelected = selectedDeity && selectedDeity.id === deity.id && selectedDeity.culture_key === cultureId;
    const card = document.createElement('div');
    card.className = `deity-select-card ${isSelected ? 'selected' : ''}`;
    card.innerHTML = `
      <img class="deity-avatar-thumb" src="${deity.imagePath}" alt="${deity.zh}" loading="lazy" />
      <div class="deity-title-zh serif">${deity.zh}</div>
      <div class="deity-title-en">${deity.en || ''}</div>
      <div class="deity-role-desc" title="${deity.role || ''}">${deity.role || ''}</div>
    `;
    // 滑鼠移入：彈出「PDF 箋注小視窗」並同步更新下方展示條
    card.addEventListener('mouseenter', () => {
      showDeityHoverPopover(deity, cultureId, card);
      updateSelectedDeityBanner(deity, cultureId);
    });
    // 滑鼠移出：隱藏「PDF 箋注小視窗」
    card.addEventListener('mouseleave', () => {
      hideDeityHoverPopover();
    });
    // 滑鼠點選鎖定
    card.addEventListener('click', () => {
      hideDeityHoverPopover();
      window.soundEngine.playCardFlip();
      selectedDeity = { ...deity, culture_key: cultureId };
      document.querySelectorAll('.deity-select-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      updateSelectedDeityBanner(deity, cultureId);
    });
    // 雙擊直接開啟中央神祇法相確認光幕
    card.addEventListener('dblclick', () => {
      hideDeityHoverPopover();
      selectedDeity = { ...deity, culture_key: cultureId };
      openDeityConfirmModal();
    });
    deitiesGrid.appendChild(card);
  });

  deitiesGrid.onmouseleave = () => {
    hideDeityHoverPopover();
    updateSelectedDeityBanner(selectedDeity, selectedCulture);
  };

  updateSelectedDeityBanner();
}

// 懸浮 PDF 箋注智慧定位與展示 (Hover Popover Annotation)
function showDeityHoverPopover(deity, cultureId, cardEl) {
  const popover = document.getElementById('deityHoverPopover');
  const arrow = document.getElementById('popoverArrow');
  if (!popover || !cardEl) return;

  const cultKey = cultureId || deity.culture_key || selectedCulture;
  const langObj = window.oracleData.getLanguages().find(l => l.id === cultKey);
  const cultName = langObj ? langObj.name_zh.split('·')[0] : (deity.culture_name || '神聖文明');

  const cultEl = document.getElementById('popoverCulture');
  const titleZhEl = document.getElementById('popoverTitleZh');
  const titleEnEl = document.getElementById('popoverTitleEn');
  const roleEl = document.getElementById('popoverRole');
  const loreEl = document.getElementById('popoverLore');

  if (cultEl) cultEl.textContent = `${langObj ? langObj.icon : '🏛️'} ${cultName}`;
  if (titleZhEl) titleZhEl.textContent = deity.zh;
  if (titleEnEl) titleEnEl.textContent = deity.en || '';
  if (roleEl) roleEl.textContent = `司職：${deity.role || '庇佑天下・命運守護'}`;
  if (loreEl) {
    const domainNames = {
      career: '事業與求前程',
      love: '情感正緣與相守',
      wealth: '財富增益與聚守',
      study: '學業功名與考第',
      health: '身心調和與安康',
      home: '家宅吉慶與安寧',
      decision: '關鍵抉擇與破局'
    };
    const dStr = domainNames[selectedDomain] || '心靈祈願';
    loreEl.textContent = `「${deity.zh}箋注：護佑您於【${dStr}】中破除迷障，吉慶自現。」`;
  }

  // 智慧空間定位 (Smart Positioning: 居中、防出界、上下自動翻轉)
  const rect = cardEl.getBoundingClientRect();
  const popoverWidth = 290;
  const popoverHeight = 165;

  let left = rect.left + (rect.width / 2) - (popoverWidth / 2);
  left = Math.max(12, Math.min(window.innerWidth - popoverWidth - 12, left));

  // 優先置於卡片上方，若空間不足翻轉至下方
  let top = rect.top - popoverHeight - 12;
  let isAbove = true;

  if (top < 12) {
    top = rect.bottom + 12;
    isAbove = false;
  }

  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;

  // 指針小三角微調指向卡片水平中心
  if (arrow) {
    const arrowOffset = Math.max(16, Math.min(popoverWidth - 28, (rect.left + rect.width / 2) - left - 6));
    arrow.style.left = `${arrowOffset}px`;
    if (isAbove) {
      arrow.className = 'popover-arrow arrow-bottom';
    } else {
      arrow.className = 'popover-arrow arrow-top';
    }
  }

  popover.classList.add('visible');
  popover.setAttribute('aria-hidden', 'false');
}

function hideDeityHoverPopover() {
  const popover = document.getElementById('deityHoverPopover');
  if (popover) {
    popover.classList.remove('visible');
    popover.setAttribute('aria-hidden', 'true');
  }
}

// 捲動時自動隱藏浮窗，避免漂移
window.addEventListener('scroll', hideDeityHoverPopover, { passive: true });

function updateSelectedDeityBanner(customDeity, customCultureKey) {
  const d = customDeity || selectedDeity;
  if (!d) return;

  const cultKey = customCultureKey || d.culture_key || selectedCulture;
  const langObj = window.oracleData.getLanguages().find(l => l.id === cultKey);
  const cultName = langObj ? langObj.name_zh : (d.culture_name || '神聖殿堂');

  const bannerImg = document.getElementById('selectedDeityBannerImg');
  const bannerTitle = document.getElementById('selectedDeityBannerTitle');
  const bannerDesc = document.getElementById('selectedDeityBannerDesc');

  if (bannerImg) bannerImg.src = d.imagePath;
  if (bannerTitle) bannerTitle.textContent = `${d.zh} (${d.en || ''})`;
  if (bannerDesc) {
    bannerDesc.innerHTML = `
      <span style="color: var(--gold-300); font-weight: 600;">${cultName}</span> ｜ 
      <span style="color: #e5e7eb;">司職：${d.role || '庇佑與命運引導'}</span>
    `;
  }
}

// 產生針對神明與當前問事領域的專屬神聖賜福開示
function generateDeityBlessing(deity, domain) {
  const domainNames = {
    career: '事業發展與功名',
    love: '情感緣分與心靈',
    wealth: '財富機遇與聚散',
    study: '學業進修與功名',
    health: '身心安康與調和',
    home: '家宅平安與和睦',
    decision: '重大抉擇與關鍵轉折'
  };
  const dText = domainNames[domain] || '此刻心之所向';
  return `「${deity.zh}靈光垂照：在【${dText}】的迷津之中，心若澄明，吉凶自有轉機。願以此神聖之眼，助您看破迷霧、開展光明前路。」`;
}

// 開啟畫面正中央神明法相確認光幕
function openDeityConfirmModal() {
  if (!selectedDeity) {
    const deities = window.oracleData.getDeities(selectedCulture);
    if (deities && deities.length > 0) {
      selectedDeity = { ...deities[0], culture_key: selectedCulture };
    } else {
      return;
    }
  }

  const modal = document.getElementById('deityConfirmModal');
  const imgEl = document.getElementById('deityConfirmImg');
  const titleEl = document.getElementById('deityConfirmTitle');
  const enEl = document.getElementById('deityConfirmEn');
  const cultEl = document.getElementById('deityConfirmCulture');
  const roleEl = document.getElementById('deityConfirmRole');
  const oracleEl = document.getElementById('deityConfirmOracleText');

  const langObj = window.oracleData.getLanguages().find(l => l.id === (selectedDeity.culture_key || selectedCulture));
  const cultName = langObj ? langObj.name_zh : (selectedDeity.culture_name || '神聖殿堂');

  const nameSpan = document.getElementById('deityConfirmNameSpan');
  if (nameSpan) nameSpan.textContent = selectedDeity.zh;

  if (imgEl) imgEl.src = selectedDeity.imagePath;
  if (titleEl) titleEl.textContent = selectedDeity.zh;
  if (enEl) enEl.textContent = selectedDeity.en ? `${selectedDeity.en} · 守護導師` : '神聖智慧守護者';
  if (cultEl) cultEl.textContent = `${cultName} · 神聖法座`;
  if (roleEl) roleEl.textContent = `司職：${selectedDeity.role || '庇佑天下・啟示吉凶'}`;
  if (oracleEl) oracleEl.textContent = generateDeityBlessing(selectedDeity, selectedDomain);

  try {
    prepareSlice3PrayerScene();
  } catch (e) {}

  if (modal) {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
  }

  try {
    if (window.soundEngine) window.soundEngine.playBowl();
  } catch (e) {}
}

function closeDeityConfirmModal() {
  const modal = document.getElementById('deityConfirmModal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
}

/* --------------------------------------------------------------------------
   Slice 3: 神明祈請與顯聖降臨儀式 (Prayer & Elemental Manifestation)
   -------------------------------------------------------------------------- */
let deityPrayerTimer = null;

function getDeityElement(deity) {
  if (!deity) return 'celestial';
  const text = ((deity.zh || '') + ' ' + (deity.en || '') + ' ' + (deity.role || '') + ' ' + (deity.id || '')).toLowerCase();
  
  // 1. 水 / 海洋 / 湖泉
  if (/海|水|釣|湖|泉|河|津|魚|波|雨|洋|mazu|poseidon|water|ocean|sea|river|lake|neptune|inle|chalchiuhtlicue|njord|tefnut/.test(text)) {
    return 'water';
  }
  // 2. 火 / 雷霆 / 戰爭 / 太陽
  if (/火|雷|戰|武|兵|日|炎|烈|電|矛|劍|刀|nezha|ares|thor|mars|flame|fire|war|sun|thunder|lightning|ra|huitzilopochtli|shango|vulcan|sekhmet/.test(text)) {
    return 'fire';
  }
  // 3. 幽冥 / 大地深淵 / 冥界 / 陰影
  if (/冥|死|幽|地|陰|墓|夜|骨|魂|獄|深淵|anubis|hades|osiris|yama|underworld|death|shadow|pluto|hel|mictlantecuhtli|chthonic|morrigan/.test(text)) {
    return 'underworld';
  }
  // 4. 自然 / 森林 / 豐收 / 萬靈生機
  if (/木|林|森|草|樹|獸|春|山|鹿|農|豐收|穀|大地|綠人|green_man|nature|druid|earth|forest|plant|pan|artemis|cernunnos|freyja|demeter|dionysus/.test(text)) {
    return 'nature';
  }
  // 5. 天界光明 (智慧、光芒、天界、創世、太虛)
  return 'celestial';
}

function setSlice3State(state) {
  // state: 'prayer' | 'unmanifested' | 'manifested'
  const prayerState = document.getElementById('deityPrayerState');
  const unmanifestedState = document.getElementById('deityUnmanifestedState');
  const manifestedStage = document.getElementById('deityManifestedStage');

  if (prayerState) prayerState.classList.toggle('active', state === 'prayer');
  if (unmanifestedState) unmanifestedState.classList.toggle('active', state === 'unmanifested');
  if (manifestedStage) manifestedStage.classList.toggle('active', state === 'manifested');
}

// 17 大文明專屬祈請聖境與祝禱詞設定 (17 Cultural Sacred Prayer Configurations)
const CULTURAL_PRAYER_CONFIGS = {
  chinese: {
    image: 'prayer_images/sacred_prayer_chinese.webp',
    badge: '焚香叩首 · 默禱神明',
    chant: '善信誠心澄慮，手持清香三柱，叩請【<span id="prayerDeityName" class="gold-text">{name}</span>】感應垂憐，降臨法壇指點迷津……'
  },
  indigenous_taiwan: {
    image: 'prayer_images/sacred_prayer_indigenous.webp',
    badge: '敬獻甘露 · 呼召祖靈',
    chant: '族人敬獻高山甘露，凝視神聖火光，呼請祖靈【<span id="prayerDeityName" class="gold-text">{name}</span>】破空降臨，庇佑大地子民……'
  },
  japanese: {
    image: 'prayer_images/sacred_prayer_japanese.webp',
    badge: '二拍合掌 · 肅穆請神',
    chant: '肅穆合掌二拍手，心如明鏡無塵，謹請高天原【<span id="prayerDeityName" class="gold-text">{name}</span>】御神靈降臨指引……'
  },
  egyptian: {
    image: 'prayer_images/sacred_prayer_egyptian.webp',
    badge: '朝向金陽 · 叩禱九柱',
    chant: '燃點神聖乳香，朝向初升金陽，叩請九柱至尊【<span id="prayerDeityName" class="gold-text">{name}</span>】法相現前……'
  },
  greek: {
    image: 'prayer_images/sacred_prayer_greek.webp',
    badge: '奧林帕斯 · 聖火祈福',
    chant: '點燃奧林帕斯不滅聖火，敬獻神油，祈請天界【<span id="prayerDeityName" class="gold-text">{name}</span>】賜予命運的神諭之光……'
  },
  grecolatin: {
    image: 'prayer_images/sacred_prayer_greek.webp',
    badge: '奧林帕斯 · 聖火祈福',
    chant: '點燃奧林帕斯不滅聖火，敬獻神油，祈請天界【<span id="prayerDeityName" class="gold-text">{name}</span>】賜予命運的神諭之光……'
  },
  norse_german: {
    image: 'prayer_images/sacred_prayer_norse.webp',
    badge: '手握盧恩 · 呼喚眾神',
    chant: '點燃瓦爾哈拉之火，手握神聖盧恩，呼喚【<span id="prayerDeityName" class="gold-text">{name}</span>】於風暴與極光中顯聖……'
  },
  german: {
    image: 'prayer_images/sacred_prayer_norse.webp',
    badge: '手握盧恩 · 呼喚眾神',
    chant: '點燃瓦爾哈拉之火，手握神聖盧恩，呼喚【<span id="prayerDeityName" class="gold-text">{name}</span>】於風暴與極光中顯聖……'
  },
  sanskrit: {
    image: 'prayer_images/sacred_prayer_sanskrit.webp',
    badge: '持誦梵音 · 火祭祈願',
    chant: '點燃神聖火祭，持誦無上唵字，叩請【<span id="prayerDeityName" class="gold-text">{name}</span>】大悲垂慈，梵光普照……'
  },
  arabic: {
    image: 'prayer_images/sacred_prayer_arabic.webp',
    badge: '大漠星穹 · 虔敬求道',
    chant: '仰望浩瀚大漠星穹，燃點沒藥芬芳，祈請至善智慧【<span id="prayerDeityName" class="gold-text">{name}</span>】開解迷津……'
  },
  persian: {
    image: 'prayer_images/sacred_prayer_persian.webp',
    badge: '聖火心燈 · 祈求光明',
    chant: '面向永恆光明聖火，摒除一切黑暗虛妄，虔誠叩請光明之主【<span id="prayerDeityName" class="gold-text">{name}</span>】賜福……'
  },
  english: {
    image: 'prayer_images/sacred_prayer_english.webp',
    badge: '阿瓦隆聖境 · 虔心祈請',
    chant: '撥開阿瓦隆重重迷霧，敬獻橡樹金枝，召請聖境守護者【<span id="prayerDeityName" class="gold-text">{name}</span>】顯靈指路……'
  },
  french: {
    image: 'prayer_images/sacred_prayer_french.webp',
    badge: '橡樹古林 · 自然祭典',
    chant: '吹響神聖森林號角，敬獻槲寄生之露，祈請古林尊神【<span id="prayerDeityName" class="gold-text">{name}</span>】聽聞呼召……'
  },
  italian: {
    image: 'prayer_images/sacred_prayer_italian.webp',
    badge: '天門神鑰 · 萬神祈安',
    chant: '仰望天門神光穹頂，轉動雅努斯命運神鑰，叩請【<span id="prayerDeityName" class="gold-text">{name}</span>】敞開未來之門……'
  },
  spanish: {
    image: 'prayer_images/sacred_prayer_spanish.webp',
    badge: '山海聖境 · 太陽花祈願',
    chant: '高舉驅邪太陽神花，敬拜巍峨群山，祈請天地守護神【<span id="prayerDeityName" class="gold-text">{name}</span>】賜予啟發……'
  },
  inca_quechua: {
    image: 'prayer_images/sacred_prayer_inca.webp',
    badge: '安地斯山巔 · 敬奉大地',
    chant: '登上安地斯神聖山巔，敬獻大地之母神露，叩請太陽神【<span id="prayerDeityName" class="gold-text">{name}</span>】光輝普照……'
  },
  mesoamerica: {
    image: 'prayer_images/sacred_prayer_mesoamerica.webp',
    badge: '金字塔天壇 · 太陽神曆',
    chant: '燃起神聖柯巴香煙，轉動太陽神曆石盤，叩請至高神祇【<span id="prayerDeityName" class="gold-text">{name}</span>】賜予神示……'
  },
  russian: {
    image: 'prayer_images/sacred_prayer_russian.webp',
    badge: '斯拉夫雪原 · 迎春火祭',
    chant: '圍繞神聖橡木圖騰，點燃迎春篝火，叩請斯拉夫尊神【<span id="prayerDeityName" class="gold-text">{name}</span>】賜下祥和之光……'
  },
  africa: {
    image: 'prayer_images/sacred_prayer_africa.webp',
    badge: '奧里莎神壇 · 鼓音通靈',
    chant: '搖動神聖預言簽盤，聆聽大地鼓音律動，虔心叩請神尊【<span id="prayerDeityName" class="gold-text">{name}</span>】指引天命……'
  }
};

// 17 大文明專屬未降臨試煉哲思 (17 Cultural Divine Trial Lore)
const CULTURAL_UNMANIFESTED_CONFIGS = {
  chinese: {
    image: 'prayer_images/sacred_trial_eastern.webp',
    title: '❖ 九霄雲深 · 靈台需澄 ❖',
    notice: '感應所示：吉時未至，善信靈台微有波瀾。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】法身暫隱於九霄雲煙，特試向道至誠。'
  },
  indigenous_taiwan: {
    image: 'prayer_images/sacred_trial_eastern.webp',
    title: '❖ 聖山起霧 · 祖靈試煉 ❖',
    notice: '深山起霧，山嵐深鎖。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】法相隱於迷霧之巔。長老有云：心若澄淨如山泉，祖靈方現身指路。'
  },
  japanese: {
    image: 'prayer_images/sacred_trial_eastern.webp',
    title: '❖ 天岩戶隱 · 幽谷滌心 ❖',
    notice: '天岩戶微闔，神光暫斂於高天原深處。<br/>善信宜淨手滌心、二拍合掌，靜候【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】靈光破石而出。'
  },
  sanskrit: {
    image: 'prayer_images/sacred_trial_eastern.webp',
    title: '❖ 摩耶幻影 · 入定收神 ❖',
    notice: '世間萬象皆為摩耶幻影，【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】法身暫入無相禪定。<br/>善信當調息收攝雜念，方得感召梵天光明。'
  },
  greek: {
    image: 'prayer_images/sacred_trial_western.webp',
    title: '❖ 德爾菲迷霧 · 靜待心澄 ❖',
    notice: '德爾菲神泉蒸騰起命運迷霧，【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】於天穹觀照你的虔敬。<br/>待心鏡明澈，神諭自會撥雲見日。'
  },
  grecolatin: {
    image: 'prayer_images/sacred_trial_western.webp',
    title: '❖ 德爾菲迷霧 · 靜待心澄 ❖',
    notice: '德爾菲神泉蒸騰起命運迷霧，【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】於天穹觀照你的虔敬。<br/>待心鏡明澈，神諭自會撥雲見日。'
  },
  italian: {
    image: 'prayer_images/sacred_trial_western.webp',
    title: '❖ 命運閉門 · 審視初心 ❖',
    notice: '命運之門緊鎖，雅努斯神鑰暫未轉動。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】正在審視你過去的決心與對未來的真正信念。'
  },
  english: {
    image: 'prayer_images/sacred_trial_western.webp',
    title: '❖ 阿瓦隆迷霧 · 堅守信念 ❖',
    notice: '阿瓦隆湖面重重迷霧深鎖，守護者暫隱其光。<br/>唯有心懷純淨信念的求索者，方能渡過迷霧之湖迎向【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】。'
  },
  french: {
    image: 'prayer_images/sacred_trial_western.webp',
    title: '❖ 古林深眠 · 大地沈思 ❖',
    notice: '古老森林陷入沉眠，神聖槲寄生隱於陰影。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】正在考驗你對大地古老法則的虔誠與敬畏。'
  },
  spanish: {
    image: 'prayer_images/sacred_trial_western.webp',
    title: '❖ 群山雷雲 · 太陽花隱 ❖',
    notice: '崇山峻嶺雷雲密布，山神暫斂威儀。<br/>唯有跨越心靈懸崖者，方能迎來【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】的神聖啟迪。'
  },
  egyptian: {
    image: 'prayer_images/sacred_trial_desert.webp',
    title: '❖ 冥府夜行 · 靜候金陽 ❖',
    notice: '太陽金陽暫沉於西方重泉，【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】威光收斂。<br/>法老箴言：耐心守候黎明者，方得重迎晨曦引路。'
  },
  arabic: {
    image: 'prayer_images/sacred_trial_desert.webp',
    title: '❖ 大漠狂沙 · 守護心燈 ❖',
    notice: '狂風掠過大漠，漫天黃沙暫蔽星月。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】試煉你心靈的定力，狂沙散盡之時，真理方顯。'
  },
  persian: {
    image: 'prayer_images/sacred_trial_desert.webp',
    title: '❖ 聖火收斂 · 暗夜考驗 ❖',
    notice: '暗夜來臨，狂風呼嘯。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】考驗你是否能在世間幽暗中，依然堅守內心不滅的光明之火。'
  },
  norse_german: {
    image: 'prayer_images/sacred_trial_frost.webp',
    title: '❖ 瓦爾哈拉風雪 · 盧恩試煉 ❖',
    notice: '阿斯加德寒風呼嘯，彩虹橋深鎖於風雪之中。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】在暴風雪中試煉你的勇氣與純粹定力。'
  },
  german: {
    image: 'prayer_images/sacred_trial_frost.webp',
    title: '❖ 瓦爾哈拉風雪 · 盧恩試煉 ❖',
    notice: '阿斯加德寒風呼嘯，彩虹橋深鎖於風雪之中。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】在暴風雪中試煉你的勇氣與純粹定力。'
  },
  russian: {
    image: 'prayer_images/sacred_trial_frost.webp',
    title: '❖ 嚴冬深鎖 · 守望微光 ❖',
    notice: '北境漫長嚴冬深鎖大地，太陽輪轉入沉睡。<br/>善信當於風雪中守護希望之火，靜候【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】神恩復甦。'
  },
  mesoamerica: {
    image: 'prayer_images/sacred_trial_primal.webp',
    title: '❖ 雨林天幕 · 風暴考驗 ❖',
    notice: '暴雨降臨尤卡坦密林，太陽曆石盤隱入雷雲。<br/>至尊神祇【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】在暴風雨中考驗求道者的堅毅靈魂。'
  },
  inca_quechua: {
    image: 'prayer_images/sacred_trial_primal.webp',
    title: '❖ 安地斯雲瀑 · 敬候神露 ❖',
    notice: '安地斯厚重雲海吞沒了太陽神的金光，大地之母暫閉法目。<br/>誠心敬獻你的謙卑，【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】神光終將重臨。'
  },
  africa: {
    image: 'prayer_images/sacred_trial_primal.webp',
    title: '❖ 鼓音暫歇 · 熱帶洗禮 ❖',
    notice: '神聖鼓點暫息，熱帶暴雨洗滌大地。<br/>【<span id="unmanifestedDeityName" class="gold-text">{name}</span>】正在審視你的求問是否出自最澄澈的本心。'
  }
};

// 提前同步預備第三幕祈請聖境（零延遲無縫顯現，徹底消除閃爍）
function prepareSlice3PrayerScene() {
  if (!selectedDeity) {
    selectedDeity = window.oracleData?.getRandomDeity() || {
      zh: '天上聖母',
      en: 'MAZU',
      role: '大慈天后・護佑蒼生',
      culture_name: '中華與台灣民俗信仰',
      imagePath: 'god_image_webp/chinese/set1_03_mazu.webp',
      culture_key: 'chinese'
    };
  }

  const cultKey = resolveCultureKey(selectedDeity || selectedCulture);
  const prayerConfig = CULTURAL_PRAYER_CONFIGS[cultKey] || CULTURAL_PRAYER_CONFIGS.chinese;

  console.log(`🕌 [Slice 3 Prepare] 神明:【${selectedDeity.zh}】 文明判定:【${cultKey}】 畫卷:【${prayerConfig.image}】`);

  // 1. 即時套用該文明專屬神聖氛圍樣式類別（徹底消除中式預設殘留）
  const stage = document.getElementById('summonStageContainer');
  const cultClass = getCultureClass(cultKey);
  if (stage) stage.className = `summon-stage-container ${cultClass}`;

  // 2. 即時設定祈請畫卷、聖印徽標與祝禱詞
  const prayerArtwork = document.getElementById('prayerArtworkImg');
  const prayerTopTag = document.getElementById('prayerTopTagText');
  const prayerChant = document.getElementById('prayerChantText');
  const prayerName = document.getElementById('prayerDeityName');

  if (prayerArtwork && prayerConfig.image) {
    prayerArtwork.src = prayerConfig.image;
    prayerArtwork.alt = `${selectedDeity.zh} · 虔誠祈請神祇顯聖`;
    prayerArtwork.onerror = function() {
      console.warn('祈禱畫卷載入異常，自動切換至 JPG 備援:', this.src);
      if (this.src.endsWith('.webp')) {
        this.src = this.src.replace(/\.webp$/, '.jpg');
      }
    };
  }
  if (prayerTopTag && prayerConfig.badge) {
    prayerTopTag.textContent = prayerConfig.badge;
  }
  if (prayerChant && prayerConfig.chant) {
    prayerChant.innerHTML = prayerConfig.chant.replace('{name}', selectedDeity.zh);
  }
  if (prayerName) prayerName.textContent = selectedDeity.zh;

  // 3. 預載顯聖神卡與試煉界域仙境
  const unmanConfig = CULTURAL_UNMANIFESTED_CONFIGS[cultKey] || CULTURAL_UNMANIFESTED_CONFIGS.chinese;
  if (unmanConfig && unmanConfig.image) {
    const trialPreload = new Image();
    trialPreload.src = unmanConfig.image;
  }
  if (selectedDeity && selectedDeity.imagePath) {
    const deityPreload = new Image();
    deityPreload.src = selectedDeity.imagePath;
  }
}

function triggerDeitySummonStage(forceManifest = false) {
  prepareSlice3PrayerScene();

  // 智慧背景預載即將顯聖之神卡與試煉仙境 (Smart Preloading - 0秒瞬開)
  if (selectedDeity && selectedDeity.imagePath) {
    const deityPreload = new Image();
    deityPreload.src = selectedDeity.imagePath;
  }
  const cloudPreload = new Image();
  cloudPreload.src = 'prayer_images/sacred_trial_cosmic.webp';

  if (deityPrayerTimer) {
    clearTimeout(deityPrayerTimer);
    deityPrayerTimer = null;
  }

  // 嚴格切換至第一階段：合十祈請（其他狀態徹底關閉）
  setSlice3State('prayer');

  const cultKey = resolveCultureKey(selectedDeity || selectedCulture);
  const prayerConfig = CULTURAL_PRAYER_CONFIGS[cultKey] || CULTURAL_PRAYER_CONFIGS.chinese;

  // 立即套用該文明的專屬神聖氛圍樣式類別（徹底消除中式預設殘留）
  const stage = document.getElementById('summonStageContainer');
  const cultClass = getCultureClass(cultKey);
  if (stage) stage.className = `summon-stage-container ${cultClass}`;

  // 動態切換祈請畫卷、聖印徽標與祝禱詞
  const prayerArtwork = document.getElementById('prayerArtworkImg');
  const prayerTopTag = document.getElementById('prayerTopTagText');
  const prayerChant = document.getElementById('prayerChantText');
  const timerBar = document.getElementById('prayerTimerBar');
  const prayerStatus = document.getElementById('prayerStatusText');

  if (prayerArtwork && prayerConfig.image) {
    prayerArtwork.src = prayerConfig.image;
    prayerArtwork.onerror = function() {
      if (this.src.endsWith('.webp')) this.src = this.src.replace(/\.webp$/, '.jpg');
    };
  }
  if (prayerTopTag && prayerConfig.badge) {
    prayerTopTag.textContent = prayerConfig.badge;
  }
  if (prayerChant && prayerConfig.chant) {
    prayerChant.innerHTML = prayerConfig.chant.replace('{name}', selectedDeity.zh);
  }

  const prayerName = document.getElementById('prayerDeityName');
  if (prayerName) prayerName.textContent = selectedDeity.zh;

  if (prayerStatus) {
    prayerStatus.textContent = forceManifest
      ? '善信焚香澄心，至誠感通！神明即將現身（3.5 秒）……'
      : '正在感召神明法相，請靜心合十凝神（3.5 秒）……';
  }

  // 播放祈禱清心銅磬
  try {
    if (window.soundEngine) {
      window.soundEngine.playPrayerBell();
      window.soundEngine.playBowl(216, 3.5);
    }
  } catch (e) {}

  // 進度條重置並啟動平滑過渡
  if (timerBar) {
    timerBar.style.transition = 'none';
    timerBar.style.width = '0%';
    void timerBar.offsetWidth; // 強制重繪
    timerBar.style.transition = 'width 3.5s linear';
    timerBar.style.width = '100%';
  }

  // 3.5 秒後隨機判定顯聖結果
  deityPrayerTimer = setTimeout(() => {
    // 若為二次祈請或隨機成功 (80% 降臨，20% 虔心試煉)
    const isManifested = forceManifest || (Math.random() < 0.8);

    if (!isManifested) {
      // 分歧 A：神光隱退 · 虔心試煉（彈出未降臨文化專屬試煉仙境）
      const unmanConfig = CULTURAL_UNMANIFESTED_CONFIGS[cultKey] || CULTURAL_UNMANIFESTED_CONFIGS.chinese;
      const unmanTitle = document.getElementById('unmanifestedTitle');
      const unmanNotice = document.getElementById('unmanifestedNoticeText');
      const unmanArtwork = document.getElementById('unmanifestedArtworkImg');

      if (unmanTitle) unmanTitle.textContent = unmanConfig.title;
      if (unmanNotice) unmanNotice.innerHTML = unmanConfig.notice.replace('{name}', selectedDeity.zh);
      if (unmanArtwork) {
        unmanArtwork.src = unmanConfig.image || 'prayer_images/sacred_trial_western.webp';
        unmanArtwork.onerror = function() {
          if (this.src.endsWith('.webp')) this.src = this.src.replace(/\.webp$/, '.jpg');
        };
      }

      const unmanName = document.getElementById('unmanifestedDeityName');
      if (unmanName) unmanName.textContent = selectedDeity.zh;

      setSlice3State('unmanifested');
      try {
        if (window.soundEngine) window.soundEngine.playUnmanifestedMist();
      } catch (e) {}
    } else {
      // 分歧 B：神明顯聖降臨！（彈出降臨大秀）
      manifestDeity();
    }
  }, 3500);
}

// 3D 浮空全息卡牌滑鼠傾斜互動 (僅在傳統普通卡片生效，生態活化模式由 WebGL 頂點演算，嚴禁整體晃動)
function setupDeityCard3DTilt() {
  const card = document.getElementById('summonedDeityCardWrap');
  if (!card || card.dataset.tiltInit) return;
  card.dataset.tiltInit = 'true';

  card.addEventListener('mousemove', (e) => {
    // 若已啟用 2.5D 生態活化 (Living Mesh Engine)，禁止整張卡片僵硬傾斜！
    if (card.classList.contains('has-living-motion') || card.classList.contains('borderless-spirit-apparition')) {
      card.style.transform = '';
      return;
    }
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

// 17 大文明背後專屬自轉神聖圖騰法盤 (17 Cultural Sacred Rotating Mandala SVGs)
function getCulturalMandalaSvg(cultKey) {
  const c = resolveCultureKey(cultKey);
  if (c === 'mesoamerica') {
    // 阿茲特克太陽曆法巨輪 (Aztec Sun Stone Mandala)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="235" stroke="rgba(245,158,11,0.5)" stroke-width="2" fill="none" stroke-dasharray="6,4"/>
      <circle cx="250" cy="250" r="215" stroke="rgba(251,191,36,0.85)" stroke-width="4" fill="none"/>
      <circle cx="250" cy="250" r="175" stroke="rgba(245,158,11,0.6)" stroke-width="2" fill="none"/>
      <circle cx="250" cy="250" r="140" stroke="rgba(217,119,6,0.6)" stroke-width="3" fill="none" stroke-dasharray="8,6"/>
      <circle cx="250" cy="250" r="85" stroke="rgba(251,191,36,0.9)" stroke-width="3" fill="none"/>
      <g stroke="rgba(251,191,36,0.95)" stroke-width="3" fill="rgba(245,158,11,0.2)">
        <polygon points="250,15 268,48 232,48"/>
        <polygon points="250,485 268,452 232,452"/>
        <polygon points="15,250 48,268 48,232"/>
        <polygon points="485,250 452,268 452,232"/>
        <polygon points="84,84 116,92 92,116"/>
        <polygon points="416,84 408,116 384,92"/>
        <polygon points="84,416 92,384 116,408"/>
        <polygon points="416,416 384,408 408,384"/>
      </g>
      <g stroke="rgba(245,158,11,0.7)" stroke-width="2">
        <line x1="250" y1="35" x2="250" y2="465"/>
        <line x1="35" y1="250" x2="465" y2="250"/>
        <line x1="98" y1="98" x2="402" y2="402"/>
        <line x1="98" y1="402" x2="402" y2="98"/>
      </g>
      <circle cx="250" cy="250" r="40" stroke="#fef08a" stroke-width="3" fill="rgba(245,158,11,0.25)"/>
    </svg>`;
  } else if (c === 'chinese') {
    // 道家太極八卦先天神印 (Taoist Taiji Bagua Mandala)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="230" stroke="rgba(245,158,11,0.75)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="195" stroke="rgba(251,191,36,0.6)" stroke-width="2" fill="none" stroke-dasharray="12,6"/>
      <circle cx="250" cy="250" r="150" stroke="rgba(245,158,11,0.85)" stroke-width="3" fill="none"/>
      <g stroke="rgba(254,240,138,0.9)" stroke-width="3.5" stroke-linecap="round">
        <line x1="230" y1="28" x2="270" y2="28"/><line x1="230" y1="36" x2="270" y2="36"/><line x1="230" y1="44" x2="270" y2="44"/>
        <line x1="230" y1="456" x2="246" y2="456"/><line x1="254" y1="456" x2="270" y2="456"/>
        <line x1="230" y1="464" x2="246" y2="464"/><line x1="254" y1="464" x2="270" y2="464"/>
        <line x1="230" y1="472" x2="246" y2="472"/><line x1="254" y1="472" x2="270" y2="472"/>
        <line x1="28" y1="230" x2="28" y2="270"/><line x1="36" y1="230" x2="36" y2="246"/><line x1="36" y1="254" x2="36" y2="270"/><line x1="44" y1="230" x2="44" y2="270"/>
        <line x1="472" y1="230" x2="472" y2="246"/><line x1="472" y1="254" x2="472" y2="270"/><line x1="464" y1="230" x2="464" y2="270"/><line x1="456" y1="230" x2="456" y2="246"/><line x1="456" y1="254" x2="456" y2="270"/>
      </g>
      <circle cx="250" cy="250" r="80" stroke="rgba(251,191,36,0.9)" stroke-width="3" fill="rgba(245,158,11,0.15)"/>
      <path d="M 250,170 A 40,40 0 0,1 250,250 A 40,40 0 0,0 250,330 A 80,80 0 0,1 250,170 Z" fill="rgba(254,240,138,0.3)"/>
      <circle cx="250" cy="210" r="12" fill="rgba(254,240,138,0.95)"/>
      <circle cx="250" cy="290" r="12" fill="rgba(20,15,10,0.85)" stroke="#f59e0b" stroke-width="2"/>
    </svg>`;
  } else if (c === 'grecolatin') {
    // 希臘羅馬奧林帕斯太陽月桂金輪 (Olympian Laurel Solar Wheel)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="235" stroke="rgba(245,158,11,0.7)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="210" stroke="rgba(251,191,36,0.65)" stroke-width="2" fill="none" stroke-dasharray="8,4"/>
      <circle cx="250" cy="250" r="160" stroke="rgba(245,158,11,0.85)" stroke-width="4" fill="none"/>
      <g stroke="rgba(254,240,138,0.9)" stroke-width="2.5" fill="none">
        <polygon points="250,30 258,80 250,75 242,80"/>
        <polygon points="250,470 258,420 250,425 242,420"/>
        <polygon points="30,250 80,258 75,250 80,242"/>
        <polygon points="470,250 420,258 425,250 420,242"/>
        <polygon points="95,95 135,125 125,125 125,135"/>
        <polygon points="405,95 365,125 375,125 375,135"/>
        <polygon points="95,405 135,375 125,375 125,365"/>
        <polygon points="405,405 365,375 375,375 375,365"/>
      </g>
      <circle cx="250" cy="250" r="90" stroke="rgba(245,158,11,0.9)" stroke-width="3" fill="rgba(245,158,11,0.15)"/>
      <g stroke="rgba(254,240,138,0.75)" stroke-width="2">
        <line x1="250" y1="160" x2="250" y2="340"/>
        <line x1="160" y1="250" x2="340" y2="250"/>
        <line x1="186" y1="186" x2="314" y2="314"/>
        <line x1="186" y1="314" x2="314" y2="186"/>
      </g>
      <circle cx="250" cy="250" r="45" stroke="#fef08a" stroke-width="2.5" fill="none"/>
    </svg>`;
  } else if (c === 'egyptian') {
    // 埃及荷魯斯之翼太陽輪 (Horus Winged Sun Wheel)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="230" stroke="rgba(245,158,11,0.65)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="200" stroke="rgba(251,191,36,0.85)" stroke-width="2.5" fill="none" stroke-dasharray="10,5"/>
      <circle cx="250" cy="250" r="155" stroke="rgba(245,158,11,0.75)" stroke-width="3" fill="none"/>
      <path d="M 60,240 Q 150,210 250,210 Q 350,210 440,240 Q 350,270 250,250 Q 150,270 60,240 Z" fill="rgba(245,158,11,0.22)" stroke="rgba(254,240,138,0.9)" stroke-width="2.5"/>
      <circle cx="250" cy="235" r="42" fill="rgba(254,240,138,0.35)" stroke="#f59e0b" stroke-width="3.5"/>
      <circle cx="250" cy="340" r="18" fill="none" stroke="rgba(254,240,138,0.9)" stroke-width="3"/>
      <line x1="250" y1="358" x2="250" y2="405" stroke="rgba(254,240,138,0.9)" stroke-width="3"/>
      <line x1="230" y1="372" x2="270" y2="372" stroke="rgba(254,240,138,0.9)" stroke-width="3"/>
    </svg>`;
  } else if (c === 'norse_german') {
    // 北歐盧恩符文與世界之樹 (Yggdrasil & Rune Wheel)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="235" stroke="rgba(56,189,248,0.65)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="205" stroke="rgba(245,158,11,0.75)" stroke-width="2" fill="none" stroke-dasharray="6,4"/>
      <circle cx="250" cy="250" r="160" stroke="rgba(56,189,248,0.8)" stroke-width="3" fill="none"/>
      <polygon points="250,150 310,250 190,250" fill="none" stroke="rgba(254,240,138,0.9)" stroke-width="3.5"/>
      <polygon points="210,185 270,285 150,285" fill="none" stroke="rgba(56,189,248,0.85)" stroke-width="3"/>
      <polygon points="290,185 350,285 230,285" fill="none" stroke="rgba(245,158,11,0.85)" stroke-width="3"/>
      <circle cx="250" cy="250" r="60" stroke="rgba(254,240,138,0.6)" stroke-width="2" fill="none"/>
    </svg>`;
  } else if (c === 'japanese') {
    // 日本神道八咫鏡與勾玉神輪 (Shinto Mirror & Magatama Wheel)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="230" stroke="rgba(244,114,182,0.65)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="200" stroke="rgba(245,158,11,0.8)" stroke-width="2.5" fill="none" stroke-dasharray="14,6"/>
      <circle cx="250" cy="250" r="150" stroke="rgba(244,114,182,0.85)" stroke-width="3" fill="none"/>
      <g fill="rgba(254,240,138,0.4)" stroke="#f59e0b" stroke-width="2.5">
        <path d="M 250,60 C 265,60 275,72 275,85 C 275,100 250,115 250,125 C 235,115 235,95 250,60 Z"/>
        <path d="M 250,440 C 235,440 225,428 225,415 C 225,400 250,385 250,375 C 265,385 265,405 250,440 Z"/>
        <path d="M 60,250 C 60,235 72,225 85,225 C 100,225 115,250 125,250 C 115,265 95,265 60,250 Z"/>
        <path d="M 440,250 C 440,265 428,275 415,275 C 400,275 385,250 375,250 C 385,235 405,235 440,250 Z"/>
      </g>
      <circle cx="250" cy="250" r="85" stroke="#fef08a" stroke-width="3.5" fill="rgba(245,158,11,0.18)"/>
    </svg>`;
  } else if (c === 'sanskrit') {
    // 梵文印度千瓣蓮花曼陀羅 (Sahasrara Lotus Mandala)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="235" stroke="rgba(245,158,11,0.65)" stroke-width="2.5" fill="none"/>
      <circle cx="250" cy="250" r="210" stroke="rgba(239,68,68,0.6)" stroke-width="2" fill="none" stroke-dasharray="8,6"/>
      <circle cx="250" cy="250" r="165" stroke="rgba(251,191,36,0.85)" stroke-width="3" fill="none"/>
      <g stroke="rgba(254,240,138,0.9)" stroke-width="2.5" fill="rgba(245,158,11,0.15)">
        <path d="M 250,40 Q 285,110 250,165 Q 215,110 250,40 Z"/>
        <path d="M 250,460 Q 285,390 250,335 Q 215,390 250,460 Z"/>
        <path d="M 40,250 Q 110,285 165,250 Q 110,215 40,250 Z"/>
        <path d="M 460,250 Q 390,285 335,250 Q 390,215 460,250 Z"/>
        <path d="M 100,100 Q 170,140 190,190 Q 140,170 100,100 Z"/>
        <path d="M 400,100 Q 330,140 310,190 Q 360,170 400,100 Z"/>
        <path d="M 100,400 Q 170,360 190,310 Q 140,330 100,400 Z"/>
        <path d="M 400,400 Q 330,360 310,310 Q 360,330 400,400 Z"/>
      </g>
      <circle cx="250" cy="250" r="75" stroke="#f59e0b" stroke-width="3" fill="none"/>
      <polygon points="250,195 295,275 205,275" stroke="#fef08a" stroke-width="2.5" fill="none"/>
      <polygon points="250,305 295,225 205,225" stroke="#fef08a" stroke-width="2.5" fill="none"/>
    </svg>`;
  } else {
    // 萬象天界星穹通用神輪 (Universal Celestial Stellar Wheel)
    return `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <circle cx="250" cy="250" r="230" stroke="rgba(245,158,11,0.65)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="195" stroke="rgba(251,191,36,0.75)" stroke-width="2" fill="none" stroke-dasharray="10,5"/>
      <circle cx="250" cy="250" r="150" stroke="rgba(245,158,11,0.85)" stroke-width="3" fill="none"/>
      <circle cx="250" cy="250" r="80" stroke="rgba(254,240,138,0.95)" stroke-width="3" fill="rgba(245,158,11,0.15)"/>
      <g stroke="rgba(254,240,138,0.9)" stroke-width="2.5" fill="none">
        <polygon points="250,20 265,55 235,55"/>
        <polygon points="250,480 265,445 235,445"/>
        <polygon points="20,250 55,265 55,235"/>
        <polygon points="480,250 445,265 445,235"/>
      </g>
      <line x1="250" y1="40" x2="250" y2="460" stroke="rgba(245,158,11,0.6)" stroke-width="2"/>
      <line x1="40" y1="250" x2="460" y2="250" stroke="rgba(245,158,11,0.6)" stroke-width="2"/>
    </svg>`;
  }
}

function manifestDeity() {
  const stage = document.getElementById('summonStageContainer');
  const titleEl = document.getElementById('summonedDeityTitle');
  const cultureEl = document.getElementById('summonedDeityCulture');
  const imgEl = document.getElementById('summonedDeityImg');
  const speechEl = document.getElementById('summonedDeitySpeech');
  const cardWrap = document.getElementById('summonedDeityCardWrap');
  const auraBackdrop = document.getElementById('elementalAuraBackdrop');
  const elementBadge = document.getElementById('summonedElementBadge');

  const cultKey = resolveCultureKey(selectedDeity || selectedCulture);
  const cultClass = getCultureClass(cultKey);
  if (stage) stage.className = `summon-stage-container ${cultClass}`;

  const langObj = window.oracleData.getLanguages().find(l => l.id === cultKey);
  const cultName = langObj ? langObj.name_zh : (selectedDeity.culture_name || '神聖殿堂');

  // 先將神明專屬資料全部填入 DOM，再顯示畫面！
  // 先將神明專屬資料全部填入 DOM，再顯示畫面！
  if (titleEl) titleEl.textContent = `${selectedDeity.zh} · 顯聖降臨`;
  if (cultureEl) cultureEl.textContent = `${cultName} · ${selectedDeity.role || '守護導師'}`;
  
  const bgWrapEl = document.getElementById('summonedDeityBgWrap');
  const bgImgEl = document.getElementById('summonedDeityBgImg');

  const livingCanvas = document.getElementById('livingDeityCanvas');
  if (livingCanvas && window.LivingDeityMeshEngine && !window.globalLivingDeityEngine) {
    window.globalLivingDeityEngine = new window.LivingDeityMeshEngine(livingCanvas);
  }

  // 判定是否為百步蛇神（或已生成 2.5D 生態資源）
  const isVorun = (selectedDeity.en || '').toUpperCase().includes('VORUN') || 
                  (selectedDeity.zh || '').includes('百步蛇') ||
                  cultKey === 'indigenous_taiwan';

  const motionSpiritPath = `god_motion_assets/${cultKey}/set1_01_vorun_spirit.webp?v=13.0`;
  const motionBgPath = `god_motion_assets/${cultKey}/set1_01_vorun_bg.webp?v=13.0`;

  if (isVorun) {
    // 啟用 2.5D 生態活化動態場景（純圓形仙境背景 ＋ WebGL 真身波浪蠕動與呼吸）
    if (cardWrap) {
      cardWrap.classList.add('has-living-motion');
      cardWrap.classList.remove('borderless-spirit-apparition');
    }
    if (bgWrapEl) bgWrapEl.style.display = 'block';
    if (bgImgEl) bgImgEl.src = motionBgPath;

    if (window.globalLivingDeityEngine) {
      window.globalLivingDeityEngine.loadDeityImage(motionSpiritPath, 'serpent');
      if (livingCanvas) livingCanvas.style.display = 'block';
      if (imgEl) imgEl.style.display = 'none';
    } else if (imgEl) {
      imgEl.src = motionSpiritPath;
      imgEl.alt = selectedDeity.zh;
      imgEl.style.display = 'block';
      if (livingCanvas) livingCanvas.style.display = 'none';
    }
  } else {
    // 408 位神祇通用：檢測是否有 _isolated 去背高清圖
    if (bgWrapEl) bgWrapEl.style.display = 'none';
    if (cardWrap) cardWrap.classList.remove('has-living-motion');

    const origPath = selectedDeity.imagePath || '';
    const isolatedPath = origPath.replace(/\.(webp|jpg|png)$/i, '_isolated.webp');

    const testImg = new Image();
    testImg.onload = () => {
      if (cardWrap) cardWrap.classList.add('borderless-spirit-apparition');
      if (window.globalLivingDeityEngine) {
        const isSerpent = (selectedDeity.symbols || '').includes('蛇') || (selectedDeity.zh || '').includes('蛇');
        window.globalLivingDeityEngine.loadDeityImage(isolatedPath, isSerpent ? 'serpent' : 'humanoid');
        if (livingCanvas) livingCanvas.style.display = 'block';
        if (imgEl) imgEl.style.display = 'none';
      } else if (imgEl) {
        imgEl.src = isolatedPath;
        imgEl.alt = selectedDeity.zh;
        imgEl.style.display = 'block';
        if (livingCanvas) livingCanvas.style.display = 'none';
      }
    };
    testImg.onerror = () => {
      if (cardWrap) cardWrap.classList.remove('borderless-spirit-apparition');
      if (window.globalLivingDeityEngine) window.globalLivingDeityEngine.stop();
      if (livingCanvas) livingCanvas.style.display = 'none';
      if (imgEl) {
        imgEl.src = origPath;
        imgEl.alt = selectedDeity.zh;
        imgEl.style.display = 'block';
      }
    };
    testImg.src = isolatedPath;
  }

  // 1. 動態注入 17 大文明背後自轉神聖圖騰法盤
  const mandalaEl = document.getElementById('culturalMandalaDisc');
  if (mandalaEl) {
    mandalaEl.innerHTML = getCulturalMandalaSvg(cultKey);
  }

  // 2. 觸發著陸瞬間金色衝擊震波 (Landing Shockwave，精準配合神祇著陸爆發)
  const shockwaveEl = document.getElementById('landingShockwave');
  if (shockwaveEl) {
    shockwaveEl.classList.remove('trigger-shockwave');
    setTimeout(() => {
      void shockwaveEl.offsetWidth; // 強制重繪
      shockwaveEl.classList.add('trigger-shockwave');
    }, 750);
  }

  // 顯現顯聖降臨舞台（關閉祈禱與試煉）
  setSlice3State('manifested');

  // 啟動 3D 游標全息傾斜互動
  setupDeityCard3DTilt();

  // 重置複合神體與背景動畫，確保每次降臨都完整播放「天降登場 ＋ 背景綻放」
  const compositeWrap = document.getElementById('deityCompositeWrap');
  if (compositeWrap) {
    compositeWrap.style.animation = 'none';
    void compositeWrap.offsetWidth;
    compositeWrap.style.animation = '';
  }
  if (bgWrapEl) {
    bgWrapEl.style.animation = 'none';
    void bgWrapEl.offsetWidth;
    bgWrapEl.style.animation = '';
  }

  // 判定 5 大神明屬性
  const element = getDeityElement(selectedDeity);

  // 清除舊動畫與光暈 class 以觸發重啟
  if (cardWrap) {
    const isMotion = cardWrap.classList.contains('has-living-motion');
    const isApparition = cardWrap.classList.contains('borderless-spirit-apparition');
    let extra = '';
    if (isMotion) extra = ' has-living-motion';
    else if (isApparition) extra = ' borderless-spirit-apparition';
    cardWrap.className = 'summoned-deity-card-wrap' + extra;
    void cardWrap.offsetWidth; // reflow
  }
  if (auraBackdrop) {
    auraBackdrop.className = 'elemental-aura-backdrop';
  }
  if (elementBadge) {
    elementBadge.className = 'step-badge';
  }

  // 套用專屬屬性音效與標籤
  const is2DMotion = cardWrap && cardWrap.classList.contains('has-living-motion');

  if (element === 'water') {
    if (elementBadge) {
      elementBadge.textContent = '🌊 江海汪洋 · 碧波顯聖';
      elementBadge.classList.add('element-badge-water');
    }
    if (auraBackdrop) auraBackdrop.classList.add('aura-water');
    if (!is2DMotion && cardWrap) cardWrap.classList.add('anim-water-tidal');
    try { if (window.soundEngine) window.soundEngine.playWaterSplashRipple(); } catch (e) {}

  } else if (element === 'fire') {
    if (elementBadge) {
      elementBadge.textContent = '🔥 烈火雷霆 · 炎魄破空';
      elementBadge.classList.add('element-badge-fire');
    }
    if (auraBackdrop) auraBackdrop.classList.add('aura-fire');
    if (!is2DMotion && cardWrap) cardWrap.classList.add('anim-fire-burst');
    try { if (window.soundEngine) window.soundEngine.playFireThunderBurst(); } catch (e) {}

  } else if (element === 'underworld') {
    if (elementBadge) {
      elementBadge.textContent = '🔮 幽冥法界 · 紫微神威';
      elementBadge.classList.add('element-badge-underworld');
    }
    if (auraBackdrop) auraBackdrop.classList.add('aura-underworld');
    if (!is2DMotion && cardWrap) cardWrap.classList.add('anim-underworld-ascend');
    try { if (window.soundEngine) window.soundEngine.playUnderworldDeepChime(); } catch (e) {}

  } else if (element === 'nature') {
    if (elementBadge) {
      elementBadge.textContent = '🌿 密林森羅 · 萬靈生輝';
      elementBadge.classList.add('element-badge-nature');
    }
    if (auraBackdrop) auraBackdrop.classList.add('aura-nature');
    if (!is2DMotion && cardWrap) cardWrap.classList.add('anim-nature-spiral');
    try { if (window.soundEngine) window.soundEngine.playNatureWoodlandChime(); } catch (e) {}

  } else {
    // 預設天界光明 (Celestial)
    if (elementBadge) {
      elementBadge.textContent = '✨ 天界光明 · 金闕神光';
      elementBadge.classList.add('element-badge-celestial');
    }
    if (auraBackdrop) auraBackdrop.classList.add('aura-celestial');
    if (!is2DMotion && cardWrap) cardWrap.classList.add('anim-celestial-descend');
    try { if (window.soundEngine) window.soundEngine.playCelestialFanfare(); } catch (e) {}
  }

  // 神明開示語
  const dName = window.oracleData.domainsMap[selectedDomain]?.name || '所求之事';
  const customNote = customInquiryText.trim();
  const personalMsg = customNote ? `「汝心懸念著『${customNote}』，吾皆已知曉。」` : '';

  if (speechEl) {
    speechEl.innerHTML = `
      「吾乃【${selectedDeity.zh}】（${selectedDeity.en || ''}）。${personalMsg}<br/>
      人生如長流，『${dName}』之困局，乃磨礪心性之轉機。<br/>
      隨吾入壇誠心叩問，神意自會為你照亮撥雲見日之路。」
    `;
  }
}

/* --------------------------------------------------------------------------
   Slice 4: 多元文化占卜儀式壇場 (Cultural Ritual Arena)
   -------------------------------------------------------------------------- */
function setupCulturalRitualArena() {
  const headingTitle = document.getElementById('ritualHeadingTitle');
  const recapType = document.getElementById('ritualTypeName');
  const promptEl = document.getElementById('ritualActionPrompt');
  const dynamicStage = document.getElementById('ritualDynamicStage');
  const triggerBtn = document.getElementById('ritualTriggerBtn');

  // 神明大聖龕元件 (Grand Presiding Deity Shrine Elements)
  const deityAvatar = document.getElementById('ritualDeityAvatar');
  const presidingName = document.getElementById('ritualPresidingDeityName');
  const presidingEn = document.getElementById('ritualPresidingDeityEn');
  const presidingRole = document.getElementById('ritualPresidingDeityRole');
  const deityCultureBadge = document.getElementById('ritualDeityCultureBadge');
  const guidanceWord = document.getElementById('ritualDeityGuidanceWord');
  const arena = document.getElementById('ritualArenaContainer');
  const prayerBar = document.getElementById('ritualPrayerBar');
  const responseIcon = document.getElementById('ritualResponseIcon');
  const statusText = document.getElementById('ritualPrayerStatusText');

  // 重設聚光燈與狀態
  if (arena) arena.classList.remove('spotlight-active');
  if (prayerBar) {
    prayerBar.classList.remove('running-prayer');
    prayerBar.style.width = '0%';
  }
  if (responseIcon) responseIcon.textContent = '🕊️';
  if (statusText) statusText.textContent = '請屏息凝神，觸碰案前神器啟動天啟……';

  if (selectedDeity) {
    if (deityAvatar) {
      deityAvatar.src = selectedDeity.imagePath || '';
      deityAvatar.alt = selectedDeity.zh || '護佑神祇';
    }
    if (presidingName) presidingName.textContent = selectedDeity.zh || '守護神祇';
    if (presidingEn) presidingEn.textContent = (selectedDeity.en || 'DEITY').toUpperCase();
    if (presidingRole) presidingRole.textContent = `司職：${selectedDeity.role || '庇佑天下・啟示吉凶'}`;
    if (deityCultureBadge) deityCultureBadge.textContent = selectedDeity.culture_name || '神聖殿堂';
    if (guidanceWord) {
      guidanceWord.textContent = `「吾乃【${selectedDeity.zh}】。神威已臨壇加持，汝當澄心明志，虔敬叩觸神器，天啟自會顯現。」`;
    }
  }

  const cult = selectedDeity?.culture_key || selectedCulture;

  if (!dynamicStage || !triggerBtn) return;
  dynamicStage.innerHTML = '';

  // 依文明類別載入不同的互動器物
  if (['chinese', 'indigenous_taiwan'].includes(cult)) {
    // 華夏 / 原住民：朱紅籤筒 + 擲筊儀式
    if (recapType) recapType.textContent = '朱紅靈籤與擲筊聖杯';
    if (headingTitle) headingTitle.textContent = '心誠則靈 · 搖籤擲筊';
    if (promptEl) promptEl.textContent = '請先於心中默禱姓名與困局，隨後點擊神聖籤筒搖籤，並擲筊叩請神意：';

    dynamicStage.innerHTML = `
      <div id="divinationCylinder" class="cylinder-wrap" title="點擊搖動籤筒">
        <div class="cylinder-sticks">
          <div class="stick"></div>
          <div class="stick"></div>
          <div class="stick"></div>
          <div class="stick"></div>
        </div>
        <div class="cylinder-body"></div>
      </div>
      <div id="moonBlocksStage" class="blocks-stage">
        <div class="moon-block round-side" title="月牙聖筊"></div>
        <div class="moon-block flat-side" title="月牙聖筊"></div>
      </div>
    `;
    triggerBtn.innerHTML = `<span>🔮 搖動靈籤 · 擲筊叩問</span>`;
    triggerBtn.onclick = () => performChineseRitual();

    const cyl = document.getElementById('divinationCylinder');
    if (cyl) cyl.onclick = () => performChineseRitual();

  } else if (cult === 'japanese') {
    // 日本神道：神社御神籤水占
    if (recapType) recapType.textContent = '神社御神籤水占清泉';
    if (headingTitle) headingTitle.textContent = '澄心御手洗 · 水占靈感';
    if (promptEl) promptEl.textContent = '將空白御神籤浮於手水舍神泉之上，泉水漸漸映透神諭墨跡：';

    dynamicStage.innerHTML = `
      <div id="shintoWaterBasin" class="shinto-basin" title="點擊浸入神水">
        <div class="water-ripple-ring"></div>
        <div id="omikujiPaper" class="omikuji-paper-float">
          <span style="font-size: 24px; margin-bottom: 6px;">⛩️</span>
          <span>御神籤</span>
          <span style="font-size: 11px; color: #6b7280; margin-top: 4px;">水占顯聖</span>
        </div>
      </div>
    `;
    triggerBtn.innerHTML = `<span>💧 奉納神泉 · 浮水顯真</span>`;
    triggerBtn.onclick = () => performJapaneseWaterRitual();

    const basin = document.getElementById('shintoWaterBasin');
    if (basin) basin.onclick = () => performJapaneseWaterRitual();

  } else if (['grecolatin', 'greek', 'italian'].includes(cult)) {
    // 希臘羅馬：德爾菲月桂火盆
    if (recapType) recapType.textContent = '德爾菲月桂聖火青銅盆';
    if (headingTitle) headingTitle.textContent = '德爾菲聖火 · 燃香問諭';
    if (promptEl) promptEl.textContent = '將象徵勝利與直覺的月桂葉投入阿波羅祭壇聖火盆，火焰騰空指引方向：';

    dynamicStage.innerHTML = `
      <div id="delphiBrazier" class="delphi-brazier" title="點擊投擲月桂葉">
        <div id="delphiFlame" class="brazier-flame"></div>
        <div class="brazier-bowl-body"></div>
      </div>
    `;
    triggerBtn.innerHTML = `<span>🔥 投擲月桂 · 點亮神諭</span>`;
    triggerBtn.onclick = () => performDelphiFireRitual();

    const brazier = document.getElementById('delphiBrazier');
    if (brazier) brazier.onclick = () => performDelphiFireRitual();

  } else if (['english', 'french', 'german', 'spanish', 'russian'].includes(cult)) {
    // 古典文學與哲思：經典文薈 · 開卷問卜
    if (recapType) recapType.textContent = '文藝復興經典 · 開卷問卜';
    if (headingTitle) headingTitle.textContent = '詩魂文薈 · 翻閱命運';
    if (promptEl) promptEl.textContent = '輕觸燙金桂冠典籍，翻開經典篇章，命運詩行將浮現眼前：';

    dynamicStage.innerHTML = `
      <div id="literaryBook" class="literary-book-wrap" title="點擊翻開經典">
        <div class="book-cover">
          <div class="book-crest-icon">⚜️</div>
          <div class="book-gold-title serif">CLASSICA POESIS</div>
          <div class="book-bookmark-ribbon"></div>
        </div>
      </div>
    `;
    triggerBtn.innerHTML = `<span>📖 翻閱經典 · 恭求詩籤</span>`;
    triggerBtn.onclick = () => performLiteraryRitual();

    const book = document.getElementById('literaryBook');
    if (book) book.onclick = () => performLiteraryRitual();

  } else if (cult === 'norse_german') {
    // 北歐神話：盧恩符文石投擲
    if (recapType) recapType.textContent = '諾倫三女神盧恩符文石投擲';
    if (headingTitle) headingTitle.textContent = '世界之樹 · 符文啟示';
    if (promptEl) promptEl.textContent = '自古老獸皮袋中擲出三枚盧恩符文石於神聖皮墊，聆聽命運三女神的編織：';

    dynamicStage.innerHTML = `
      <div id="runeMat" class="rune-leather-mat" title="點擊擲出符文石">
        <div class="rune-stone">ᚠ</div>
        <div class="rune-stone">ᚨ</div>
        <div class="rune-stone">ᛏ</div>
      </div>
    `;
    triggerBtn.innerHTML = `<span>⚡ 投擲符文石 · 喚醒諾倫</span>`;
    triggerBtn.onclick = () => performRuneRitual();

    const mat = document.getElementById('runeMat');
    if (mat) mat.onclick = () => performRuneRitual();

  } else {
    // 埃及 / 瑪雅 / 印加 / 蘇菲 / 印度 / 泛非等：丹德拉神聖天象星盤
    if (recapType) recapType.textContent = '丹德拉黃道神聖天象星盤';
    if (headingTitle) headingTitle.textContent = '天狼星照耀 · 星盤密碼';
    if (promptEl) promptEl.textContent = '輕觸黃金星盤核心古老聖甲蟲星印，星軌回旋對齊命運座標：';

    dynamicStage.innerHTML = `
      <div id="sacredAstrolabe" class="sacred-astrolabe" title="點擊轉動星盤">
        <div class="astrolabe-inner-ring">
          <span class="astrolabe-center-glyph">☀️</span>
        </div>
      </div>
    `;
    triggerBtn.innerHTML = `<span>🪐 轉動星盤 · 開啟天啟</span>`;
    triggerBtn.onclick = () => performAstrolabeRitual();

    const astrolabe = document.getElementById('sacredAstrolabe');
    if (astrolabe) astrolabe.onclick = () => performAstrolabeRitual();
  }
}

// 儀式執行核心函式
async function fetchAndProceedToReveal(ritualSummary) {
  try {
    const poems = await window.oracleData.loadOracle(selectedCulture);
    const randIndex = Math.floor(Math.random() * poems.length);
    const chosenPoem = poems[randIndex];
    chosenPoem.languageId = selectedCulture;
    chosenPoem.ritualSummary = ritualSummary;
    currentDrawnPoem = chosenPoem;

    // 儲存紀錄與解鎖卡片
    window.oracleData.unlockCard(selectedCulture, chosenPoem.id);
    window.oracleData.addHistory({
      culture: selectedCulture,
      poemId: chosenPoem.id,
      title: chosenPoem.title,
      rank: chosenPoem.fortune_rank,
      domain: selectedDomain,
      deity: selectedDeity ? selectedDeity.zh : '神明'
    });

    // 推進至 Slice 5 揭曉大殿堂
    window.sliceController.goToSlice(5);
    window.soundEngine.playAuspiciousFanfare();
  } catch (err) {
    console.error('Failed to draw poem:', err);
    alert('神諭連接暫時受到干擾，請再試一次。');
  }
}

// 執行神尊大殿聚光燈靈應儀式 (3.5 秒深度人神共鳴)
function startDivineSpotlightCommunion(deityMsg, statusMsg, onComplete, duration = 3500) {
  const arena = document.getElementById('ritualArenaContainer');
  const triggerBtn = document.getElementById('ritualTriggerBtn');
  const guidanceWord = document.getElementById('ritualDeityGuidanceWord');
  const responseIcon = document.getElementById('ritualResponseIcon');
  const statusText = document.getElementById('ritualPrayerStatusText');
  const prayerBar = document.getElementById('ritualPrayerBar');

  if (triggerBtn) triggerBtn.disabled = true;

  // 1. 聚光燈全場聚焦神尊法相
  if (arena) arena.classList.add('spotlight-active');

  // 2. 更新神聖回應文字
  if (responseIcon) responseIcon.textContent = '✨';
  if (guidanceWord && selectedDeity) {
    guidanceWord.textContent = deityMsg || `✨【${selectedDeity.zh}】正垂聽善信所求，神威貫注法壇……`;
  }
  if (statusText) {
    statusText.textContent = statusMsg || `✦ 正在為汝推演天機，請澄心合十默禱（3.5 秒）……`;
  }

  // 3. 啟動金色祈禱進度條
  if (prayerBar) {
    prayerBar.classList.remove('running-prayer');
    void prayerBar.offsetWidth; // 強制重繪
    prayerBar.classList.add('running-prayer');
  }

  // 4. 播放神聖頌缽
  try {
    if (window.soundEngine) window.soundEngine.playSingingBowl();
  } catch (e) {}

  // 5. 3.5 秒倒數完畢後，昇華至第五幕籤詩揭曉
  setTimeout(async () => {
    if (arena) arena.classList.remove('spotlight-active');
    if (prayerBar) prayerBar.classList.remove('running-prayer');
    if (triggerBtn) triggerBtn.disabled = false;
    if (onComplete) await onComplete();
  }, duration);
}

function performChineseRitual() {
  const cyl = document.getElementById('divinationCylinder');
  const blocks = document.querySelectorAll('.moon-block');

  window.soundEngine.playWoodenShake();
  if (cyl) cyl.classList.add('shaking');

  setTimeout(() => {
    window.soundEngine.playWoodenBlocks();
    blocks.forEach(b => b.classList.add('block-toss-anim'));
  }, 600);

  const deityName = selectedDeity?.zh || '神尊';
  startDivineSpotlightCommunion(
    `✨【${deityName}】感應善信誠心，敕令籤筒聖筊，為汝顯化吉凶玄機……`,
    `✦ 聖筊翻轉，靈籤應驗中，請澄心合十默禱（3.5 秒）……`,
    async () => {
      if (cyl) cyl.classList.remove('shaking');
      await fetchAndProceedToReveal('聖筊天定 · 靈籤應驗');
    },
    3500
  );
}

function performJapaneseWaterRitual() {
  const paper = document.getElementById('omikujiPaper');

  window.soundEngine.playWaterDrop();
  if (paper) {
    paper.style.transform = 'scale(0.9) translateY(15px)';
    paper.style.background = '#e0f2fe';
    paper.style.color = '#0369a1';
    paper.innerHTML = `<span style="font-size: 28px;">🌊</span><span class="serif">大吉 · 顯聖</span>`;
  }

  const deityName = selectedDeity?.zh || '神尊';
  startDivineSpotlightCommunion(
    `🌸【${deityName}】神威注入御手洗清泉，神符入水，聖諭浮現……`,
    `✦ 清泉水占顯真墨跡，請澄心合十默禱（3.5 秒）……`,
    async () => {
      await fetchAndProceedToReveal('神泉水占 · 靈符顯真');
    },
    3500
  );
}

function performDelphiFireRitual() {
  const flame = document.getElementById('delphiFlame');

  window.soundEngine.playFireFlame();
  if (flame) {
    flame.style.transform = 'scale(1.5) translateY(-20px)';
    flame.style.filter = 'blur(4px) brightness(2)';
  }

  const deityName = selectedDeity?.zh || '神尊';
  startDivineSpotlightCommunion(
    `🔥【${deityName}】聖火熾盛，月桂青煙騰空，阿波羅神殿降下天啟……`,
    `✦ 德爾菲神諭感應中，請澄心合十默禱（3.5 秒）……`,
    async () => {
      await fetchAndProceedToReveal('德爾菲聖火 · 月桂天啟');
    },
    3500
  );
}

function performLiteraryRitual() {
  const book = document.getElementById('literaryBook');

  window.soundEngine.playCardFlip();
  if (book) {
    book.classList.add('book-opening');
  }

  const deityName = selectedDeity?.zh || '神祇';
  startDivineSpotlightCommunion(
    `✒️【${deityName}】詩魂靈動，經典扉頁正為汝翻開傳世命運篇章……`,
    `✦ 文薈金頁感召天機，請澄心合十默禱（3.5 秒）……`,
    async () => {
      await fetchAndProceedToReveal('文藝復興經典 · 開卷啟示');
    },
    3500
  );
}

function performRuneRitual() {
  const stones = document.querySelectorAll('.rune-stone');

  window.soundEngine.playRuneStones();
  stones.forEach((st, idx) => {
    st.style.transform = `scale(1.2) rotate(${idx * 20 - 20}deg)`;
    st.style.color = '#fff';
    st.style.borderColor = '#93c5fd';
    st.style.boxShadow = '0 0 20px #38bdf8';
  });

  const deityName = selectedDeity?.zh || '神尊';
  startDivineSpotlightCommunion(
    `ᛟ【${deityName}】喚醒世界之樹古老盧恩，命運之網正編織神聖啟示……`,
    `✦ 盧恩符文陣列共振中，請澄心合十默禱（3.5 秒）……`,
    async () => {
      await fetchAndProceedToReveal('盧恩符文 · 諾倫密語');
    },
    3500
  );
}

function performAstrolabeRitual() {
  const astrolabe = document.getElementById('sacredAstrolabe');

  window.soundEngine.playChime();
  if (astrolabe) {
    astrolabe.style.boxShadow = '0 0 60px #fbbf24, inset 0 0 40px #f59e0b';
    astrolabe.style.transform = 'scale(1.1) rotate(180deg)';
  }

  const deityName = selectedDeity?.zh || '神尊';
  startDivineSpotlightCommunion(
    `🪐【${deityName}】神光貫注天盤，古老星軌回旋對齊命運天象座標……`,
    `✦ 正在為汝推演黃道星盤天機，請澄心合十默禱（3.5 秒）……`,
    async () => {
      await fetchAndProceedToReveal('黃道星盤 · 天狼天機');
    },
    3500
  );
}

/* --------------------------------------------------------------------------
   Slice 5: 文明專屬聖器載體卡牌揭曉 (Cultural Artifact Vessel Reveal)
   -------------------------------------------------------------------------- */
function renderArtifactVesselReveal(poem) {
  if (!poem) return;

  const vesselContainer = document.getElementById('artifactVesselContainer');
  const vesselBadge = document.getElementById('vesselCultureBadge');
  const vesselSeal = document.getElementById('vesselHolySeal');
  const headerOrnament = document.getElementById('shrineHeaderOrnament');
  const basePedestal = document.getElementById('shrineBasePedestal');
  const parchmentSeal = document.getElementById('parchmentSealStamp');

  // 精準獲取當前所選文化鍵值
  const cultureKey = (selectedDeity && selectedDeity.culture_key) || selectedCulture || (poem && poem.languageId) || 'chinese';
  const vesselClass = getVesselClass(cultureKey);

  if (vesselContainer) {
    vesselContainer.className = `artifact-vessel-container ${vesselClass}`;
  }

  const deityName = selectedDeity ? selectedDeity.zh : '';

  // 17 大世界經典文明專屬聖座配置 (神殿頂冠、銘板、神聖聖印、台基基座)
  const vesselConfigs = {
    'vessel-chinese': {
      badge: `${deityName ? `${deityName} · ` : ''}華夏宗廟靈籤聖座`,
      seal: `📜 ${deityName ? `${deityName} · ` : ''}華夏聖籤真傳`,
      header: `
        <div class="chinese-eaves-ridge">
          <span style="font-size: 18px;">🐉</span>
          <span style="font-size: 20px; color: #fde68a;">☯</span>
          <span style="font-size: 18px;">🐉</span>
        </div>
        <div class="temple-plaque-board serif">${deityName ? `${deityName} · 靈籤聖座` : '東方華夏 · 靈籤聖座'}</div>
      `,
      base: `<div class="sumeru-carving serif">蓮花須彌座 · 敬奉神明</div>`
    },
    'vessel-japanese': {
      badge: `${deityName ? `${deityName} · ` : ''}神社御神籤神座`,
      seal: `⛩️ ${deityName ? `${deityName} · ` : ''}奉納御神籤`,
      header: `
        <div class="torii-roof-gable">
          <div class="shimenawa-straw-rope"></div>
          <div class="shide-tassels">
            <span>🌸</span><span>◇</span><span>⛩️</span><span>◇</span><span>🌸</span>
          </div>
          <div class="ema-crest-title serif">${deityName ? `${deityName} · 御神座` : '東瀛和風 · 御神座'}</div>
        </div>
      `,
      base: `<div class="ema-carving serif">奉 納 · 神 社 繪 馬 御 神 座</div>`
    },
    'vessel-grecolatin': {
      badge: `${deityName ? `${deityName} · ` : ''}希臘古典神殿壇座`,
      seal: `🏛️ ${deityName ? `${deityName} · ` : ''}德爾菲神諭`,
      header: `
        <div class="pediment-triangle">
          <span class="pediment-crest-laurel">🌿 🏛️ 🌿</span>
          <div class="pediment-inscript">${deityName ? `${deityName} · DELPHICA` : 'ΔΕΛΦΟΙ · TEMPLUM APOLLINIS'}</div>
        </div>
      `,
      base: `<div class="marble-frieze">🏛️ ORACULUM DELPHICUM · APOLLO 🏛️</div>`
    },
    'vessel-egyptian': {
      badge: `${deityName ? `${deityName} · ` : ''}法老黃金聖盒壇座`,
      seal: `𓂀 ${deityName ? `${deityName} · ` : ''}荷魯斯之眼聖諭`,
      header: `
        <div class="egyptian-winged-disc">
          <div style="font-size: 24px; letter-spacing: 6px;">𓅓 ☀️ 𓅓</div>
          <div style="font-size: 11px; color: #fef08a; letter-spacing: 2px;">${deityName ? `${deityName} · SACRED NAOS` : 'GOLDEN NAOS OF HORUS'}</div>
        </div>
      `,
      base: `<div class="obsidian-base">☥ 𓋹 𓊹 ☥ SACRED PHARAOH NAOS ☥ 𓋹 𓊹 ☥</div>`
    },
    'vessel-persian': {
      badge: `${deityName ? `${deityName} · ` : ''}波斯璀璨宮殿聖座`,
      seal: `🕊️ ${deityName ? `${deityName} · ` : ''}蘇菲靈智神諭`,
      header: `
        <div class="persian-iwan-crest">
          <span class="persian-crest-sym">🕊️</span>
          <span class="persian-crest-sym" style="color: #67e8f9; font-size: 22px;">☀️</span>
          <span class="persian-crest-sym">🕊️</span>
        </div>
        <div class="persian-plaque-board serif">${deityName ? `${deityName} · 蘇菲靈殿` : '波斯光華 · 蘇菲聖殿'}</div>
      `,
      base: `<div class="persian-frieze serif">🌙 گلستان · 薔薇夜鶯蘇菲金座 🌙</div>`
    },
    'vessel-arabic': {
      badge: `${deityName ? `${deityName} · ` : ''}大漠黃金懸詩聖座`,
      seal: `۞ ${deityName ? `${deityName} · ` : ''}先知大漠天啟`,
      header: `
        <div class="arabic-dome-crest">
          <span style="font-size: 18px;">🕌</span>
          <span style="font-size: 22px; color: #fbbf24;">۞</span>
          <span style="font-size: 18px;">🕌</span>
        </div>
        <div class="arabic-plaque-board serif">${deityName ? `${deityName} · 智慧聖殿` : '大漠黃金懸詩 · 天啟聖座'}</div>
      `,
      base: `<div class="arabic-frieze serif">۞ HIKMAH · 大漠黃金懸詩天機 ۞</div>`
    },
    'vessel-sanskrit': {
      badge: `${deityName ? `${deityName} · ` : ''}吠陀奧義金剛曼陀羅座`,
      seal: `🕉️ ${deityName ? `${deityName} · ` : ''}吠陀梵天聖啟`,
      header: `
        <div class="sanskrit-mandala-crest">
          <span style="font-size: 18px;">🪷</span>
          <span style="font-size: 22px; color: #fde047;">🕉️</span>
          <span style="font-size: 18px;">🪷</span>
        </div>
        <div class="sanskrit-plaque-board serif">${deityName ? `${deityName} · 吠陀聖座` : '印度梵文 · 吠陀曼陀羅壇'}</div>
      `,
      base: `<div class="sanskrit-frieze serif">🪷 SATYAM SHIVAM SUNDARAM · 梵音金座 🪷</div>`
    },
    'vessel-indigenous': {
      badge: `${deityName ? `${deityName} · ` : ''}台灣南島祖靈木雕聖座`,
      seal: `☀️ ${deityName ? `${deityName} · ` : ''}祖靈嘎嘎聖啟`,
      header: `
        <div class="indigenous-slate-crest">
          <span style="font-size: 18px;">🏹</span>
          <span style="font-size: 20px; color: #f97316;">☀️</span>
          <span style="font-size: 18px;">🌾</span>
        </div>
        <div class="indigenous-plaque-board serif">${deityName ? `${deityName} · 祖靈聖域` : '台灣南島 · 祖靈石板聖壇'}</div>
      `,
      base: `<div class="indigenous-frieze serif">🏹 PASIBUTBUT · 大地祖靈石板基座 🏹</div>`
    },
    'vessel-mesoamerica': {
      badge: `${deityName ? `${deityName} · ` : ''}太陽曆石金字塔祭壇`,
      seal: `🌞 ${deityName ? `${deityName} · ` : ''}庫庫爾坎神啟`,
      header: `
        <div class="aztec-sun-crest">
          <span style="font-size: 18px;">🌞</span>
          <span style="font-size: 20px; color: #34d399;">🐍</span>
          <span style="font-size: 18px;">🌽</span>
          <div class="meso-crest-title serif">${deityName ? `${deityName} · POPOL VUH` : '☼ TONATIUH CALENDAR STONE ☼'}</div>
        </div>
      `,
      base: `<div class="sandstone-base">☼ TONATIUH · 阿茲特克太陽曆石基座 ☼</div>`
    },
    'vessel-inca': {
      badge: `${deityName ? `${deityName} · ` : ''}印加大地之母結繩聖座`,
      seal: `🪢 ${deityName ? `${deityName} · ` : ''}帕查媽媽神諭`,
      header: `
        <div class="inca-temple-crest">
          <span style="font-size: 18px;">🪢</span>
          <span style="font-size: 20px; color: #fbbf24;">🏔️</span>
          <span style="font-size: 18px;">☀️</span>
          <div class="inca-crest-title serif">${deityName ? `${deityName} · PACHAMAMA` : 'INTI TEMPLE · SACRED QUIPU'}</div>
        </div>
      `,
      base: `<div class="inca-frieze serif">🪢 QUIPU · 安地斯太陽神廟巨石基座 🪢</div>`
    },
    'vessel-africa': {
      badge: `${deityName ? `${deityName} · ` : ''}伊法神盤與黃金神座`,
      seal: `🌍 ${deityName ? `${deityName} · ` : ''}奧杜伊法天啟`,
      header: `
        <div class="africa-ifa-crest">
          <span style="font-size: 18px;">🌍</span>
          <span style="font-size: 20px; color: #f59e0b;">👑</span>
          <span style="font-size: 18px;">🪵</span>
          <div class="africa-crest-title serif">${deityName ? `${deityName} · ODÙ IFÁ` : 'ODÙ IFÁ · SACRED OPOLE'}</div>
        </div>
      `,
      base: `<div class="africa-frieze serif">🌍 UBUNTU · 烏班圖同體王座 🌍</div>`
    },
    'vessel-literature': {
      badge: `${deityName ? `${deityName} · ` : ''}莎翁與古典精裝典籍座`,
      seal: `✒️ ${deityName ? `${deityName} · ` : ''}詩魂靈應`,
      header: `
        <div class="literature-crest">
          <span style="font-size: 16px;">⚜️</span>
          <span style="font-size: 18px; color: #fde047;">🖋️ 📜 ✒️</span>
          <span style="font-size: 16px;">⚜️</span>
          <div class="literature-crest-title serif">${deityName ? `${deityName} · 詩魂文薈` : 'CLASSICA LITTERATURA'}</div>
        </div>
      `,
      base: `<div class="literature-base serif">⚜️ EX LIBRIS · POESIS VITA · 經典哲思 ⚜️</div>`
    },
    'vessel-french': {
      badge: `${deityName ? `${deityName} · ` : ''}法蘭西沙龍文豪典籍座`,
      seal: `🍷 ${deityName ? `${deityName} · ` : ''}惡之華文豪神諭`,
      header: `
        <div class="french-crest">
          <span style="font-size: 16px;">⚜️</span>
          <span style="font-size: 18px; color: #93c5fd;">🍷 📜 🍷</span>
          <span style="font-size: 16px;">⚜️</span>
          <div class="french-crest-title serif">${deityName ? `${deityName} · SALON LITTÉRAIRE` : 'FRANCE · SALON DES LUMIÈRES'}</div>
        </div>
      `,
      base: `<div class="french-base serif">⚜️ LES FLEURS DU MAL · 浪漫哲思金座 ⚜️</div>`
    },
    'vessel-german': {
      badge: `${deityName ? `${deityName} · ` : ''}德意志黑森林哲理殿堂`,
      seal: `🌲 ${deityName ? `${deityName} · ` : ''}查拉圖斯特拉神啟`,
      header: `
        <div class="german-crest">
          <span style="font-size: 16px;">🌲</span>
          <span style="font-size: 18px; color: #cbd5e1;">🦅 📜 🦅</span>
          <span style="font-size: 16px;">🌲</span>
          <div class="german-crest-title serif">${deityName ? `${deityName} · PHILOSOPHIA` : 'DEUTSCHLAND · GEIST UND SEELE'}</div>
        </div>
      `,
      base: `<div class="german-base serif">🌲 WELTSCHMERZ & GEIST · 靈性思辨座 🌲</div>`
    },
    'vessel-spanish': {
      badge: `${deityName ? `${deityName} · ` : ''}西班牙魔幻寫實聖座`,
      seal: `🌹 ${deityName ? `${deityName} · ` : ''}阿萊夫之眼神諭`,
      header: `
        <div class="spanish-crest">
          <span style="font-size: 16px;">🌹</span>
          <span style="font-size: 18px; color: #fca5a5;">🎸 📜 🎸</span>
          <span style="font-size: 16px;">🌹</span>
          <div class="spanish-crest-title serif">${deityName ? `${deityName} · EL ALEPH` : 'ESPAÑA · REALISMO MÁGICO'}</div>
        </div>
      `,
      base: `<div class="spanish-base serif">🌹 CIEN AÑOS DE SOLEDAD · 魔幻詩篇基座 🌹</div>`
    },
    'vessel-italian': {
      badge: `${deityName ? `${deityName} · ` : ''}佛羅倫斯文藝復興金座`,
      seal: `⚜️ ${deityName ? `${deityName} · ` : ''}但丁神曲神諭`,
      header: `
        <div class="italian-crest">
          <span style="font-size: 16px;">⚜️</span>
          <span style="font-size: 18px; color: #fde047;">🏛️ 🎭 🏛️</span>
          <span style="font-size: 16px;">⚜️</span>
          <div class="italian-crest-title serif">${deityName ? `${deityName} · RINASCIMENTO` : 'FIRENZE · LA DIVINA COMMEDIA'}</div>
        </div>
      `,
      base: `<div class="italian-base serif">⚜️ LA COMMEDIA DIVINA · 但丁神曲金座 ⚜️</div>`
    },
    'vessel-russian': {
      badge: `${deityName ? `${deityName} · ` : ''}斯拉夫冬宮黃金典籍座`,
      seal: `❄️ ${deityName ? `${deityName} · ` : ''}普希金靈感神諭`,
      header: `
        <div class="russian-crest">
          <span style="font-size: 16px;">❄️</span>
          <span style="font-size: 18px; color: #93c5fd;">🕯️ 📜 🕯️</span>
          <span style="font-size: 16px;">❄️</span>
          <div class="russian-crest-title serif">${deityName ? `${deityName} · ЗОЛОТОЙ ВЕК` : 'РОССИЯ · ЗОЛОТОЙ ВЕК'}</div>
        </div>
      `,
      base: `<div class="russian-base serif">❄️ ВОЙНА И МИР · 白銀時代哲思基座 ❄️</div>`
    }
  };

  const vConfig = vesselConfigs[vesselClass] || vesselConfigs['vessel-chinese'];

  if (vesselBadge) vesselBadge.textContent = vConfig.badge;
  if (vesselSeal) vesselSeal.textContent = vConfig.seal;
  if (parchmentSeal) parchmentSeal.textContent = vConfig.seal;
  if (headerOrnament) headerOrnament.innerHTML = vConfig.header;
  if (basePedestal) basePedestal.innerHTML = vConfig.base;

  // 取得未被裁剪的完整 3D 卡牌影像
  const cardImg = document.getElementById('oracleResultCardImg');
  const cardBox = document.getElementById('resultCard3dBox');
  const rankBadge = document.getElementById('oracleRankBadge');
  const titleEl = document.getElementById('oracleTitle');
  const subtitleEl = document.getElementById('oracleSubtitle');
  const poemLinesEl = document.getElementById('oraclePoemLines');
  const translationEl = document.getElementById('oraclePoemTranslation');
  const philosophyEl = document.getElementById('oraclePhilosophyText');
  const scenarioBadge = document.getElementById('scenarioFocusBadge');
  const scenarioText = document.getElementById('scenarioFocusText');

  const indScore = document.getElementById('indScore');
  const indDirection = document.getElementById('indDirection');
  const indColor = document.getElementById('indColor');
  const indNoble = document.getElementById('indNoble');

  const imgPath = window.oracleData.getCardImagePath(poem.languageId, poem.id);
  if (cardImg) {
    cardImg.src = imgPath;
    cardImg.alt = poem.title;
  }

  // 3D 翻轉卡牌效果
  if (cardBox) {
    cardBox.classList.remove('flipped');
    setTimeout(() => {
      cardBox.classList.add('flipped');
    }, 250);

    if (!cardBox._hasClick) {
      cardBox._hasClick = true;
      cardBox.addEventListener('click', () => {
        window.soundEngine.playCardFlip();
        cardBox.classList.toggle('flipped');
      });
    }
    setupCardTilt(cardBox);
  }

  // 填寫解籤細節
  if (rankBadge) rankBadge.textContent = poem.fortune_rank || '上吉';
  if (titleEl) titleEl.textContent = `${poem.title} · ${poem.work_title || ''}`;
  if (subtitleEl) subtitleEl.textContent = `${poem.culture_system || ''} · ${poem.author || '先哲'}`;

  // 1. 傳世詩文原典排版
  const poemArr = poem.original_poem || (poem.original_poem_text ? [poem.original_poem_text] : []);
  if (poemLinesEl) {
    poemLinesEl.innerHTML = poemArr.length > 0
      ? poemArr.map(line => `<div>${line}</div>`).join('')
      : `<div>${poem.original_poem_text || poem.title || '神聖靈籤'}</div>`;
  }

  // 1.5 羅馬音 / 注音拼讀（外文文明輔助）
  const romanizedEl = document.getElementById('oraclePoemRomanized');
  if (romanizedEl) {
    if (poem.romanized_text && selectedCulture !== 'chinese') {
      romanizedEl.textContent = poem.romanized_text;
      romanizedEl.style.display = 'block';
    } else {
      romanizedEl.textContent = '';
      romanizedEl.style.display = 'none';
    }
  }

  // 2. 整首詩詞白話詩譯（逐句/完整白話直譯）
  if (translationEl) {
    translationEl.textContent = poem.chinese_translation || poem.vernacular_explanation || poem.english_translation || '';
  }

  // 3. 詩境象徵與意涵解讀
  const explanationEl = document.getElementById('oraclePoemExplanation');
  const explanationBox = document.getElementById('oraclePoemExplanationBox');
  if (explanationEl) {
    const expText = poem.vernacular_explanation || '';
    if (expText && expText !== poem.chinese_translation) {
      explanationEl.textContent = expText;
      if (explanationBox) explanationBox.style.display = 'block';
    } else if (explanationBox) {
      explanationBox.style.display = 'none';
    }
  }

  // 4. 核心哲學啟示
  if (philosophyEl) {
    philosophyEl.textContent = poem.core_philosophy || '心存正念，應時而動，終得光明。';
  }

  const scenarioName = window.oracleData.domainsMap[selectedDomain]?.scenarios[selectedScenario] || '命運指引';
  if (scenarioBadge) scenarioBadge.textContent = `問事對焦：${scenarioName}`;

  let focusContent = '';
  if (poem.granular_analysis && poem.granular_analysis[selectedDomain]) {
    focusContent = poem.granular_analysis[selectedDomain][selectedScenario];
  }
  if (!focusContent && poem.fortune_indicators) {
    focusContent = poem.fortune_indicators.action_strategy;
  }
  if (scenarioText) {
    scenarioText.textContent = focusContent || '堅定本心，循序漸進，自得長遠之吉相。';
  }

  if (poem.fortune_indicators) {
    const fi = poem.fortune_indicators;
    if (indScore) indScore.textContent = `${fi.overall_score || 92} 分`;
    if (indDirection) indDirection.textContent = fi.lucky_direction || '大吉吉祥';
    if (indColor) indColor.textContent = fi.lucky_colors || '赤紅金黃';
    if (indNoble) indNoble.textContent = fi.noble_person || '明智果決之友人';
  }
}

/* --------------------------------------------------------------------------
   Slice 6: 歷程錦囊紀要 (Journey Recap Ledger)
   -------------------------------------------------------------------------- */
function renderJourneyRecapLedger() {
  const dName = window.oracleData.domainsMap[selectedDomain]?.name || '問事課題';
  const sName = window.oracleData.domainsMap[selectedDomain]?.scenarios[selectedScenario] || '命運指引';
  const customNote = customInquiryText.trim();

  const domainEl = document.getElementById('recapLedgerDomain');
  const customEl = document.getElementById('recapLedgerCustom');
  const deityEl = document.getElementById('recapLedgerDeity');
  const ritualEl = document.getElementById('recapLedgerRitual');
  const cardEl = document.getElementById('recapLedgerCard');
  const wisdomEl = document.getElementById('recapLedgerWisdom');

  if (domainEl) domainEl.textContent = `${dName} · ${sName}`;
  if (customEl) customEl.textContent = customNote ? `「${customNote}」` : '誠心澄靜叩問';
  if (deityEl) deityEl.textContent = selectedDeity ? `${selectedDeity.zh} (${selectedDeity.culture_name || '古老文明'})` : '萬神守護';
  if (ritualEl) ritualEl.textContent = currentDrawnPoem?.ritualSummary || '聖意圓滿';
  if (cardEl && currentDrawnPoem) {
    cardEl.textContent = `${currentDrawnPoem.title} · ${currentDrawnPoem.fortune_rank || '吉'}`;
  }
  if (wisdomEl && currentDrawnPoem) {
    wisdomEl.textContent = `「${currentDrawnPoem.core_philosophy || '行藏收斂，待時而發，積微成山。'}」`;
  }
}

/* --------------------------------------------------------------------------
   初始化 Oracle Mode (綁定全部按鈕與互動)
   -------------------------------------------------------------------------- */
function initOracleMode() {
  // 1. Slice 0 導航
  const slice0Btn = document.getElementById('slice0StartBtn');
  const nextQuoteBtn = document.getElementById('zenNextQuoteBtn');
  if (slice0Btn) {
    slice0Btn.addEventListener('click', () => {
      selectedDomain = null;
      selectedScenario = null;
      window.sliceController.goToSlice(1);
    });
  }
  if (nextQuoteBtn) {
    nextQuoteBtn.addEventListener('click', nextZenQuote);
  }

  // 2. Slice 1 導航 & 心境輸入
  const slice1BackBtn = document.getElementById('slice1BackBtn');
  const slice1NextBtn = document.getElementById('slice1NextBtn');
  const customInp = document.getElementById('customInquiryInput');

  if (slice1BackBtn) {
    slice1BackBtn.addEventListener('click', () => window.sliceController.goToSlice(0));
  }
  if (slice1NextBtn) {
    slice1NextBtn.addEventListener('click', () => {
      if (customInp) customInquiryText = customInp.value;
      selectedCulture = null;
      selectedDeity = null;
      window.sliceController.goToSlice(2);
    });
  }

  // 3. Slice 2 導航 & 隨機神明 & 中央法相確認
  const slice2BackBtn = document.getElementById('slice2BackBtn');
  const slice2NextBtn = document.getElementById('slice2NextBtn');
  const randomDeityBtn = document.getElementById('randomDeityBtn');

  if (slice2BackBtn) {
    slice2BackBtn.addEventListener('click', () => window.sliceController.goToSlice(1));
  }
  if (slice2NextBtn) {
    slice2NextBtn.addEventListener('click', () => {
      openDeityConfirmModal();
    });
  }
  if (randomDeityBtn) {
    randomDeityBtn.addEventListener('click', () => {
      window.soundEngine.playChime();
      const rand = window.oracleData.getRandomDeity();
      if (rand) {
        selectedCulture = rand.culture_key || 'chinese';
        selectedDeity = rand;
        renderDeitySelector();
        updateSelectedDeityBanner();
        // 隨機抽取後立即於畫面正中央彈出法相光幕進行確認
        setTimeout(() => {
          openDeityConfirmModal();
        }, 150);
      }
    });
  }

  // 綁定神明法相中央確認彈窗按鈕
  const modalCloseBtn = document.getElementById('deityConfirmCloseBtn');
  const modalCancelBtn = document.getElementById('deityConfirmCancelBtn');
  const modalProceedBtn = document.getElementById('deityConfirmProceedBtn');

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeDeityConfirmModal);
  if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeDeityConfirmModal);
  if (modalProceedBtn) {
    modalProceedBtn.addEventListener('click', () => {
      closeDeityConfirmModal();
      window.sliceController.goToSlice(3);
    });
  }

  // 4. Slice 3 導航 & 祈請試煉互動
  const slice3BackBtn = document.getElementById('slice3BackBtn');
  const slice3NextBtn = document.getElementById('slice3NextBtn');
  const retryPrayerBtn = document.getElementById('retryPrayerBtn');
  const reselectDeityBtn = document.getElementById('reselectDeityBtn');

  if (slice3BackBtn) {
    slice3BackBtn.addEventListener('click', () => {
      if (deityPrayerTimer) { clearTimeout(deityPrayerTimer); deityPrayerTimer = null; }
      window.sliceController.goToSlice(2);
    });
  }
  if (slice3NextBtn) {
    slice3NextBtn.addEventListener('click', () => window.sliceController.goToSlice(4));
  }
  if (retryPrayerBtn) {
    retryPrayerBtn.addEventListener('click', () => {
      triggerDeitySummonStage(true); // 二次祈請，至誠感通必顯聖
    });
  }
  if (reselectDeityBtn) {
    reselectDeityBtn.addEventListener('click', () => {
      if (deityPrayerTimer) { clearTimeout(deityPrayerTimer); deityPrayerTimer = null; }
      window.sliceController.goToSlice(2);
    });
  }

  // 5. Slice 4 導航
  const slice4BackBtn = document.getElementById('slice4BackBtn');
  if (slice4BackBtn) {
    slice4BackBtn.addEventListener('click', () => window.sliceController.goToSlice(3));
  }

  // 6. Slice 5 導航
  const slice5AmuletBtn = document.getElementById('slice5AmuletBtn');
  const slice5RecapBtn = document.getElementById('slice5RecapBtn');
  if (slice5AmuletBtn) {
    slice5AmuletBtn.addEventListener('click', () => {
      if (!currentDrawnPoem) return;
      window.soundEngine.playChime();
      document.querySelector('[data-tab="mode-daily"]').click();
      renderCustomAmulet(currentDrawnPoem);
    });
  }
  if (slice5RecapBtn) {
    slice5RecapBtn.addEventListener('click', () => window.sliceController.goToSlice(6));
  }

  // 7. Slice 6 導航 & 海報下載
  const recapDownloadPosterBtn = document.getElementById('recapDownloadPosterBtn');
  const recapResetJourneyBtn = document.getElementById('recapResetJourneyBtn');

  if (recapDownloadPosterBtn) {
    recapDownloadPosterBtn.addEventListener('click', async () => {
      if (!currentDrawnPoem) return;
      window.soundEngine.playAuspiciousFanfare();
      await window.canvasPoster.generatePoster(currentDrawnPoem, selectedDeity);
    });
  }
  if (recapResetJourneyBtn) {
    recapResetJourneyBtn.addEventListener('click', () => {
      window.soundEngine.playSingingBowl();
      window.sliceController.goToSlice(1);
    });
  }

  // 初始進入 Slice 0
  onEnterSlice(0);
}

// 3D 卡牌視差傾斜特效
function setupCardTilt(element) {
  if (!element) return;
  element.addEventListener('mousemove', e => {
    const rect = element.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotX = -(y / (rect.height / 2)) * 12;
    const rotY = (x / (rect.width / 2)) * 12;
    element.style.transform = `rotateY(${180 + rotY}deg) rotateX(${rotX}deg)`;
  });

  element.addEventListener('mouseleave', () => {
    element.style.transform = `rotateY(180deg) rotateX(0deg)`;
  });
}


/* ==========================================================================
   5. 模式二：今日指引與御守產生器 (Daily Oracle Amulet)
   ========================================================================== */
let activeAmuletCanvas = null;

async function initDailyMode() {
  const drawDailyBtn = document.getElementById('drawDailyAmuletBtn');
  const downloadBtn = document.getElementById('downloadAmuletBtn');

  // 檢查今日是否已抽過
  const storedDaily = window.oracleData.getDailyRecord();
  if (storedDaily) {
    renderAmuletFromRecord(storedDaily);
  } else {
    // 預設先抽一張供預覽
    drawNewDailyAmulet();
  }

  if (drawDailyBtn) {
    drawDailyBtn.addEventListener('click', () => {
      window.soundEngine.playChime();
      drawNewDailyAmulet();
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (activeAmuletCanvas) {
        window.soundEngine.playBowl(432, 2.5);
        window.amuletGenerator.download(activeAmuletCanvas, `pantheon_amulet_${new Date().toISOString().slice(0, 10)}.png`);
      }
    });
  }
}

async function drawNewDailyAmulet() {
  const deity = window.oracleData.getRandomDeity();
  // 抽一張隨機華夏或古聖詩詞
  const poems = await window.oracleData.loadOracle('chinese');
  const poem = poems[Math.floor(Math.random() * poems.length)];
  poem.languageId = 'chinese';

  const record = { deity, poem, dateStr: new Date().toLocaleDateString('zh-TW') };
  window.oracleData.saveDailyRecord(record);
  renderAmuletFromRecord(record);
}

async function renderAmuletFromRecord(record) {
  const container = document.getElementById('amuletCanvasWrap');
  if (!container) return;

  const canvas = await window.amuletGenerator.generate({
    deity: record.deity,
    poem: record.poem,
    languageMeta: window.oracleData.getLanguage(record.poem ? record.poem.languageId : 'chinese'),
    dateStr: record.dateStr
  });

  activeAmuletCanvas = canvas;
  container.innerHTML = '';
  container.appendChild(canvas);
}

// 從自訂抽到的籤詩產生御守
async function renderCustomAmulet(poem) {
  const container = document.getElementById('amuletCanvasWrap');
  if (!container) return;

  const canvas = await window.amuletGenerator.generate({
    poem: poem,
    languageMeta: window.oracleData.getLanguage(poem.languageId),
    dateStr: new Date().toLocaleDateString('zh-TW')
  });

  activeAmuletCanvas = canvas;
  container.innerHTML = '';
  container.appendChild(canvas);
}

/* ==========================================================================
   6. 模式三：萬神圖鑑與百科 (Mythology Codex)
   ========================================================================== */
let codexCurrentType = 'deities'; // 'deities' or 'oracles'
let codexCurrentCulture = 'chinese';

function initCodexMode() {
  const cultureSelect = document.getElementById('codexCultureSelect');
  const typeDeitiesBtn = document.getElementById('codexTypeDeities');
  const typeOraclesBtn = document.getElementById('codexTypeOracles');
  const gallery = document.getElementById('codexGalleryGrid');

  // 填充圖鑑文明下拉
  if (cultureSelect) {
    cultureSelect.innerHTML = '';
    const languages = window.oracleData.getLanguages();
    languages.forEach(l => {
      const opt = new Option(`${l.icon} ${l.name_zh.split('·')[0]} (${l.script})`, l.id);
      cultureSelect.add(opt);
    });
    cultureSelect.value = codexCurrentCulture;

    cultureSelect.addEventListener('change', () => {
      window.soundEngine.playCardFlip();
      codexCurrentCulture = cultureSelect.value;
      renderCodex();
    });
  }

  if (typeDeitiesBtn && typeOraclesBtn) {
    typeDeitiesBtn.addEventListener('click', () => {
      window.soundEngine.playCardFlip();
      codexCurrentType = 'deities';
      typeDeitiesBtn.classList.add('active');
      typeOraclesBtn.classList.remove('active');
      renderCodex();
    });

    typeOraclesBtn.addEventListener('click', () => {
      window.soundEngine.playCardFlip();
      codexCurrentType = 'oracles';
      typeOraclesBtn.classList.add('active');
      typeDeitiesBtn.classList.remove('active');
      renderCodex();
    });
  }

  // 模態視窗關閉邏輯
  const modal = document.getElementById('cardDetailModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  renderCodex();
}

async function renderCodex() {
  const gallery = document.getElementById('codexGalleryGrid');
  const progressText = document.getElementById('codexProgressText');
  const progressBar = document.getElementById('codexProgressBar');
  if (!gallery) return;

  gallery.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #9ca3af;">載入圖鑑中...</div>';

  if (codexCurrentType === 'deities') {
    // 渲染 24 位神祇守護卡
    const deities = window.oracleData.getDeities(codexCurrentCulture);
    gallery.innerHTML = '';

    if (progressText && progressBar) {
      progressText.textContent = `${deities.length} / 24 尊神祇`;
      progressBar.style.width = '100%';
    }

    gallery.style.gridTemplateColumns = 'repeat(auto-fill, minmax(220px, 1fr))';

    deities.forEach(d => {
      const item = document.createElement('div');
      item.className = 'gallery-card-item is-deity';
      item.innerHTML = `
        <img class="gallery-card-thumb" src="${d.imagePath}" alt="${d.zh}" loading="lazy">
        <div class="gallery-card-info">
          <div class="gallery-card-title">${d.zh}</div>
          <div class="gallery-card-sub">${d.en}</div>
        </div>
      `;
      item.addEventListener('click', () => openDeityModal(d));
      gallery.appendChild(item);
    });
  } else {
    // 渲染 120 張神諭塔羅卡
    try {
      const poems = await window.oracleData.loadOracle(codexCurrentCulture);
      const unlockedMap = window.oracleData.getUnlockedCards();
      const unlockedList = unlockedMap[codexCurrentCulture] || [];

      if (progressText && progressBar) {
        const pct = Math.round((unlockedList.length / 120) * 100);
        progressText.textContent = `已解鎖 ${unlockedList.length} / 120 (${pct}%)`;
        progressBar.style.width = `${pct}%`;
      }

      gallery.style.gridTemplateColumns = 'repeat(auto-fill, minmax(150px, 1fr))';
      gallery.innerHTML = '';
      poems.forEach(p => {
        const isUnlocked = unlockedList.includes(p.id);
        const imgPath = window.oracleData.getCardImagePath(codexCurrentCulture, p.id);

        const item = document.createElement('div');
        item.className = `gallery-card-item is-oracle ${!isUnlocked ? 'locked' : ''}`;
        item.style.filter = isUnlocked ? 'none' : 'grayscale(0.85) brightness(0.6)';
        item.innerHTML = `
          <img class="gallery-card-thumb" src="${imgPath}" alt="${p.title}" loading="lazy">
          <div class="gallery-card-info">
            <div class="gallery-card-title">${p.title}</div>
            <div class="gallery-card-sub">${isUnlocked ? p.fortune_rank : '未解鎖'}</div>
          </div>
        `;
        item.addEventListener('click', () => {
          openOracleModal(p, codexCurrentCulture, imgPath);
        });
        gallery.appendChild(item);
      });
    } catch (e) {
      gallery.innerHTML = '<div style="color: #ef4444; padding: 20px;">載入神諭卡失敗</div>';
    }
  }
}

// 打開神祇卡詳情彈窗
function openDeityModal(deity) {
  window.soundEngine.playChime();
  const modal = document.getElementById('cardDetailModal');
  const content = document.getElementById('modalContentBody');
  if (!modal || !content) return;

  content.innerHTML = `
    <div style="text-align: center; margin-bottom: 20px;">
      <img src="${deity.imagePath}" style="width: 100%; max-width: 320px; aspect-ratio: 4/3; object-fit: cover; border-radius: 12px; border: 2px solid var(--gold-400); box-shadow: 0 10px 30px rgba(0,0,0,0.8); margin: 0 auto 16px; display: block;">
      <h2 class="serif gold-text" style="font-size: 28px; margin-bottom: 4px;">${deity.zh} · ${deity.en}</h2>
      <div style="color: var(--gold-300); font-weight: 600; font-size: 15px; margin-bottom: 12px;">【${deity.role}】</div>
    </div>
    <div style="background: rgba(12,10,8,0.7); border-radius: 12px; padding: 16px; border: 1px solid rgba(245,158,11,0.2); font-size: 14px; line-height: 1.8;">
      <p style="margin-bottom: 8px;"><strong>守護圖騰與聖器：</strong>${deity.symbols}</p>
      <p style="margin-bottom: 8px;"><strong>所屬文明：</strong>${deity.culture_name}</p>
      <p style="margin-bottom: 8px;"><strong>背景古文字符號：</strong>${deity.ancient_script}</p>
      <p><strong>神聖邊框紋飾：</strong>${deity.border_motifs}</p>
    </div>
  `;
  modal.classList.add('open');
}

// 打開神諭卡詳情彈窗
function openOracleModal(poem, langId, imgPath) {
  window.soundEngine.playCardFlip();
  const modal = document.getElementById('cardDetailModal');
  const content = document.getElementById('modalContentBody');
  if (!modal || !content) return;

  const poemLines = poem.original_poem ? poem.original_poem.join('<br>') : poem.original_poem_text;

  content.innerHTML = `
    <div style="text-align: center; margin-bottom: 20px;">
      <img src="${imgPath}" style="width: 100%; max-width: 260px; aspect-ratio: 9/15.5; object-fit: contain; background: #0c0a08; border-radius: 6px; border: 1px solid var(--border-gold); box-shadow: 0 10px 30px rgba(0,0,0,0.8); margin: 0 auto 16px; display: block; image-rendering: -webkit-optimize-contrast;">
      <div class="result-rank-badge">${poem.fortune_rank || '吉'}</div>
      <h2 class="serif gold-text" style="font-size: 26px; margin-bottom: 4px;">${poem.title} · ${poem.work_title || ''}</h2>
      <div style="color: #9ca3af; font-size: 13px;">${poem.culture_system || ''}</div>
    </div>
    <div class="poem-box" style="text-align: center; margin-bottom: 16px;">
      <div class="poem-lines" style="font-size: 18px;">${poemLines}</div>
    </div>
    <div class="philosophy-card">
      <div class="philosophy-header">❖ 核心哲理 ❖</div>
      <div class="philosophy-text">${poem.core_philosophy || poem.vernacular_explanation}</div>
    </div>
  `;
  modal.classList.add('open');
}
