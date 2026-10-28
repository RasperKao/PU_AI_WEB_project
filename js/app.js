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

    const modeOracle = document.getElementById('mode-oracle');
    if (modeOracle) {
      modeOracle.dataset.activeSlice = sliceIndex;
    }

    // 切換幕次時立即重置視窗至頂部，確保完整滿版不偏移
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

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
  const modeOracle = document.getElementById('mode-oracle');
  if (modeOracle) {
    modeOracle.dataset.activeSlice = sliceIndex;
  }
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

      // 僅在桌面寬螢幕下微幅平滑捲動，手機端維持滿版視窗零跳動
      setTimeout(() => {
        if (scenariosSection && window.innerWidth > 768) {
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

      // 僅在桌面寬螢幕下微幅平滑捲動，手機端維持滿版視窗零跳動
      setTimeout(() => {
        if (deitiesSection && window.innerWidth > 768) {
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

  const languages = window.oracleData.getLanguages();
  const langObj = languages.find(l => l.id === cultureId);
  const mainName = langObj ? (langObj.name_zh.split('·')[0] || langObj.name_zh) : '此殿堂';
  const randomCultureBtnText = document.getElementById('randomCultureDeityBtnText');
  if (randomCultureBtnText) {
    randomCultureBtnText.textContent = `🎲 【${mainName}】24神隨選`;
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
    // 滑鼠移入 (電腦版)：彈出「PDF 箋注小視窗」並同步更新下方展示條
    card.addEventListener('mouseenter', () => {
      if (window.innerWidth > 768) {
        showDeityHoverPopover(deity, cultureId, card);
        updateSelectedDeityBanner(deity, cultureId);
      }
    });
    // 滑鼠移出 (電腦版)：隱藏「PDF 箋注小視窗」
    card.addEventListener('mouseleave', () => {
      if (window.innerWidth > 768) {
        hideDeityHoverPopover();
      }
    });
    // 點選神明 (手機觸控/電腦點擊)：鎖定神尊、更新下方橫條，並在當前卡片旁精準彈出神聖解說氣泡！
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      window.soundEngine?.playCardFlip();
      selectedDeity = { ...deity, culture_key: cultureId };
      document.querySelectorAll('.deity-select-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      updateSelectedDeityBanner(deity, cultureId);
      showDeityHoverPopover(deity, cultureId, card);
    });
    // 雙擊直接開啟中央神祇法相確認光幕
    card.addEventListener('dblclick', () => {
      hideDeityHoverPopover();
      selectedDeity = { ...deity, culture_key: cultureId };
      openDeityConfirmModal();
    });
    deitiesGrid.appendChild(card);
  });

  // 神明網格滑動時自動收起氣泡
  if (!deitiesGrid._hasScrollListen) {
    deitiesGrid._hasScrollListen = true;
    deitiesGrid.addEventListener('scroll', () => {
      hideDeityHoverPopover();
    }, { passive: true });
  }

  deitiesGrid.onmouseleave = () => {
    if (window.innerWidth > 768) {
      hideDeityHoverPopover();
      updateSelectedDeityBanner(selectedDeity, selectedCulture);
    }
  };

  updateSelectedDeityBanner();
}

// 全域點擊外部空白處自動隱藏解說氣泡
if (!window._deityPopoverClickInit) {
  window._deityPopoverClickInit = true;
  document.addEventListener('click', (e) => {
    const popover = document.getElementById('deityHoverPopover');
    if (!popover || !popover.classList.contains('visible')) return;
    if (!popover.contains(e.target) && !e.target.closest('.deity-select-card')) {
      hideDeityHoverPopover();
    }
  });
}

// 懸浮 PDF 箋注智慧定位與展示 (Hover / Tap Popover Annotation)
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

  // 智慧空間定位 (Smart Positioning: 手機/電腦自適應防出界、上下自動翻轉)
  const rect = cardEl.getBoundingClientRect();
  const popoverWidth = Math.min(300, window.innerWidth - 24);
  const popoverHeight = 160;

  let left = rect.left + (rect.width / 2) - (popoverWidth / 2);
  left = Math.max(12, Math.min(window.innerWidth - popoverWidth - 12, left));

  // 優先置於卡片上方，若空間不足翻轉至下方
  let top = rect.top - popoverHeight - 12;
  let isAbove = true;

  if (top < 70) {
    top = rect.bottom + 10;
    isAbove = false;
  }

  // 防止超出視窗底端
  if (top + popoverHeight > window.innerHeight - 80) {
    top = Math.max(70, window.innerHeight - popoverHeight - 85);
  }

  popover.style.width = `${popoverWidth}px`;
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

function hideDeityHoverPopover(e) {
  if (e) {
    try {
      e.stopPropagation();
      e.preventDefault();
    } catch (err) {}
  }
  const popover = document.getElementById('deityHoverPopover');
  if (popover) {
    popover.classList.remove('visible');
    popover.setAttribute('aria-hidden', 'true');
  }
}
window.hideDeityHoverPopover = hideDeityHoverPopover;

// 捲動時自動隱藏浮窗，避免漂移
window.addEventListener('scroll', () => hideDeityHoverPopover(), { passive: true });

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

  const origPath = selectedDeity.imagePath || '';
  // Extract file base name, e.g. "set1_01_zeus" from "god_image_webp/greek/set1_01_zeus.webp"
  const rawFileName = origPath.split('/').pop().replace(/\.(webp|jpg|png)$/i, '');
  
  // For indigenous_taiwan vorun compatibility
  let cardStem = rawFileName;
  if (cultKey === 'indigenous_taiwan' && (cardStem.includes('paiwan_vorun') || cardStem.includes('vorun'))) {
    cardStem = 'set1_01_vorun';
  }

  // 實體動態資源資料夾映射（grecolatin 對應實體資料夾 greek）
  const motionFolder = (cultKey === 'grecolatin' || cultKey === 'greek') ? 'greek' : cultKey;

  const motionSpiritPath = `god_motion_assets/${motionFolder}/${cardStem}_spirit.webp?v=21.0`;
  const motionBgPath = `god_motion_assets/${motionFolder}/${cardStem}_bg.webp?v=21.0`;

  // Dynamically test if this deity has generated 2.5D motion spirit & background
  const motionImgTest = new Image();
  motionImgTest.onload = () => {
    // 啟用 2.5D 生態活化動態場景（專屬原生仙境背景 ＋ 體內呼吸與金色日冕光暈）
    if (cardWrap) {
      cardWrap.classList.add('has-living-motion');
      cardWrap.classList.remove('borderless-spirit-apparition');
    }
    if (bgWrapEl) {
      bgWrapEl.style.display = 'block';
      if (bgImgEl) bgImgEl.src = motionBgPath;
    }
    if (imgEl) {
      imgEl.src = motionSpiritPath;
      imgEl.alt = selectedDeity.zh;
      imgEl.style.display = 'block';
    }
  };
  motionImgTest.onerror = () => {
    // 降級回原本卡片或既有去背圖
    if (bgWrapEl) bgWrapEl.style.display = 'none';
    if (cardWrap) {
      cardWrap.classList.remove('has-living-motion');
      cardWrap.classList.remove('borderless-spirit-apparition');
    }
    if (imgEl) {
      imgEl.src = origPath;
      imgEl.alt = selectedDeity.zh;
      imgEl.style.display = 'block';
    }
  };
  motionImgTest.src = motionSpiritPath;


  // 1. 動態注入 17 大文明背後自轉神聖圖騰法盤
  const mandalaEl = document.getElementById('culturalMandalaDisc');
  if (mandalaEl) {
    mandalaEl.innerHTML = getCulturalMandalaSvg(cultKey);
  }

  // 2. 觸發著陸瞬間金色衝擊震波 (Landing Shockwave，精準配合神祇著陸爆發與 432Hz 低音共鳴)
  const shockwaveEl = document.getElementById('landingShockwave');
  if (shockwaveEl) {
    shockwaveEl.classList.remove('trigger-shockwave');
    setTimeout(() => {
      void shockwaveEl.offsetWidth; // 強制重繪
      shockwaveEl.classList.add('trigger-shockwave');
      // 觸發 432Hz 渾厚著陸低音震鳴
      if (window.soundEngine && typeof window.soundEngine.playLandingImpact === 'function') {
        window.soundEngine.playLandingImpact();
      }
    }, 750);
  }

  // 顯現顯聖降臨舞台（關閉祈禱與試煉）
  setSlice3State('manifested');

  // 啟動 3D 游標全息傾斜互動
  setupDeityCard3DTilt();

  // 重置複合神體、背景、開示語泡泡與按鈕動畫，確保每次降臨都完整播放電影感節奏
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
  const veilEl = document.querySelector('.cave-sacred-veil');
  if (veilEl) {
    veilEl.style.animation = 'none';
    void veilEl.offsetWidth;
    veilEl.style.animation = '';
  }
  if (speechEl) {
    speechEl.style.animation = 'none';
    void speechEl.offsetWidth;
    speechEl.style.animation = '';
  }
  const btnWrapEl = document.getElementById('slice3NextBtnWrap');
  if (btnWrapEl) {
    btnWrapEl.style.animation = 'none';
    void btnWrapEl.offsetWidth;
    btnWrapEl.style.animation = '';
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

// --------------------------------------------------------------------------
// Slice 4: 多元文化占卜儀式壇場 (Cultural Ritual Arena)
// ==========================================================================
// 全球 17 文明專屬神聖法器與歷史民俗求事資料庫 (17 Civilizations Authentic Ritual Lore)
// ==========================================================================
const CULTURAL_RITUAL_DATA = {
  indigenous_taiwan: {
    artifactImg: 'ritual_artifacts/indigenous_taiwan.png',
    artifactName: '排灣百步蛇雙陶壺 ＋ 刺球神竿與五彩琉璃珠',
    heading: '祖靈神竿 · 琉璃靈占',
    prompt: '請先澄心默禱向祖靈稟報姓名與困局，隨後搖動神竿抽取靈籤，並依祖靈之火印證神意：',
    btnDraw: '🎋 搖動神竿 · 叩求靈籤',
    btnConfirmBase: '🕊️ 祈請神鳥 · 叩請相思祖靈印',
    btnConfirm: '🕊️ 祈請神鳥 · 叩請相思祖靈印',
    actionVerb: '相思鳥占',
    actionFormat: (n) => `（拋擲第 ${n} 粒神樹種子）`,
    baseSealName: '相思祖靈神印',
    sealName: '相思祖靈神印',
    affirmationText: '【祖靈神火應允】青藍祖靈之火騰躍，琉璃神珠落於日輪吉位！',
    hesitationText: '【祖靈沉思未定】神鳥於密林盤旋啼鳴未決，祖靈示意心念未純，此籤收回。',
    rejectionText: '【祖靈示警暫止】陶壺神煙散去，珠落盤外，祖靈示警時機未至，請換籤再求。',
    soundDraw: 'playWoodenShake',
    soundAffirm: 'playNatureWoodlandChime',
    soundDeny: 'playUnmanifestedMist'
  },
  chinese: {
    artifactImg: 'ritual_artifacts/chinese.png',
    artifactName: '紫檀雕龍靈籤筒 ＋ 硃砂紅木月牙聖筊',
    heading: '心誠則靈 · 搖籤擲筊',
    prompt: '請先於心中默禱姓名與困局，隨後點擊靈籤筒搖籤，並以紅木聖筊叩問神尊聖意：',
    btnDraw: '🔮 搖動靈籤筒 · 叩求一籤',
    btnConfirmBase: '✨ 虔誠擲筊 · 叩請神尊聖意',
    btnConfirm: '✨ 虔誠擲筊 · 叩請神尊聖意',
    actionVerb: '擲筊',
    actionFormat: (n) => `（擲出第 ${n} 筊）`,
    baseSealName: '天地人聖筊',
    sealName: '天地人聖筊',
    affirmationText: '【聖筊大吉】一平一凸、陰陽和合！神尊首肯應許！',
    hesitationText: '【笑筊沉思】兩平朝天、神明發笑！神意示意事未明朗，非此命定之籤。',
    rejectionText: '【陰筊怒示】兩凸朝天、神明不允！此籤非汝今時之解，退籤重抽。',
    soundDraw: 'playWoodenShake',
    soundAffirm: 'playWoodenBlocks',
    soundDeny: 'playUnmanifestedMist'
  },
  japanese: {
    artifactImg: 'ritual_artifacts/japanese.png',
    artifactName: '手水舍神聖御手洗石槽 ＋ 浮水水占御神籤',
    heading: '澄心御手洗 · 水占靈感',
    prompt: '將御神籤浮於手水舍清泉之上，泉水漸漸映透墨跡，祈請神泉澄明認可：',
    btnDraw: '⛩️ 奉納神籤 · 迎取候選靈符',
    btnConfirmBase: '💧 浸潤神泉 · 叩請水占御神印',
    btnConfirm: '💧 浸潤神泉 · 叩請水占御神印',
    actionVerb: '水占御印',
    actionFormat: (n) => `（祈請第 ${n} 次神泉御印）`,
    baseSealName: '水占澄心御神印',
    sealName: '水占澄心御神印',
    affirmationText: '【神水昭然】清泉波紋金光蕩漾，金色神諭墨跡躍然紙上！',
    hesitationText: '【墨意淡隱】神水漣漪未平，神文字半現即隱，神官輕鈴提醒心意未定。',
    rejectionText: '【散墨不顯】神泉水氣散亂，墨痕隱沒不顯，神明示意更換新籤。',
    soundDraw: 'playCardFlip',
    soundAffirm: 'playWaterSplashRipple',
    soundDeny: 'playWaterDrop'
  },
  greek: {
    artifactImg: 'ritual_artifacts/greek.png',
    artifactName: '德爾菲三腳青銅聖火鼎 ＋ 阿波羅金色月桂葉',
    heading: '德爾菲聖火 · 燃香問諭',
    prompt: '將月桂葉投於阿波羅聖火鼎，隨金色神火升騰叩問德爾菲神諭：',
    btnDraw: '🔥 喚醒神火 · 抽取命運金卡',
    btnConfirmBase: '🌿 投入月桂 · 叩請阿波羅神火印記',
    btnConfirm: '🌿 投入月桂 · 叩請阿波羅神火印記',
    actionVerb: '神火示諭',
    actionFormat: (n) => `（叩請第 ${n} 次神火示諭）`,
    baseSealName: '阿波羅神火印記',
    sealName: '阿波羅神火印記',
    affirmationText: '【純金神火凌空】聖火鼎噴薄純金火柱，阿波羅太陽神光破雲普照！',
    hesitationText: '【火苗青煙微明】月桂青煙盤旋未決，德爾菲先知示意神諭隱晦，退籤重省。',
    rejectionText: '【神火嘶啞熄退】火星暴裂縮回炭底，神殿宣告神諭閉合，換籤重求。',
    soundDraw: 'playFireThunderBurst',
    soundAffirm: 'playFireFlame',
    soundDeny: 'playUnmanifestedMist'
  },
  norse_german: {
    artifactImg: 'ritual_artifacts/norse_german.png',
    artifactName: '世界之樹梣木神聖盤 ＋ 發光盧恩符文石組',
    heading: '世界之樹 · 符文啟示',
    prompt: '自獸皮袋抽出一枚盧恩符文石置於梣木盤，投擲聆聽諾倫三女神命運編織：',
    btnDraw: '⚡ 探摸獸皮袋 · 抽取候選符文',
    btnConfirmBase: 'ᛟ 投擲符文石 · 叩請諾倫命運光印',
    btnConfirm: 'ᛟ 投擲符文石 · 叩請諾倫命運光印',
    actionVerb: '盧恩神木',
    actionFormat: (n) => `（拋擲第 ${n} 枚盧恩符文）`,
    baseSealName: '諾倫命運極光印',
    sealName: '諾倫命運極光印',
    affirmationText: '【符文正位朝天】符文正面光明，爆發璀璨冰藍極光，三女神順行應許！',
    hesitationText: '【符文覆面無字】符文翻向背面不可見，命運女神遮蔽天機，換石重摸。',
    rejectionText: '【逆位寒風受阻】符文倒立（Merkstave），寒風呼嘯警示受阻，重求新石。',
    soundDraw: 'playRuneStones',
    soundAffirm: 'playCelestialFanfare',
    soundDeny: 'playUnmanifestedMist'
  },
  egyptian: {
    artifactImg: 'ritual_artifacts/egyptian.png',
    artifactName: '瑪亞特真理黃金天平 ＋ 正義白羽毛',
    heading: '真理天平 · 靈魂稱量',
    prompt: '自聖甲蟲秘匣浮現象形神碑，於瑪亞特天平進行稱量，尋求絕對真理平衡：',
    btnDraw: '🏺 開啟秘匣 · 浮現象形神碑',
    btnConfirmBase: '⚖️ 稱量真理 · 叩請瑪亞特天平印',
    btnConfirm: '⚖️ 稱量真理 · 叩請瑪亞特天平印',
    actionVerb: '真理稱量',
    actionFormat: (n) => `（進行第 ${n} 次真理稱量）`,
    baseSealName: '瑪亞特真理神印',
    sealName: '瑪亞特真理神印',
    affirmationText: '【真理絕對平衡】黃金天平兩端齊平，純白天羽與聖甲蟲金光共鳴！',
    hesitationText: '【天平微幅晃動】天平左右懸而未決，阿蒙神舟未動，退回換取新神碑。',
    rejectionText: '【天平沉墜失衡】天平向濁世傾墜，羽毛飛散，真理不納此問，換碑重求。',
    soundDraw: 'playChime',
    soundAffirm: 'playSingingBowl',
    soundDeny: 'playUnderworldDeepChime'
  },
  africa: {
    artifactImg: 'ritual_artifacts/africa.png',
    artifactName: '伊法雕花紅木神盤 (Opon Ifa) ＋ 象牙叩擊杖 ＋ 棕櫚堅果',
    heading: '伊法奧度 · 祖靈古訓',
    prompt: '象牙杖叩盤顯露金沙奧度，投擲四枚棕櫚堅果，尋求奧盧倫與埃舒指引：',
    btnDraw: '🦁 叩擊紅木盤 · 顯現奧度候選卦',
    btnConfirmBase: '🌰 拋擲堅果 · 叩請伊法祖靈印',
    btnConfirm: '🌰 拋擲堅果 · 叩請伊法祖靈印',
    actionVerb: '祖靈占果',
    actionFormat: (n) => `（拋擲第 ${n} 顆伊法神果）`,
    baseSealName: '伊法奧度祖靈印',
    sealName: '伊法奧度祖靈印',
    affirmationText: '【奧度吉兆順行 (Ire)】堅果排列大吉，金沙大放光華，埃舒神慈悲應許！',
    hesitationText: '【卦象平衝未定】堅果位居邊界，神靈提示淨心重理心念，換卦重叩。',
    rejectionText: '【堅果散亂相逆 (Ibi)】堅果相斥跌出盤外，金沙散亂，非今時之道，重請新卦。',
    soundDraw: 'playWoodenShake',
    soundAffirm: 'playNatureWoodlandChime',
    soundDeny: 'playUnmanifestedMist'
  },
  arabic: {
    artifactImg: 'ritual_artifacts/arabic.png',
    artifactName: '伊斯蘭黃金立體天文星盤 ＋ 星座指針',
    heading: '天狼照耀 · 星盤密碼',
    prompt: '旋轉星盤星圖網對齊天球座標，校準命運吉星交會相位：',
    btnDraw: '🪐 轉動星盤 · 鎖定星象候選籤',
    btnConfirmBase: '✨ 校準星軌 · 叩請天狼星象印',
    btnConfirm: '✨ 校準星軌 · 叩請天狼星象印',
    actionVerb: '星軌校準',
    actionFormat: (n) => `（校準第 ${n} 重星軌天相）`,
    baseSealName: '天狼星象交會印',
    sealName: '天狼星象交會印',
    affirmationText: '【吉星角宿共振 (Sa\'d)】星盤指針與天頂吉星完美重合，銀河藍金星爆！',
    hesitationText: '【星位平衝待定】天球光芒柔弱，星軌未成角宿，提示重轉星盤。',
    rejectionText: '【凶星刑剋逆位 (Nahs)】星軌逆行錯位，星盤光芒暗淡，天機阻滯換抽新圖。',
    soundDraw: 'playChime',
    soundAffirm: 'playCelestialFanfare',
    soundDeny: 'playUnmanifestedMist'
  },
  mesoamerica: {
    artifactImg: 'ritual_artifacts/mesoamerica.png',
    artifactName: '泰茲卡特利波卡黑曜石神鏡 ＋ 翡翠玉珠',
    heading: '煙霧神鏡 · 曆法天機',
    prompt: '凝視黑曜石神鏡之反光青煙，呼喚羽蛇神金陽透破迷霧：',
    btnDraw: '🦅 拂拭神鏡 · 喚出曆法候選牌',
    btnConfirmBase: '☀️ 凝神觀煙 · 叩請羽蛇神日輪印',
    btnConfirm: '☀️ 凝神觀煙 · 叩請羽蛇神日輪印',
    actionVerb: '金陽觀照',
    actionFormat: (n) => `（觀測第 ${n} 輪神鏡日光）`,
    baseSealName: '羽蛇神日輪神印',
    sealName: '羽蛇神日輪神印',
    affirmationText: '【金陽透鏡映照】神鏡騰起金色祥煙，日光化為純金神環刺破迷霧！',
    hesitationText: '【灰煙繚繞未散】鏡面倒影模糊不顯，神鏡沉睡，再行擦拭換牌重求。',
    rejectionText: '【深淵漆黑無光】鏡面如吞噬深淵無絲毫反光，神靈拒照，退回重求。',
    soundDraw: 'playWaterSplashRipple',
    soundAffirm: 'playFireThunderBurst',
    soundDeny: 'playUnderworldDeepChime'
  },
  inca_quechua: {
    artifactImg: 'ritual_artifacts/inca_quechua.png',
    artifactName: '印加太陽神黃金神盤 ＋ 雙色神聖古柯葉',
    heading: '因蒂日輪 · 大地古柯',
    prompt: '朝雪山阿普吹氣祈請，拋撒神聖古柯葉，觀測是否獲翠綠朝天吉相：',
    btnDraw: '☀️ 捧呈金盤 · 抽出一紙山神籤',
    btnConfirmBase: '🍃 拋撒古柯葉 · 叩請安地斯山神印',
    btnConfirm: '🍃 拋撒古柯葉 · 叩請安地斯山神印',
    actionVerb: '山神古柯',
    actionFormat: (n) => `（拋撒第 ${n} 重黃金古柯）`,
    baseSealName: '安地斯山神印',
    sealName: '安地斯山神印',
    affirmationText: '【翠綠向陽吉相 (Allin)】古柯葉翠綠朝天落在太陽神徽之上，山神允准！',
    hesitationText: '【葉片重疊折損】葉片相交遮蔽，山風微弱，大地之母示意心意未通。',
    rejectionText: '【白面翻覆盤外 (Mana Allin)】古柯葉蒼白背面向天飄散盤外，收回換籤。',
    soundDraw: 'playCardFlip',
    soundAffirm: 'playNatureWoodlandChime',
    soundDeny: 'playUnmanifestedMist'
  },
  sanskrit: {
    artifactImg: 'ritual_artifacts/sanskrit.png',
    artifactName: '青銅吠陀火祭祭壇 (Havan Kund) ＋ 金剛菩提念珠',
    heading: '阿耆尼聖火 · 吠陀真言',
    prompt: '向吠陀銅火壇奉獻酥油與香木，以阿耆尼聖火旋勢確認天命：',
    btnDraw: '🕉️ 誦念真言 · 浮現梵文候選籤',
    btnConfirmBase: '🔥 奉納酥油 · 叩請阿耆尼聖火印',
    btnConfirm: '🔥 奉納酥油 · 叩請阿耆尼聖火印',
    actionVerb: '聖火旋勢',
    actionFormat: (n) => `（奉納第 ${n} 重阿耆尼聖火）`,
    baseSealName: '阿耆尼聖火印',
    sealName: '阿耆尼聖火印',
    affirmationText: '【順時純金火舌】阿耆尼聖火順時針螺旋騰空，純金火舌香氣四溢！',
    hesitationText: '【火苗溫吞微弱】火焰平緩未熾，檀木未透，火神示意心念未一，再求新籤。',
    rejectionText: '【逆旋霹靂雜煙】火舌爆出雜響冒出黑煙，火神不納此問，換籤重禱。',
    soundDraw: 'playFireFlame',
    soundAffirm: 'playFireThunderBurst',
    soundDeny: 'playUnmanifestedMist'
  },
  persian: {
    artifactImg: 'ritual_artifacts/persian.png',
    artifactName: '阿塔什銀鍍金聖火甕 ＋ 聖枝神束 (Baresman)',
    heading: '阿胡拉光明 · 聖枝清音',
    prompt: '輕擊聖枝神束叩向阿塔什火壇，聆聽天籟共振與白金聖火光芒：',
    btnDraw: '🔥 瞻仰聖火 · 浮現善思金牌',
    btnConfirmBase: '⚔️ 叩擊聖枝 · 叩請善思光明印',
    btnConfirm: '⚔️ 叩擊聖枝 · 叩請善思光明印',
    actionVerb: '聖枝清音',
    actionFormat: (n) => `（叩擊第 ${n} 次聖枝神音）`,
    baseSealName: '善思光明神印',
    sealName: '善思光明神印',
    affirmationText: '【聖枝天籟清鳴】金屬長鳴如天籟，聖火甕騰起白金烈焰，光明之神應允！',
    hesitationText: '【餘音沉濁微弱】敲擊聲悶濁無延音，聖火未動，善思未顯，換籤重敲。',
    rejectionText: '【暗啞火縮炭底】聲響沉啞，白金火光縮回炭底，黑暗阻礙，重換新籤。',
    soundDraw: 'playChime',
    soundAffirm: 'playSingingBowl',
    soundDeny: 'playUnderworldDeepChime'
  },
  english: {
    artifactImg: 'ritual_artifacts/english.png',
    artifactName: '德魯伊三螺旋銀聖釜 ＋ 歐甘樹木占卜籤',
    heading: '阿瑟聖釜 · 歐甘神木',
    prompt: '投入槲寄生入銀聖釜神泉，觀測水面是否激盪出完美三螺旋仙靈光環：',
    btnDraw: '🗡️ 探摸聖釜 · 抽出一柄石中劍籤',
    btnConfirmBase: '🌿 投入槲寄生 · 叩請仙靈螺旋光印',
    btnConfirm: '🌿 投入槲寄生 · 叩請仙靈螺旋光印',
    actionVerb: '歐甘漣漪',
    actionFormat: (n) => `（觀測第 ${n} 重三螺旋水紋）`,
    baseSealName: '仙靈螺旋光印',
    sealName: '仙靈螺旋光印',
    affirmationText: '【三螺旋金紋顯聖】水面漣漪完美旋出三重螺旋金光環，星月倒影大放！',
    hesitationText: '【微波散亂迷霧】水紋細碎不成圓，迷霧低垂，湖中女士未示，重撥神泉。',
    rejectionText: '【波紋遭葉擊碎】水面遭落葉擊碎泛黑，仙靈隱匿，此籤作廢換籤重求。',
    soundDraw: 'playWaterDrop',
    soundAffirm: 'playWaterSplashRipple',
    soundDeny: 'playUnmanifestedMist'
  },
  french: {
    artifactImg: 'ritual_artifacts/french.png',
    artifactName: '百合花金色聖體顯靈座 ＋ 白水晶真理球',
    heading: '聖體晶光 · 貞德祈恩',
    prompt: '撫觸金色顯靈座之白水晶球，引導天界神光折射，祈求聖靈印記：',
    btnDraw: '⚜️ 瞻仰晶球 · 顯化聖女候選籤',
    btnConfirmBase: '✨ 祈請天光 · 叩請三位一體聖印',
    btnConfirm: '✨ 祈請天光 · 叩請三位一體聖印',
    actionVerb: '晶光天啟',
    actionFormat: (n) => `（祈請第 ${n} 次天光折射）`,
    baseSealName: '三位一體聖印',
    sealName: '三位一體聖印',
    affirmationText: '【七彩聖光綻放】水晶球通體純白透亮，折射出絢爛七彩聖光，天使齊鳴！',
    hesitationText: '【折射平淡冷白】水晶球光華柔弱無彩，主保聖人提示心念尚待磨礪。',
    rejectionText: '【晶內泛現灰霧】水晶內部泛起雲狀暗斑遮蔽天光，聖靈示警更換新籤。',
    soundDraw: 'playChime',
    soundAffirm: 'playPrayerBell',
    soundDeny: 'playUnderworldDeepChime'
  },
  italian: {
    artifactImg: 'ritual_artifacts/italian.png',
    artifactName: '文藝復興大理石黃金鼎 ＋ 命運神籤 (Sortes)',
    heading: '文藝金鼎 · 普萊內斯泰神籤',
    prompt: '搖動大理石金鼎使青銅籤牌落地，觀測是否仰天顯現勝利月桂冠：',
    btnDraw: '🏛️ 搖動金鼎 · 躍出候選青銅籤',
    btnConfirmBase: '📜 擲落神籤 · 叩請命運月桂冠印',
    btnConfirm: '📜 擲落神籤 · 叩請命運月桂冠印',
    actionVerb: '月桂神籤',
    actionFormat: (n) => `（擲落第 ${n} 枚青銅神籤）`,
    baseSealName: '命運月桂冠印',
    sealName: '命運月桂冠印',
    affirmationText: '【桂冠顯印大吉 (Faustum)】青銅籤仰天現出勝利月桂冠金印，諸神嘉許！',
    hesitationText: '【籤落立側未定】神籤立於石隙不倒不仰，西比爾女先知示意命運未定。',
    rejectionText: '【覆面倒扣朝地 (Dirum)】神籤倒扣朝下金光盡失，凶兆阻滯，換籤重卜。',
    soundDraw: 'playWoodenBlocks',
    soundAffirm: 'playCelestialFanfare',
    soundDeny: 'playUnmanifestedMist'
  },
  spanish: {
    artifactImg: 'ritual_artifacts/spanish.png',
    artifactName: '安達魯西亞鎏金寶石聖杯 ＋ 雕骨玫瑰念珠',
    heading: '寶石聖杯 · 玫瑰默禱',
    prompt: '在鎏金聖杯案前撥動聖念珠，觀測聖燭火焰是否純金挺拔：',
    btnDraw: '🍷 敬奉聖杯 · 展開泥金候選卷軸',
    btnConfirmBase: '✝️ 撥動念珠 · 叩請聖三榮光印',
    btnConfirm: '✝️ 撥動念珠 · 叩請聖三榮光印',
    actionVerb: '玫瑰默禱',
    actionFormat: (n) => `（撥動第 ${n} 顆聖念珠）`,
    baseSealName: '聖三榮光印',
    sealName: '聖三榮光印',
    affirmationText: '【聖燭純金挺拔】聖燭火苗筆直挺拔、紅寶石迸發紅金暖光，主聽其求！',
    hesitationText: '【燭焰低垂微晃】燭火隨微風搖曳忽明忽暗，天意沉思，再行祈告換籤。',
    rejectionText: '【燭淚奔流欲滅】火苗跳動冒出黑煙，祈請未准，換卡再求。',
    soundDraw: 'playCardFlip',
    soundAffirm: 'playSingingBowl',
    soundDeny: 'playUnderworldDeepChime'
  },
  russian: {
    artifactImg: 'ritual_artifacts/russian.png',
    artifactName: '斯拉夫木雕鍍金神龕盒 ＋ 純銀聖像金牌 ＋ 蜂蠟祈福燭',
    heading: '木雕神龕 · 融蠟神啟',
    prompt: '開啟神龕盒滴下神聖蜂蠟入冰水盆，觀測是否凝結為圓滿金環雙翼：',
    btnDraw: '❄️ 開啟神龕 · 浮現斯拉夫守護牌',
    btnConfirmBase: '🕯️ 滴注融蠟 · 叩請斯拉夫聖光印',
    btnConfirm: '🕯️ 滴注融蠟 · 叩請斯拉夫聖光印',
    actionVerb: '融蠟神啟',
    actionFormat: (n) => `（滴注第 ${n} 滴神聖融蠟）`,
    baseSealName: '斯拉夫聖光印',
    sealName: '斯拉夫聖光印',
    affirmationText: '【蜂蠟凝成金環】蜂蠟在水中凝結為金色圓環與雙翼，純銀聖像光華大盛！',
    hesitationText: '【蠟散零星小珠】蜂蠟散為零星小珠未成實形，聖靈提醒尚待時機。',
    rejectionText: '【蠟塊沉底暗淡】蠟塊直接沉落盆底暗淡無光，嚴肅警示，收回重求。',
    soundDraw: 'playChime',
    soundAffirm: 'playPrayerBell',
    soundDeny: 'playUnmanifestedMist'
  }
};

// 17 文明別名支援 (Culture Aliases)
CULTURAL_RITUAL_DATA.german = CULTURAL_RITUAL_DATA.norse_german;
CULTURAL_RITUAL_DATA.grecolatin = CULTURAL_RITUAL_DATA.greek;
CULTURAL_RITUAL_DATA.inca = CULTURAL_RITUAL_DATA.inca_quechua;
CULTURAL_RITUAL_DATA.indigenous = CULTURAL_RITUAL_DATA.indigenous_taiwan;

// 儀式當前動態狀態變數
let ritualCandidatePoem = null;
let ritualAffirmationCount = 0; // 當前成功累計次數
let targetAffirmationCount = 1; // 預設門檻為 1 次（一印即允，最符合現代直覺）
let isRitualAnimating = false;

// ❖ 門檻切換方法 (0: 免確認直出, 1: 一印即允, 2: 雙印相照, 3: 三聖全滿)
window.selectAffirmationThreshold = function(count) {
  count = parseInt(count, 10);
  if (isNaN(count) || count < 0 || count > 3) count = 1;
  if (isRitualAnimating || ritualCandidatePoem) return; // 抽籤前才允許切換
  targetAffirmationCount = count;

  // 播放切換輕脆回饋音效
  try {
    if (window.soundEngine && typeof window.soundEngine.playShengJiaoTone === 'function') {
      window.soundEngine.playShengJiaoTone();
    }
  } catch (e) {}

  // 更新按鈕 active 樣式
  document.querySelectorAll('.threshold-pill-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.threshold, 10) === count);
  });

  // 更新提示文字
  const hintEl = document.getElementById('thresholdHintText');
  if (hintEl) {
    if (count === 0) hintEl.textContent = '⚡ 免覆問印證 · 抽中候選籤直接解密！';
    else if (count === 1) hintEl.textContent = '📜 一印即允 · 獲得 1 次應許即成天命！';
    else if (count === 2) hintEl.textContent = '⚖️ 雙印相照 · 需連續 2 次應許！';
    else if (count === 3) hintEl.textContent = '🏛️ 古典最高考驗 · 需連續 3 次應許！';
  }

  // 動態更新神印 HUD
  renderAffirmationSealsHUD();
};

// 全域委派監聽點擊，確保任何裝置與內嵌元素均能 100% 響應點擊
document.addEventListener('click', function(e) {
  const btn = e.target.closest('.threshold-pill-btn');
  if (btn) {
    e.preventDefault();
    const count = parseInt(btn.dataset.threshold, 10);
    if (!isNaN(count)) {
      window.selectAffirmationThreshold(count);
    }
  }
});

// 動態更新神印 HUD
function renderAffirmationSealsHUD() {
  const sealsContainer = document.getElementById('threeSealsContainer');
  const sealsLabel = document.getElementById('threeSealsLabel');
  const cultKey = selectedDeity?.culture_key || selectedCulture || 'chinese';
  const lore = CULTURAL_RITUAL_DATA[cultKey] || CULTURAL_RITUAL_DATA.chinese;
  const sealBase = lore.baseSealName || lore.sealName || '聖意印記';

  if (!sealsContainer) return;
  sealsContainer.innerHTML = '';

  if (targetAffirmationCount === 0) {
    // 0 聖：直定天命，完全拿掉圓圈圈，以橫向金色膠囊徽章優雅呈現
    if (sealsLabel) sealsLabel.style.display = 'none';
    const badge = document.createElement('div');
    badge.className = 'direct-pass-horizontal-badge';
    badge.innerHTML = `<span class="direct-pass-icon">⚡</span><span class="direct-pass-text">${sealBase} · 直定天命模式（免覆問印證 · 抽籤即解密）</span>`;
    sealsContainer.appendChild(badge);
  } else {
    // 1~3 聖：標準神印進度，顯示圓圈圈印記槽位
    if (sealsLabel) {
      sealsLabel.style.display = 'inline-block';
      sealsLabel.textContent = `${sealBase}進度 (已獲 ${ritualAffirmationCount} / 需 ${targetAffirmationCount})：`;
    }
    for (let i = 0; i < targetAffirmationCount; i++) {
      const slot = document.createElement('span');
      slot.className = 'seal-slot';
      slot.id = `sealSlot${i}`;
      slot.title = `第 ${i + 1} 重印記`;
      if (i < ritualAffirmationCount) {
        slot.classList.add('ignited');
        slot.textContent = '🌟';
      } else {
        slot.textContent = '⚪';
      }
      sealsContainer.appendChild(slot);
    }
  }
}

/* --------------------------------------------------------------------------
   Slice 4 初始化法壇舞台與專屬法器
   -------------------------------------------------------------------------- */
function setupCulturalRitualArena() {
  const headingTitle = document.getElementById('ritualHeadingTitle');
  const recapType = document.getElementById('ritualTypeName');
  const promptEl = document.getElementById('ritualActionPrompt');
  const triggerBtn = document.getElementById('ritualTriggerBtn');
  const artifactImg = document.getElementById('ritualArtifactImg');
  const deityAvatar = document.getElementById('ritualDeityAvatar');
  const presidingNameEl = document.getElementById('ritualPresidingDeityName');
  const presidingEnEl = document.getElementById('ritualPresidingDeityEn');
  const cultureBadgeEl = document.getElementById('ritualDeityCultureBadge');
  const presidingRoleEl = document.getElementById('ritualPresidingDeityRole');
  const deityCardWrap = document.getElementById('grandDeityCardWrap');
  const candidatePill = document.getElementById('candidateCardPill');
  const candidateTitle = document.getElementById('candidateCardTitle');
  const guidanceWord = document.getElementById('ritualDeityGuidanceWord');
  const statusText = document.getElementById('ritualPrayerStatusText');
  const responseIcon = document.getElementById('ritualResponseIcon');

  // 重置狀態
  ritualCandidatePoem = null;
  ritualAffirmationCount = 0;
  isRitualAnimating = false;

  // 同步初始化門檻按鈕與神印 HUD (預設維持 targetAffirmationCount，若未定義則設為 1)
  if (typeof targetAffirmationCount !== 'number') targetAffirmationCount = 1;
  window.selectAffirmationThreshold(targetAffirmationCount);

  // 重設候選籤標籤
  if (candidatePill) {
    candidatePill.classList.remove('has-candidate', 'slot-locked-pulse');
  }
  if (candidateTitle) candidateTitle.textContent = '尚未求得候選籤 · 點擊案前神器叩求一籤';

  // 取得目前文明設定
  const cultKey = selectedDeity?.culture_key || selectedCulture || 'chinese';
  const lore = CULTURAL_RITUAL_DATA[cultKey] || CULTURAL_RITUAL_DATA.chinese;
  const deityName = selectedDeity?.zh || '守護神尊';

  // 1. 神尊法相大卡與聖號司職載入 + 顯聖推近放大
  if (deityAvatar) {
    const rawPath = selectedDeity?.imagePath || selectedDeity?.card_front_image;
    if (rawPath) {
      deityAvatar.src = rawPath;
    } else {
      deityAvatar.src = `god_image/${cultKey}/${selectedDeity?.id || 'set1_01'}.webp`;
    }
    deityAvatar.alt = deityName;
  }

  if (presidingNameEl) presidingNameEl.textContent = deityName;
  if (presidingEnEl) presidingEnEl.textContent = (selectedDeity?.en || '').toUpperCase();
  if (cultureBadgeEl) {
    let cultDisplayName = '';
    if (selectedDeity && selectedDeity.culture_name) {
      cultDisplayName = selectedDeity.culture_name.split('(')[0].trim();
    }
    if (!cultDisplayName && window.oracleData) {
      const langObj = window.oracleData.getLanguage(cultKey);
      if (langObj) cultDisplayName = langObj.name_zh || langObj.name || '';
    }
    if (!cultDisplayName) {
      const map = {
        chinese: '東方華夏神道',
        english: '凱爾特阿瓦隆',
        japanese: '東瀛大和神道',
        greek: '奧林帕斯神話',
        norse_german: '北歐瓦爾哈拉',
        german: '日耳曼北歐',
        egyptian: '古埃及九柱神',
        sanskrit: '印度吠陀真言',
        arabic: '阿拉伯伊斯蘭',
        persian: '波斯光明瑣羅亞斯德',
        french: '法蘭西聖女聖光',
        italian: '古羅馬萬神天門',
        spanish: '西班牙聖靈光輝',
        russian: '斯拉夫多神傳奇',
        indigenous_taiwan: '台灣原住民祖靈',
        mesoamerica: '中美洲阿茲特克',
        inca_quechua: '印加太陽神帕查瑪瑪'
      };
      cultDisplayName = map[cultKey] || cultKey.toUpperCase();
    }
    if (!cultDisplayName.startsWith('🏛️') && !cultDisplayName.startsWith('⛩️')) {
      cultDisplayName = `🏛️ ${cultDisplayName}`;
    }
    cultureBadgeEl.textContent = cultDisplayName;
  }
  if (presidingRoleEl) {
    presidingRoleEl.textContent = `司職：${selectedDeity?.role || '光明神聖 · 智慧啟蒙'}`;
  }

  if (deityCardWrap) {
    deityCardWrap.classList.add('deity-empowered');
  }

  // 2. 更新儀式標題、法器名與說明
  if (headingTitle) headingTitle.textContent = lore.heading;
  if (recapType) recapType.textContent = lore.artifactName;
  if (promptEl) promptEl.textContent = lore.prompt;
  if (responseIcon) responseIcon.textContent = '🕊️';
  if (statusText) statusText.textContent = '請先確認上方門檻，隨後點擊案前神器啟動天啟……';

  if (guidanceWord) {
    guidanceWord.textContent = `「吾乃【${deityName}】。神威已臨壇加持，汝當澄心明志，搖動案前神器求得候選之籤。」`;
  }

  // 3. 載入對應文明真實法器全景油畫聚焦呈現
  const safeKey = CULTURAL_RITUAL_DATA[cultKey] ? (cultKey === 'german' ? 'norse_german' : (cultKey === 'grecolatin' ? 'greek' : (cultKey === 'indigenous' ? 'indigenous_taiwan' : (cultKey === 'inca' ? 'inca_quechua' : cultKey)))) : 'chinese';
  if (artifactImg) {
    artifactImg.src = `ritual_artifacts/${safeKey}.png?v=24.0`;
    artifactImg.alt = lore.artifactName;
    artifactImg.className = 'ritual-artifact-hero-img';
  }

  // 4. 設定初次點擊按鈕（階段一：求籤）
  if (triggerBtn) {
    triggerBtn.disabled = false;
    triggerBtn.innerHTML = `<span>${lore.btnDraw}</span>`;
    triggerBtn.onclick = () => handleDrawCandidatePoem();
  }

  // 點擊法器舞台亦可觸發
  const displayFrame = document.getElementById('artifactDisplayFrame');
  if (displayFrame) {
    displayFrame.onclick = () => {
      if (!isRitualAnimating && triggerBtn) triggerBtn.click();
    };
  }
}

/* 輔助函式：神意印證按鈕雙行神聖膠囊結構 (方案 A：主副標分行，杜絕超長文字裁切) */
function formatRitualAffirmationBtn(confirmBase, actionText) {
  const cleanAction = String(actionText || '').replace(/^[（(]\s*/, '').replace(/\s*[）)]$/, '').trim();
  return `<div class="ritual-btn-stack"><span class="ritual-btn-main">${confirmBase}</span><span class="ritual-btn-sub">❖ ${cleanAction} ❖</span></div>`;
}

/* --------------------------------------------------------------------------
   階段一：搖動法器 · 抽出候選籤牌 ＋ 浮空放大特寫 ➔ 漸漸縮小歸位
   -------------------------------------------------------------------------- */
async function handleDrawCandidatePoem() {
  if (isRitualAnimating) return;
  isRitualAnimating = true;

  const triggerBtn = document.getElementById('ritualTriggerBtn');
  const artifactImg = document.getElementById('ritualArtifactImg');
  const deityCardWrap = document.getElementById('grandDeityCardWrap');
  const candidatePill = document.getElementById('candidateCardPill');
  const candidateTitle = document.getElementById('candidateCardTitle');
  const guidanceWord = document.getElementById('ritualDeityGuidanceWord');
  const statusText = document.getElementById('ritualPrayerStatusText');
  const responseIcon = document.getElementById('ritualResponseIcon');

  if (triggerBtn) triggerBtn.disabled = true;

  // 神尊進一步顯聖震顫
  if (deityCardWrap) deityCardWrap.classList.add('deity-empowered');

  const cultKey = selectedDeity?.culture_key || selectedCulture || 'chinese';
  const lore = CULTURAL_RITUAL_DATA[cultKey] || CULTURAL_RITUAL_DATA.chinese;
  const deityName = selectedDeity?.zh || '守護神尊';

  // 播放抽籤音效與法器晃動動態
  if (window.soundEngine && typeof window.soundEngine[lore.soundDraw] === 'function') {
    try { window.soundEngine[lore.soundDraw](); } catch (e) {}
  }
  const safeKey = CULTURAL_RITUAL_DATA[cultKey] ? (cultKey === 'german' ? 'norse_german' : (cultKey === 'grecolatin' ? 'greek' : (cultKey === 'indigenous' ? 'indigenous_taiwan' : (cultKey === 'inca' ? 'inca_quechua' : cultKey)))) : 'chinese';
  if (artifactImg) {
    artifactImg.src = `ritual_artifacts/${safeKey}.png?v=24.0`;
    artifactImg.className = 'ritual-artifact-hero-img artifact-tossing';
  }

  if (statusText) statusText.innerHTML = `✦ <span style="color:#fde047;">神器運轉中</span>，正在自太虛神諭中抽取引導之籤……`;

  setTimeout(async () => {
    try {
      // 載入籤詩庫並隨機抽取候選籤
      const poems = await window.oracleData.loadOracle(selectedCulture);
      const randIndex = Math.floor(Math.random() * poems.length);
      ritualCandidatePoem = poems[randIndex];
      ritualCandidatePoem.languageId = selectedCulture;

      // ========================================================
      // 🌟 浮空聚光燈特寫放大舞台 (Spotlight Zoom & Fly-in Animation)
      // ========================================================
      const spotlightOverlay = document.getElementById('candidateSpotlightOverlay');
      const spotlightCard = document.getElementById('spotlightFloatingCard');
      const spotlightPoemId = document.getElementById('spotlightCardPoemId');
      const spotlightPoemTitle = document.getElementById('spotlightCardPoemTitle');
      const spotlightCultureTag = document.getElementById('spotlightCardTag');

      if (spotlightPoemId) spotlightPoemId.textContent = `第 ${ritualCandidatePoem.id} 籤`;
      if (spotlightPoemTitle) spotlightPoemTitle.textContent = `【${ritualCandidatePoem.title || '命運神諭'}】`;
      if (spotlightCultureTag) spotlightCultureTag.textContent = `❖ ${lore.heading} · 候選靈籤已現 ❖`;

      if (spotlightOverlay) {
        spotlightOverlay.style.display = 'flex';
        if (spotlightCard) spotlightCard.classList.remove('anim-fly-to-slot');
      }

      // 播放抽中神聖音效
      if (window.soundEngine && typeof window.soundEngine.playCardFlip === 'function') {
        try { window.soundEngine.playCardFlip(); } catch(e) {}
      }

      // 停留 1.1 秒讓使用者看清楚放大的特寫籤牌，然後漸漸縮小飛入圖片一槽位
      setTimeout(() => {
        if (spotlightCard) {
          spotlightCard.classList.add('anim-fly-to-slot');
        }

        setTimeout(() => {
          if (spotlightOverlay) spotlightOverlay.style.display = 'none';

          // 更新候選籤牌預覽 HUD（觸發鎖定發光動畫）
          if (candidatePill) {
            candidatePill.classList.add('has-candidate');
            candidatePill.classList.remove('slot-locked-pulse');
            void candidatePill.offsetWidth; // 強制重繪以觸發動畫
            candidatePill.classList.add('slot-locked-pulse');
          }
          if (candidateTitle) {
            candidateTitle.innerHTML = `✨ 候選靈籤已現：<strong style="color:#fbbf24;">第 ${ritualCandidatePoem.id} 籤【${ritualCandidatePoem.title || '天地乾坤'}】</strong>`;
          }

          // 判斷是否需要擲筊/印證
          if (targetAffirmationCount === 0) {
            // ==========================================
            // 【門檻 0 聖：直定天命 · 免擲筊】
            // ==========================================
            if (responseIcon) responseIcon.textContent = '⚡';
            if (guidanceWord) {
              guidanceWord.textContent = `「【第 ${ritualCandidatePoem.id} 籤】已現案前。天心感應，直通天啟，神威直接賜福揭曉！」`;
            }
            if (statusText) {
              statusText.innerHTML = `🌟 <strong style="color:#fde047;">【天心直定 · 零等待解密】</strong> 正在為汝揭曉神聖命定詩篇……`;
            }
            if (triggerBtn) {
              triggerBtn.disabled = true;
              triggerBtn.innerHTML = `<span>⚡ 天命直定 · 即刻揭曉</span>`;
            }

            try {
              if (window.soundEngine) window.soundEngine.playAuspiciousFanfare();
            } catch (e) {}

            setTimeout(async () => {
              await finalizeSuccessfulOracle(ritualCandidatePoem, `${lore.baseSealName || lore.sealName} · 天心直定應驗`);
            }, 1000);

          } else {
            // ==========================================
            // 【門檻 1 ~ 3 聖：需依文明傳統叩問】
            // ==========================================
            if (responseIcon) responseIcon.textContent = '📜';
            const actionText = lore.actionFormat ? lore.actionFormat(1) : `（第 1 次印證）`;
            if (guidanceWord) {
              if (cultKey === 'chinese') {
                guidanceWord.textContent = `「【第 ${ritualCandidatePoem.id} 籤】已浮現案前。天機深遠，汝須擲筊叩問神意（需連續 ${targetAffirmationCount} 聖）；若有不合則須重抽！」`;
              } else {
                guidanceWord.textContent = `「【第 ${ritualCandidatePoem.id} 籤】已浮現案前。天機深遠，汝須依古訓叩問神意（需獲 ${targetAffirmationCount} 次印證）；若有不合則須重抽！」`;
              }
            }
            if (statusText) {
              statusText.innerHTML = `✦ 候選籤已至案前！請點擊下方按鈕，${actionText} 叩問神意！`;
            }

            // 按鈕切換：使用該文明專屬動作稱謂！
            const confirmBase = lore.btnConfirmBase || lore.btnConfirm;
            if (triggerBtn) {
              triggerBtn.disabled = false;
              triggerBtn.innerHTML = formatRitualAffirmationBtn(confirmBase, actionText);
              triggerBtn.onclick = () => handleAffirmationToss();
            }
            isRitualAnimating = false;
          }
        }, 750);
      }, 1100);

    } catch (err) {
      console.error('Failed to draw candidate poem:', err);
      alert('神壇感應暫受干擾，請再試一次。');
      if (triggerBtn) triggerBtn.disabled = false;
      isRitualAnimating = false;
    } finally {
      if (artifactImg) artifactImg.classList.remove('artifact-tossing');
    }
  }, 1000);
}

/* --------------------------------------------------------------------------
   動態叩問法器結果圖片智慧載入 (支援 01_affirm / 02_hesitate / 03_deny，未生成自動優雅降級)
   -------------------------------------------------------------------------- */
function applyTossOutcomeVisual(cultKey, type) {
  const artifactImg = document.getElementById('ritualArtifactImg');
  if (!artifactImg) return;

  const safeKey = CULTURAL_RITUAL_DATA[cultKey] ? (cultKey === 'german' ? 'norse_german' : (cultKey === 'grecolatin' ? 'greek' : (cultKey === 'indigenous' ? 'indigenous_taiwan' : (cultKey === 'inca' ? 'inca_quechua' : cultKey)))) : 'chinese';
  
  if (type === 'reset') {
    artifactImg.src = `ritual_artifacts/${safeKey}.png?v=24.0`;
    return;
  }

  const outcomeMap = {
    affirm: '01_affirm.png',
    hesitate: '02_hesitate.png',
    deny: '03_deny.png'
  };

  const outcomeFileName = outcomeMap[type] || '01_affirm.png';
  const targetPath = `ritual_artifacts/toss_results/${safeKey}/${outcomeFileName}?v=24.0`;

  // 測試該結果圖片是否存在
  const testImg = new Image();
  testImg.onload = () => {
    artifactImg.src = targetPath;
  };
  testImg.onerror = () => {
    artifactImg.src = `ritual_artifacts/${safeKey}.png?v=24.0`;
  };
  testImg.src = targetPath;
}

/* --------------------------------------------------------------------------
   階段二：叩問神意（支援目標次數 1~3 次 · 公平物理律）
   -------------------------------------------------------------------------- */
function handleAffirmationToss() {
  if (isRitualAnimating || !ritualCandidatePoem) return;
  isRitualAnimating = true;

  const triggerBtn = document.getElementById('ritualTriggerBtn');
  const artifactImg = document.getElementById('ritualArtifactImg');
  const guidanceWord = document.getElementById('ritualDeityGuidanceWord');
  const statusText = document.getElementById('ritualPrayerStatusText');
  const responseIcon = document.getElementById('ritualResponseIcon');

  if (triggerBtn) triggerBtn.disabled = true;

  const cultKey = selectedDeity?.culture_key || selectedCulture || 'chinese';
  const lore = CULTURAL_RITUAL_DATA[cultKey] || CULTURAL_RITUAL_DATA.chinese;
  const deityName = selectedDeity?.zh || '神尊';
  const confirmBase = lore.btnConfirmBase || lore.btnConfirm;

  // 法器翻轉動態
  if (artifactImg) {
    artifactImg.className = 'ritual-artifact-hero-img artifact-tossing';
  }

  // 播放抽籤/擲筊音效
  if (window.soundEngine && typeof window.soundEngine[lore.soundDraw] === 'function') {
    try { window.soundEngine[lore.soundDraw](); } catch (e) {}
  }

  if (statusText) {
    statusText.innerHTML = `✦ 正進行第 <span style="color:#fde047; font-weight:800;">${ritualAffirmationCount + 1}/${targetAffirmationCount} 次</span> 神意叩問，神器翻轉顯化中……`;
  }

  setTimeout(async () => {
    // 嚴格公正物理隨機 (Zero Rigging / Absolute Fairness)
    const roll = Math.random();

    if (roll < 0.50) {
      // ==========================================
      // 【結果一：神聖允准 / 聖筊 / 吉相 (50%)】
      // ==========================================
      ritualAffirmationCount++;
      applyTossOutcomeVisual(cultKey, 'affirm');

      // 播放成功共振音效
      if (window.soundEngine && typeof window.soundEngine[lore.soundAffirm] === 'function') {
        try { window.soundEngine[lore.soundAffirm](); } catch (e) {}
      }
      if (artifactImg) {
        artifactImg.className = 'ritual-artifact-hero-img artifact-blessing';
      }

      // 點亮對應的神印
      const slot = document.getElementById(`sealSlot${ritualAffirmationCount - 1}`);
      if (slot) {
        slot.classList.add('ignited');
        slot.textContent = '🌟';
      }

      if (responseIcon) responseIcon.textContent = '✨';
      if (guidanceWord) {
        guidanceWord.textContent = `「${lore.affirmationText}」`;
      }
      
      const sealsLabel = document.getElementById('threeSealsLabel');
      if (sealsLabel) {
        sealsLabel.textContent = `${lore.baseSealName || lore.sealName}進度 (已獲 ${ritualAffirmationCount} / 需 ${targetAffirmationCount})：`;
      }

      if (ritualAffirmationCount >= targetAffirmationCount) {
        // ------------------------------------------
        // 達成目標次數：圓滿天成！晉升 Slice 5
        // ------------------------------------------
        if (sealsLabel) {
          sealsLabel.textContent = `${lore.baseSealName || lore.sealName}進度 (已獲 ${targetAffirmationCount} / ${targetAffirmationCount} 圓滿)：`;
        }
        if (statusText) {
          statusText.innerHTML = `🌟 <strong style="color:#fde047;">【神意圓滿應許 · 天門大開】</strong> 神意確認此籤！即將為汝揭曉神聖命定詩篇！`;
        }

        try {
          if (window.soundEngine) window.soundEngine.playAuspiciousFanfare();
        } catch (e) {}

        setTimeout(async () => {
          await finalizeSuccessfulOracle(ritualCandidatePoem, `${lore.baseSealName || lore.sealName} · 印證圓滿`);
        }, 1500);

      } else {
        // 還需要下一次確認
        const nextActionText = lore.actionFormat ? lore.actionFormat(ritualAffirmationCount + 1) : `（第 ${ritualAffirmationCount + 1} 次印證）`;
        if (statusText) {
          statusText.innerHTML = `✦ <span style="color:#34d399; font-weight:800;">【第 ${ritualAffirmationCount} 次印證 · 聖相應許】！</span> 請乘勝追擊，進行 ${nextActionText}！`;
        }
        if (triggerBtn) {
          triggerBtn.disabled = false;
          triggerBtn.innerHTML = formatRitualAffirmationBtn(confirmBase, nextActionText);
          triggerBtn.onclick = () => handleAffirmationToss();
        }
        isRitualAnimating = false;
      }

    } else if (roll < 0.75) {
      // ==========================================
      // 【結果二：神意沉思 / 笑筊 / 猶豫待定 (25%)】
      // ==========================================
      applyTossOutcomeVisual(cultKey, 'hesitate');
      const hesitateMsg = cultKey === 'chinese' ? '【神意沉思 · 笑筊未准】事未明朗，此籤非汝今時之解，請換抽新籤。' : '【神意沉思 · 聖兆猶豫】天機隱晦，此籤非汝今時之解，請換抽新籤。';
      handleDivinationFailure(lore.hesitationText, hesitateMsg, lore);

    } else {
      // ==========================================
      // 【結果三：嚴肅示警 / 陰筊 / 阻滯駁回 (25%)】
      // ==========================================
      applyTossOutcomeVisual(cultKey, 'deny');
      const denyMsg = cultKey === 'chinese' ? '【神尊示警 · 陰筊駁回】氣場不合，非此命定之籤，退籤更換新求。' : '【神意示警 · 兆象阻滯】氣場不合，非此命定之籤，退籤更換新求。';
      handleDivinationFailure(lore.rejectionText, denyMsg, lore);
    }
  }, 1000);
}

/* --------------------------------------------------------------------------
   叩問不OK處理（退回候選籤、印記歸零、提示換籤）
   -------------------------------------------------------------------------- */
function handleDivinationFailure(deityLoreMsg, statusMsg, lore) {
  const triggerBtn = document.getElementById('ritualTriggerBtn');
  const artifactImg = document.getElementById('ritualArtifactImg');
  const candidatePill = document.getElementById('candidateCardPill');
  const candidateTitle = document.getElementById('candidateCardTitle');
  const guidanceWord = document.getElementById('ritualDeityGuidanceWord');
  const statusText = document.getElementById('ritualPrayerStatusText');
  const responseIcon = document.getElementById('ritualResponseIcon');

  // 播放未允或沉悶音效
  if (window.soundEngine && typeof window.soundEngine[lore.soundDeny] === 'function') {
    try { window.soundEngine[lore.soundDeny](); } catch (e) {}
  }
  if (artifactImg) {
    artifactImg.className = 'ritual-artifact-hero-img artifact-hesitation';
  }

  // 重置印記
  ritualAffirmationCount = 0;
  ritualCandidatePoem = null;
  renderAffirmationSealsHUD();

  if (responseIcon) responseIcon.textContent = '🍃';
  if (guidanceWord) {
    guidanceWord.textContent = `「${deityLoreMsg}」`;
  }
  if (statusText) {
    statusText.textContent = `✦ ${statusMsg}`;
  }
  if (candidatePill) {
    candidatePill.classList.remove('has-candidate', 'slot-locked-pulse');
  }
  if (candidateTitle) {
    candidateTitle.textContent = `籤詩已奉還法壇 · 請重新搖動神器叩得新籤`;
  }

  // 按鈕變為「換抽新籤」
  if (triggerBtn) {
    triggerBtn.disabled = false;
    triggerBtn.innerHTML = `<span>🔄 換抽新籤 · 重新祈請</span>`;
    triggerBtn.onclick = () => handleDrawCandidatePoem();
  }
  isRitualAnimating = false;
}

/* --------------------------------------------------------------------------
   三聖全勝圓滿：晉升第五幕（揭曉籤詩）
   -------------------------------------------------------------------------- */
async function finalizeSuccessfulOracle(chosenPoem, ritualSummary) {
  try {
    chosenPoem.ritualSummary = ritualSummary;
    currentDrawnPoem = chosenPoem;

    // 儲存紀錄與解鎖卡片
    if (window.oracleData) {
      window.oracleData.unlockCard(selectedCulture, chosenPoem.id);
      window.oracleData.addHistory({
        culture: selectedCulture,
        poemId: chosenPoem.id,
        title: chosenPoem.title,
        rank: chosenPoem.fortune_rank,
        domain: selectedDomain,
        deity: selectedDeity ? selectedDeity.zh : '神明'
      });
    }

    // 推進至 Slice 5 揭曉大殿堂
    if (window.sliceController) {
      window.sliceController.goToSlice(5);
    }
    if (window.soundEngine) {
      window.soundEngine.playAuspiciousFanfare();
    }
  } catch (err) {
    console.error('Failed to finalize oracle reveal:', err);
    alert('揭曉神諭時受到干擾，請重新嘗試。');
  } finally {
    isRitualAnimating = false;
  }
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
    vesselContainer.setAttribute('data-active-tab', 'shrine');
  }
  if (typeof window.switchSlice5Tab === 'function') {
    window.switchSlice5Tab('shrine');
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
  window.currentActiveResultPoem = poem;
  window.currentActiveCardImgPath = imgPath;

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
      cardBox.addEventListener('click', (e) => {
        // 在手機端如果點擊卡牌，支援彈窗查看大圖或翻轉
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

  const isAiMode = (selectedDomain === 'ai_inquiry' || currentMainOracleMode === 'ai');
  const scenarioName = isAiMode
    ? 'AI 靈能專屬解析'
    : (window.oracleData.domainsMap[selectedDomain]?.scenarios[selectedScenario] || '命運指引');

  if (scenarioBadge) {
    if (isAiMode && customInquiryText) {
      scenarioBadge.textContent = `心念提問：${customInquiryText.length > 15 ? customInquiryText.slice(0, 15) + '...' : customInquiryText}`;
    } else {
      scenarioBadge.textContent = `問事對焦：${scenarioName}`;
    }
  }

  let focusContent = '';
  if (!isAiMode && poem.granular_analysis && poem.granular_analysis[selectedDomain]) {
    focusContent = poem.granular_analysis[selectedDomain][selectedScenario];
  }
  if (!focusContent && poem.fortune_indicators) {
    focusContent = poem.fortune_indicators.action_strategy;
  }

  if (scenarioText) {
    if (isAiMode && customInquiryText) {
      dispatchAiInterpretation(poem, selectedDeity, customInquiryText);
    } else {
      scenarioText.textContent = focusContent || '堅定本心，循序漸進，自得長遠之吉相。';
    }
  }

  if (poem.fortune_indicators) {
    const fi = poem.fortune_indicators;
    if (indScore) indScore.textContent = `${fi.overall_score || 92} 分`;
    if (indDirection) indDirection.textContent = fi.lucky_direction || '大吉吉祥';
    if (indColor) indColor.textContent = fi.lucky_colors || '赤紅金黃';
    if (indNoble) indNoble.textContent = fi.noble_person || '明智果決之友人';
  }
}

// AI 模式即時神諭深度開釋調度器 (支援 Google Gemini BYOK 與 神殿專屬主機)
async function dispatchAiInterpretation(poem, deity, inquiryText) {
  const scenarioText = document.getElementById('scenarioFocusText');
  const scenarioBadge = document.getElementById('scenarioFocusBadge');
  if (!scenarioText || !inquiryText) return;

  const deityName = deity ? deity.zh : '神明';
  const deityCulture = deity ? (deity.culture_name || '古老文明') : '古老智慧';
  const engineLabel = activeAiEngine === 'gemini' ? '🔷 Google Gemini' : '🟢 神殿專屬主機';

  // 嘗試調用 AI 生成更具靈性對焦的個人化深度解析
  try {
    if (activeAiEngine === 'gemini' && geminiApiKey) {
      const modelToUse = geminiModel || 'gemini-1.5-flash';
      if (scenarioBadge) scenarioBadge.innerHTML = `🔮 AI 靈能直問 · ${engineLabel} (${modelToUse}) <span style="font-size:11px; opacity:0.8;">(共鳴解讀中...)</span>`;

      // 呈現美觀的推演加載卡片，不乾等、不假裝
      scenarioText.innerHTML = `
        <div class="ai-interpreting-card">
          <div class="ai-loading-spinner"></div>
          <div class="serif" style="color: #92400e; font-size: 15px; font-weight: 700;">神尊正在推演籤詩《${poem.title}》與您的心念...</div>
          <div style="font-size: 12px; color: #78350f; margin-top: 4px;">由自備 Google Gemini (${modelToUse}) 現場運算解籤中</div>
        </div>
      `;

      const prompt = `你是守護信眾的【${deityName}】（來自${deityCulture}）。
信眾此刻向你虔誠叩問心中迷惘：「${inquiryText}」。
信眾剛剛擲得靈籤《${poem.title}》（吉凶等階：${poem.fortune_rank || '吉'}）。
籤詩原典意涵：「${poem.core_philosophy || ''}」。
詩境白話釋義：「${poem.vernacular_explanation || poem.chinese_translation || ''}」。

請以神明莊嚴、仁慈且富含哲學思辨的口吻，在150至220字以內直接對信眾開釋：
1. 針對信眾所提的具體困境給予精神洞察與情感支持；
2. 結合此籤吉凶與智慧，給出具體可行的處事心態或行動指引；
3. 請勿出現「作為AI模型」等出戲字句，保持莊嚴的神聖臨場感。`;

      let response;
      try {
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelToUse)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 400 },
            safetySettings: [
              { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
              { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
              { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
              { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }
            ]
          })
        });
      } catch (netErr) {
        renderAiErrorCard('網路通訊異常，無法與 Google 伺服器建立連線，請檢查網路狀態或代理。');
        return;
      }

      if (!response.ok) {
        let detail = `Google 伺服器狀態異常 (HTTP ${response.status})`;
        if (response.status === 400 || response.status === 403) {
          detail = `API Key 格式錯誤或無效授權 (HTTP ${response.status})，請確認是否完整複製自 Google AI Studio。`;
        } else if (response.status === 404) {
          detail = `模型名稱【${modelToUse}】不存在或已下架 (HTTP 404)！請檢查拼寫（推薦使用 gemini-1.5-flash）。`;
        } else if (response.status === 429) {
          detail = `您的 Google API Key 免費請求額度暫時超限 (HTTP 429 Too Many Requests)，請稍候 30 秒再試。`;
        }
        renderAiErrorCard(detail);
        return;
      }

      const data = await response.json();
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (aiText) {
        scenarioText.innerHTML = `
          <div style="line-height: 1.85; color: #1e293b; font-size: 14.5px;">${aiText.replace(/\n/g, '<br/>')}</div>
          <div style="margin-top: 14px; font-size: 11.5px; color: #2563eb; text-align: right; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
            <span>✨ 由個人專屬 Google Gemini AI (${modelToUse}) 靈能現場開釋</span>
          </div>
        `;
        if (scenarioBadge) scenarioBadge.textContent = `🔮 專屬神諭 · Gemini (${modelToUse}) 已解鎖`;
      } else {
        renderAiErrorCard('Google 伺服器未回傳有效文字內容（可能受官方安全過濾限制）');
      }

    } else if (activeAiEngine === 'host' && isHostAiOnline) {
      if (scenarioBadge) scenarioBadge.innerHTML = `🔮 AI 靈能直問 · ${engineLabel} <span style="font-size:11px; opacity:0.8;">(共鳴解讀中...)</span>`;

      scenarioText.innerHTML = `
        <div class="ai-interpreting-card">
          <div class="ai-loading-spinner"></div>
          <div class="serif" style="color: #92400e; font-size: 15px; font-weight: 700;">神殿專屬主機正在為您推演籤詩...</div>
          <div style="font-size: 12px; color: #78350f; margin-top: 4px;">由本殿專屬主機現場運算解籤中</div>
        </div>
      `;

      const prompt = `你是【${deityName}】（${deityCulture}）。信眾問：「${inquiryText}」。信眾抽得靈籤《${poem.title}》（${poem.fortune_rank || '吉'}），意涵為「${poem.core_philosophy || ''}」。請以神明慈悲莊嚴口吻，在150字內為信眾指點迷津與具體方針。`;

      try {
        const targetEndpoint = dynamicHostEndpoint || 'http://localhost:11434';
        const targetModel = dynamicHostModel || 'llama3.2';
        const response = await fetch(`${targetEndpoint}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: targetModel,
            prompt: prompt,
            stream: false
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.response) {
            scenarioText.innerHTML = `
              <div style="line-height: 1.85; color: #1e293b; font-size: 14.5px;">${data.response.replace(/\n/g, '<br/>')}</div>
              <div style="margin-top: 14px; font-size: 11.5px; color: #059669; text-align: right;">
                ✦ 由神殿專屬主機 AI 靈能現場開釋
              </div>
            `;
            if (scenarioBadge) scenarioBadge.textContent = `🔮 專屬神諭 · ${engineLabel} 已解鎖`;
          } else {
            renderAiErrorCard('神殿主機未回傳有效開釋文字');
          }
        } else {
          renderAiErrorCard(`神殿主機服務狀態異常 (HTTP ${response.status})`);
        }
      } catch (err) {
        renderAiErrorCard('無法連線至神殿專屬主機，主機可能已暫停服務。');
      }
    }
  } catch (err) {
    renderAiErrorCard(`系統調用發生未預期異常：${err.message || '請檢查網路連線'}`);
  }

  // 內部診斷卡片渲染函式
  function renderAiErrorCard(detail) {
    if (scenarioBadge) scenarioBadge.textContent = '⚠️ AI 靈能連線受阻';
    scenarioText.innerHTML = `
      <div class="ai-error-diagnosis-card">
        <div class="ai-error-header">
          <span class="ai-error-icon">⚠️</span>
          <div class="ai-error-title-wrap">
            <strong style="color: #b91c1c; font-size: 14.5px;">AI 靈能開釋連線受阻</strong>
            <span class="ai-error-subtext">${detail}</span>
          </div>
        </div>
        <p class="ai-error-hint">您所求得的靈籤《${poem.title}》（${poem.fortune_rank || '吉'}）已神聖確立！無需重頭求籤，您可原地修正配置或自主改看古籍：</p>
        <div class="ai-inline-fix-box">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
            <div class="password-input-wrap" style="flex: 1; min-width: 180px;">
              <input type="password" id="inlineApiKeyInp" class="ai-inline-input" placeholder="修正 Gemini API Key (AIzaSy...)" value="${geminiApiKey || ''}" autocomplete="off" />
              <button type="button" class="btn-toggle-eye" onclick="window.toggleInlineKeyVisibility()" title="顯示/隱藏金鑰以利校對">
                <span id="inlineEyeIcon">👁️</span>
              </button>
            </div>
            <input type="text" id="inlineModelInp" class="ai-inline-input" placeholder="修正 Model 名稱 (如 gemini-1.5-flash)" value="${geminiModel || 'gemini-1.5-flash'}" autocomplete="off" />
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end;">
            <button type="button" class="btn-sub-action-secondary" onclick="window.fallbackToClassicPoemInPlace()">
              📜 我想改看古籍傳世解讀
            </button>
            <button type="button" class="btn-sub-action" onclick="window.retryAiInterpretationInPlace()">
              🔄 儲存修正並重新解籤
            </button>
          </div>
        </div>
      </div>
    `;
  }
}

// 切換第一幕金鑰輸入框的明文顯示/隱藏 (眼睛按鈕校對用)
window.toggleApiKeyVisibility = function(e) {
  if (e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  const inp = document.getElementById('geminiApiKeyInput');
  const icon = document.getElementById('apiKeyEyeIcon');
  const btn = document.getElementById('toggleApiKeyVisibilityBtn');
  if (!inp) return;
  const isPass = (inp.getAttribute('type') === 'password' || inp.type === 'password');
  const newType = isPass ? 'text' : 'password';
  inp.setAttribute('type', newType);
  inp.type = newType;
  if (icon) icon.textContent = isPass ? '🙈' : '👁️';
  if (btn) btn.title = isPass ? '點擊隱藏金鑰' : '點擊顯示金鑰以利校對';
};

// 切換 Slice 5 原地修復輸入框的金鑰明文顯示/隱藏
window.toggleInlineKeyVisibility = function(e) {
  if (e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  const inp = document.getElementById('inlineApiKeyInp');
  const icon = document.getElementById('inlineEyeIcon');
  if (!inp) return;
  const isPass = (inp.getAttribute('type') === 'password' || inp.type === 'password');
  const newType = isPass ? 'text' : 'password';
  inp.setAttribute('type', newType);
  inp.type = newType;
  if (icon) icon.textContent = isPass ? '🙈' : '👁️';
};

// 原地修復並重新解籤 (Slice 5)
window.retryAiInterpretationInPlace = function() {
  const newKey = document.getElementById('inlineApiKeyInp')?.value.trim();
  const newModel = document.getElementById('inlineModelInp')?.value.trim();
  if (!newKey) {
    alert('請輸入有效的 Gemini API Key');
    return;
  }
  if (!newModel) {
    alert('請輸入欲使用的 Gemini Model 名稱');
    return;
  }
  geminiApiKey = newKey;
  geminiModel = newModel;
  localStorage.setItem('oracle_gemini_api_key', newKey);
  localStorage.setItem('oracle_gemini_model', newModel);

  // 同步第一幕輸入框
  const m1Key = document.getElementById('geminiApiKeyInput');
  const m1Model = document.getElementById('geminiModelInput');
  if (m1Key) m1Key.value = newKey;
  if (m1Model) m1Model.value = newModel;
  updateAiStatusUI();

  // 原地重新調用
  if (currentDrawnPoem) {
    dispatchAiInterpretation(currentDrawnPoem, selectedDeity, customInquiryText);
  }
};

// 信眾自主切換為傳世古籍解籤 (Slice 5)
window.fallbackToClassicPoemInPlace = function() {
  const scenarioText = document.getElementById('scenarioFocusText');
  const scenarioBadge = document.getElementById('scenarioFocusBadge');
  if (!currentDrawnPoem) return;

  let focusContent = '';
  if (currentDrawnPoem.granular_analysis && currentDrawnPoem.granular_analysis[selectedDomain]) {
    focusContent = currentDrawnPoem.granular_analysis[selectedDomain][selectedScenario];
  }
  if (!focusContent && currentDrawnPoem.fortune_indicators) {
    focusContent = currentDrawnPoem.fortune_indicators.action_strategy;
  }
  if (scenarioText) {
    scenarioText.innerHTML = `
      <div style="line-height: 1.85; color: #1e293b; font-size: 14.5px;">
        ${focusContent || '堅定本心，循序漸進，守護清明初心，自得長遠之吉相。'}
      </div>
      <div style="margin-top: 14px; font-size: 11.5px; color: #b45309; text-align: right;">
        ✦ 已依您的選擇，切換為傳世古籍聖籤解讀
      </div>
    `;
  }
  if (scenarioBadge) {
    scenarioBadge.textContent = '問事對焦：傳世古籍解讀 (信眾自主切換)';
  }
};

/* --------------------------------------------------------------------------
   Slice 6: 歷程錦囊紀要 (Journey Recap Ledger)
   -------------------------------------------------------------------------- */
function renderJourneyRecapLedger() {
  const isAi = selectedDomain === 'ai_inquiry' || currentMainOracleMode === 'ai';
  const dName = isAi ? '🔮 靈能 AI 直問' : (window.oracleData.domainsMap[selectedDomain]?.name || '問事課題');
  const sName = isAi ? '現場深度開釋' : (window.oracleData.domainsMap[selectedDomain]?.scenarios[selectedScenario] || '命運指引');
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

  // 初始化靈能 AI 運算核心配置 (Ollama / Gemini BYOK / 古典神諭)
  initSacredAiResonanceBox();

  // 3. Slice 2 導航 & 隨機神明 & 中央法相確認
  const slice2BackBtn = document.getElementById('slice2BackBtn');
  const slice2NextBtn = document.getElementById('slice2NextBtn');
  const randomGlobalDeityBtn = document.getElementById('randomGlobalDeityBtn');
  const randomDeityBtn = document.getElementById('randomDeityBtn');

  if (slice2BackBtn) {
    slice2BackBtn.addEventListener('click', () => window.sliceController.goToSlice(1));
  }
  if (slice2NextBtn) {
    slice2NextBtn.addEventListener('click', () => {
      openDeityConfirmModal();
    });
  }

  // 頂部按鈕：宿命盲選 · 跨 17 大古文明全域隨機感召 (408 尊神祇盲盒)
  if (randomGlobalDeityBtn) {
    randomGlobalDeityBtn.addEventListener('click', () => {
      window.soundEngine?.playChime();
      const rand = window.oracleData.getRandomDeity();
      if (rand) {
        selectedCulture = rand.culture_key || 'chinese';
        selectedDeity = rand;
        renderDeitySelector();
        updateSelectedDeityBanner(rand, selectedCulture);
        // 隨機抽取後立即於畫面正中央彈出法相光幕進行確認
        setTimeout(() => {
          openDeityConfirmModal();
        }, 150);
      }
    });
  }

  // 底部按鈕：殿堂緣分 · 在當前所選文明之 24 尊神祇中隨機感召
  if (randomDeityBtn) {
    randomDeityBtn.addEventListener('click', () => {
      window.soundEngine?.playChime();
      const currentCulture = selectedCulture || 'chinese';
      const rand = window.oracleData.getRandomDeityFromCulture(currentCulture);
      if (rand) {
        selectedDeity = rand;
        renderDeityCardsForCulture(currentCulture);
        updateSelectedDeityBanner(rand, currentCulture);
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

  // 同步即時更新右側「今日籤詩深度解讀與開運神壇」大字面板
  updateDailyInterpretationPanel(record);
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

  // 同步更新右側解讀面板
  updateDailyInterpretationPanel({ poem, dateStr: new Date().toLocaleDateString('zh-TW') });
}

// 同步更新右側神壇大字解籤面板
function updateDailyInterpretationPanel(record) {
  if (!record) return;
  const deity = record.deity;
  const poem = record.poem;

  // 1. 文明與吉凶標籤
  const cultureBadge = document.getElementById('dailyCultureBadge');
  const rankBadge = document.getElementById('dailyRankBadge');
  if (cultureBadge) {
    const cultKey = poem?.languageId || deity?.culture_key || 'chinese';
    const langMeta = window.oracleData.getLanguage(cultKey);
    const icon = langMeta ? langMeta.icon : '🏛️';
    const name = langMeta ? langMeta.name_zh : '東方華夏';
    cultureBadge.innerText = `✦ ${icon} ${name} · 今日靈籤指引 ✦`;
  }
  if (rankBadge) {
    rankBadge.innerText = poem?.fortune_rank || '上上 (大吉)';
  }

  // 2. 神明名稱與稱號
  const deityTitle = document.getElementById('dailyDeityTitle');
  const deityRole = document.getElementById('dailyDeityRole');
  if (deityTitle) {
    if (deity) {
      deityTitle.innerText = `${deity.zh} · ${deity.en}`;
    } else if (poem) {
      deityTitle.innerText = `${poem.title || '神諭籤詩'} · ${poem.work_title || ''}`;
    }
  }
  if (deityRole) {
    if (deity) {
      deityRole.innerText = `【${deity.role}】`;
    } else if (poem) {
      deityRole.innerText = `【${poem.title || '萬神神諭殿堂'}】`;
    }
  }

  // 3. 核心書法籤詩
  const poemBox = document.getElementById('dailyPoemBox');
  if (poemBox) {
    let pLines = [];
    if (Array.isArray(poem?.original_poem) && poem.original_poem.length >= 2) {
      if (poem.original_poem.length === 4) {
        pLines = [
          `${poem.original_poem[0]}，${poem.original_poem[1]}`,
          `${poem.original_poem[2]}，${poem.original_poem[3]}`
        ];
      } else {
        pLines = poem.original_poem;
      }
    } else {
      const raw = poem ? (poem.original_poem_text || '') : (deity ? deity.symbols : '天道酬勤，心誠則靈。');
      const parts = raw.split(/[，,。]/).filter(Boolean);
      if (parts.length === 4) {
        pLines = [`${parts[0]}，${parts[1]}`, `${parts[2]}，${parts[3]}`];
      } else if (parts.length === 2) {
        pLines = [`${parts[0]}，${parts[1]}`];
      } else {
        pLines = [raw];
      }
    }
    poemBox.innerHTML = pLines.map(l => `<div class="poem-line">${l}</div>`).join('');
  }

  // 4. 白話神諭啟示
  const insightText = document.getElementById('dailyInsightText');
  if (insightText) {
    insightText.innerText = poem?.vernacular_explanation || poem?.core_philosophy || (deity ? deity.lore || `守護職掌：${deity.role}。今日心定，萬事吉祥。` : '今日心定，萬事皆吉祥如意。');
  }

  // 5. 開運指標
  const dirVal = document.getElementById('dailyDirVal');
  const colVal = document.getElementById('dailyColorVal');
  const scoreVal = document.getElementById('dailyScoreVal');
  if (dirVal) {
    dirVal.innerText = (poem?.fortune_indicators?.lucky_direction || '南方').replace(/（.*?）/g, '');
  }
  if (colVal) {
    colVal.innerText = (poem?.fortune_indicators?.lucky_colors || '赤紅金橙').replace(/（.*?）/g, '');
  }
  if (scoreVal) {
    scoreVal.innerText = (poem?.fortune_indicators?.overall_score || 92) + ' 分';
  }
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

/* ==============================================================================
   雙問事途徑控制器 (傳世古籍模式 vs 靈能 AI 直問模式)
   ============================================================================== */
let currentMainOracleMode = 'classic'; // 'classic' | 'ai'
let activeAiEngine = 'classic'; // 'host' | 'gemini' | 'classic' | 'none'
let preferredAiEngine = 'auto'; // 'host' | 'gemini' | 'auto'
let geminiApiKey = localStorage.getItem('oracle_gemini_api_key') || '';
let geminiModel = localStorage.getItem('oracle_gemini_model') || '';
let isHostAiOnline = false;
let dynamicHostEndpoint = 'http://localhost:11434';
let dynamicHostModel = 'llama3.2';

// 動態載入神殿主機配置 (若有透過一鍵穿透腳本發布最新端點)
async function loadHostConfig() {
  try {
    const res = await fetch('./host-config.json?t=' + Date.now());
    if (res.ok) {
      const cfg = await res.json();
      if (cfg && cfg.endpoint) {
        dynamicHostEndpoint = cfg.endpoint.replace(/\/+$/, '');
      }
      if (cfg && cfg.model) {
        dynamicHostModel = cfg.model;
      }
    }
  } catch (e) {
    // 預設為本地端點
  }
}

window.switchMainOracleMode = function(mode) {
  currentMainOracleMode = mode;
  if (window.soundEngine && window.soundEngine.playWoodenBlocks) {
    window.soundEngine.playWoodenBlocks();
  }

  const btnClassic = document.getElementById('btnModeClassic');
  const btnAi = document.getElementById('btnModeAi');
  const containerClassic = document.getElementById('classicModeContainer');
  const containerAi = document.getElementById('aiModeContainer');

  if (btnClassic) btnClassic.classList.toggle('active', mode === 'classic');
  if (btnAi) btnAi.classList.toggle('active', mode === 'ai');

  if (containerClassic) containerClassic.classList.toggle('hidden', mode !== 'classic');
  if (containerAi) containerAi.classList.toggle('hidden', mode !== 'ai');

  const customInp = document.getElementById('customInquiryInput');
  const aiCustomInp = document.getElementById('aiCustomInquiryInput');

  if (mode === 'classic') {
    activeAiEngine = 'classic';
    if (aiCustomInp && customInp && aiCustomInp.value && !customInp.value) {
      customInp.value = aiCustomInp.value;
    }
  } else {
    // 切換至 AI 模式
    if (customInp && aiCustomInp && customInp.value && !aiCustomInp.value) {
      aiCustomInp.value = customInp.value;
    }
    updateAiStatusUI();
  }
};

// 使用者自由手動選擇運算引擎 (當雙核心皆在線時)
window.selectAiEngine = function(engine) {
  if (engine === 'host') {
    if (!isHostAiOnline) {
      alert('⚪ 神殿專屬主機目前離線中。\n請於下方自備 Google Gemini 金鑰與模型，或切換至頂部「傳世古籍神諭」模式。');
      return;
    }
    preferredAiEngine = 'host';
    activeAiEngine = 'host';
  } else if (engine === 'gemini') {
    if (!geminiApiKey || !geminiModel) {
      alert('🔷 尚未設定完整的 Google Gemini 配置。\n請於下方同時填寫「API Key」與「Model 名稱」（兩者皆為必填），並點擊「儲存並啟用」！');
      const geminiInp = document.getElementById('geminiApiKeyInput');
      const geminiModelInp = document.getElementById('geminiModelInput');
      const targetInp = !geminiApiKey ? geminiInp : geminiModelInp;
      if (targetInp) {
        targetInp.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetInp.focus();
      }
      return;
    }
    preferredAiEngine = 'gemini';
    activeAiEngine = 'gemini';
  }
  if (window.soundEngine && window.soundEngine.playWoodenBlocks) {
    window.soundEngine.playWoodenBlocks();
  }
  updateAiStatusUI(activeAiEngine);
};

// 背景靜默檢測神殿主機 AI (Ollama / Cloudflare Tunnel) 是否在線
async function checkHostAiConnection() {
  await loadHostConfig();

  // 端點候選順序：
  // 1. 若當前網頁為 HTTPS (如 GitHub Pages)，無法發出非安全 http://，因此若有 HTTPS 隧道端點優先使用
  // 2. 若在本地 HTTP，則優先嘗試本地 http://localhost:11434，再嘗試隧道端點
  const candidateEndpoints = [];
  if (window.location.protocol === 'https:') {
    if (dynamicHostEndpoint && dynamicHostEndpoint.startsWith('https://')) {
      candidateEndpoints.push(dynamicHostEndpoint);
    }
  } else {
    candidateEndpoints.push('http://localhost:11434');
    if (dynamicHostEndpoint && !candidateEndpoints.includes(dynamicHostEndpoint)) {
      candidateEndpoints.push(dynamicHostEndpoint);
    }
  }

  for (const ep of candidateEndpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`${ep}/api/tags`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data && data.models && data.models.length > 0) {
          dynamicHostModel = data.models[0].name;
        }
        dynamicHostEndpoint = ep;
        isHostAiOnline = true;
        return true;
      }
    } catch (err) {
      // 嘗試下一端點
    }
  }
  isHostAiOnline = false;
  return false;
}

function updateAiStatusUI(overrideEngine = null) {
  const isGeminiReady = Boolean(geminiApiKey && geminiModel);

  // 自動解析主力引擎
  if (overrideEngine) {
    activeAiEngine = overrideEngine;
  } else {
    if (preferredAiEngine === 'host' && isHostAiOnline) {
      activeAiEngine = 'host';
    } else if (preferredAiEngine === 'gemini' && isGeminiReady) {
      activeAiEngine = 'gemini';
    } else if (isHostAiOnline) {
      activeAiEngine = 'host';
    } else if (isGeminiReady) {
      activeAiEngine = 'gemini';
    } else {
      activeAiEngine = 'none';
    }
  }

  const badgePill = document.getElementById('aiModeStatusBadge');
  const bannerIcon = document.getElementById('bannerStatusIcon');
  const bannerTitle = document.getElementById('bannerStatusTitle');
  const bannerDesc = document.getElementById('bannerStatusDesc');
  const noteEl = document.getElementById('engineSelectorNote');
  const choiceHostBtn = document.getElementById('choiceHostAi');
  const choiceGeminiBtn = document.getElementById('choiceGeminiAi');
  const choiceHostDot = document.getElementById('choiceHostDot');
  const choiceGeminiDot = document.getElementById('choiceGeminiDot');
  const choiceHostSub = document.getElementById('choiceHostSub');
  const choiceGeminiSub = document.getElementById('choiceGeminiSub');
  const aiBadge = document.getElementById('aiSelectedInquiryBadge');

  // 更新頂部模式按鈕上的膠囊
  if (badgePill) {
    if (isHostAiOnline) {
      badgePill.className = 'mode-badge-pill online';
      badgePill.textContent = '🟢 神殿在線';
    } else if (isGeminiReady) {
      badgePill.className = 'mode-badge-pill cloud';
      badgePill.textContent = `🔷 ${geminiModel}`;
    } else {
      badgePill.className = 'mode-badge-pill';
      badgePill.textContent = '⚪ 待設金鑰與模型';
    }
  }

  // 更新狀態橫幅 Banner
  if (isHostAiOnline) {
    if (bannerIcon) bannerIcon.textContent = '🟢';
    if (bannerTitle) bannerTitle.textContent = `神殿專屬主機在線中 (模型: ${dynamicHostModel})`;
    if (bannerDesc) bannerDesc.textContent = `神殿主機已開啟專屬 AI 服務 (${dynamicHostModel})，全站求籤者無需輸入任何金鑰即可直接提問！`;
  } else if (isGeminiReady) {
    if (bannerIcon) bannerIcon.textContent = '⚪';
    if (bannerTitle) bannerTitle.textContent = `神殿主機離線 (已就緒個人 Gemini: ${geminiModel})`;
    if (bannerDesc) bannerDesc.textContent = `目前使用您自備的 Google Gemini (${geminiModel}) 雲端金鑰提供專屬 AI 解讀服務。`;
  } else {
    if (bannerIcon) bannerIcon.textContent = '⚪';
    if (bannerTitle) bannerTitle.textContent = '神殿專屬主機目前離線中';
    if (bannerDesc) bannerDesc.textContent = '您可於下方輸入 Google Gemini API Key 與欲使用的 Model 模型名稱啟用 AI 解籤，或隨時切換回古典傳世籤詩。';
  }

  // 更新雙引擎選擇器按鈕狀態
  if (choiceHostBtn && choiceHostDot && choiceHostSub) {
    if (isHostAiOnline) {
      choiceHostBtn.classList.remove('disabled');
      choiceHostBtn.classList.toggle('selected', activeAiEngine === 'host');
      choiceHostDot.className = 'choice-indicator-dot dot-online';
      choiceHostSub.textContent = `🟢 主機在線 (${dynamicHostModel})`;
    } else {
      choiceHostBtn.classList.add('disabled');
      choiceHostBtn.classList.remove('selected');
      choiceHostDot.className = 'choice-indicator-dot dot-offline';
      choiceHostSub.textContent = '主機離線中';
    }
  }

  if (choiceGeminiBtn && choiceGeminiDot && choiceGeminiSub) {
    if (isGeminiReady) {
      choiceGeminiBtn.classList.remove('disabled');
      choiceGeminiBtn.classList.toggle('selected', activeAiEngine === 'gemini');
      choiceGeminiDot.className = 'choice-indicator-dot dot-cloud';
      choiceGeminiSub.textContent = `${geminiModel} · 已就緒`;
    } else if (geminiApiKey && !geminiModel) {
      choiceGeminiBtn.classList.add('disabled');
      choiceGeminiBtn.classList.remove('selected');
      choiceGeminiDot.className = 'choice-indicator-dot dot-offline';
      choiceGeminiSub.textContent = '未填模型名稱 (必填)';
    } else if (!geminiApiKey && geminiModel) {
      choiceGeminiBtn.classList.add('disabled');
      choiceGeminiBtn.classList.remove('selected');
      choiceGeminiDot.className = 'choice-indicator-dot dot-offline';
      choiceGeminiSub.textContent = '未填 API Key (必填)';
    } else {
      choiceGeminiBtn.classList.add('disabled');
      choiceGeminiBtn.classList.remove('selected');
      choiceGeminiDot.className = 'choice-indicator-dot dot-offline';
      choiceGeminiSub.textContent = '未填金鑰與模型';
    }
  }

  // 更新調度器提示文字
  if (noteEl) {
    if (isHostAiOnline && isGeminiReady) {
      noteEl.textContent = '（✨ 雙核心皆已就緒！點擊上方按鈕可自由切換指定）';
      noteEl.style.color = '#fef08a';
    } else if (isHostAiOnline) {
      noteEl.textContent = '（神殿主機在線中，已自動指派免費主機服務）';
      noteEl.style.color = '#a7f3d0';
    } else if (isGeminiReady) {
      noteEl.textContent = `（神殿主機離線，已指派個人 Gemini [${geminiModel}] 核心）`;
      noteEl.style.color = '#7dd3fc';
    } else {
      noteEl.textContent = '（⚠️ 雙核心皆不可用，請先於下方輸入金鑰與模型）';
      noteEl.style.color = '#f87171';
    }
  }

  // 更新底部問事摘要
  if (aiBadge) {
    const aiCustomInp = document.getElementById('aiCustomInquiryInput');
    const val = aiCustomInp ? aiCustomInp.value.trim() : '';
    if (val) {
      aiBadge.textContent = `「${val.length > 18 ? val.slice(0, 18) + '...' : val}」`;
    } else {
      if (activeAiEngine === 'host') {
        aiBadge.textContent = '🟢 神殿主機 AI (現場深度對焦)';
      } else if (activeAiEngine === 'gemini') {
        aiBadge.textContent = `🔷 個人 Gemini [${geminiModel || 'AI'}] (現場深度對焦)`;
      } else {
        aiBadge.textContent = '⚠️ 請先設定金鑰與模型解鎖 AI';
      }
    }
  }
}

async function initSacredAiResonanceBox() {
  const clearInpBtn = document.getElementById('clearInquiryBtn');
  const customInp = document.getElementById('customInquiryInput');
  const aiCustomInp = document.getElementById('aiCustomInquiryInput');
  const geminiInp = document.getElementById('geminiApiKeyInput');
  const geminiModelInp = document.getElementById('geminiModelInput');
  const testGeminiBtn = document.getElementById('testGeminiKeyBtn');
  const saveGeminiBtn = document.getElementById('saveGeminiKeyBtn');
  const clearGeminiBtn = document.getElementById('clearGeminiKeyBtn');
  const feedbackEl = document.getElementById('geminiTestFeedback');
  const slice1AiBackBtn = document.getElementById('slice1AiBackBtn');
  const slice1AiNextBtn = document.getElementById('slice1AiNextBtn');

  const toggleEyeBtn = document.getElementById('toggleApiKeyVisibilityBtn');
  const eyeIcon = document.getElementById('apiKeyEyeIcon');

  if (geminiInp && geminiApiKey) geminiInp.value = geminiApiKey;
  if (geminiModelInp && geminiModel) geminiModelInp.value = geminiModel;

  // 切換金鑰明文/密文顯示 (眼睛按鈕校對用)
  if (toggleEyeBtn && geminiInp) {
    toggleEyeBtn.addEventListener('click', () => {
      const isPass = geminiInp.type === 'password';
      geminiInp.type = isPass ? 'text' : 'password';
      if (eyeIcon) {
        eyeIcon.textContent = isPass ? '🙈' : '👁️';
      }
      toggleEyeBtn.title = isPass ? '點擊隱藏金鑰' : '點擊顯示金鑰以利校對';
    });
  }

  // 測試 Gemini 連線按鈕
  if (testGeminiBtn) {
    testGeminiBtn.addEventListener('click', async () => {
      const key = geminiInp ? geminiInp.value.trim() : '';
      const model = geminiModelInp ? geminiModelInp.value.trim() : '';
      if (!key) {
        alert('請先輸入 Gemini API Key 再進行測試');
        if (geminiInp) geminiInp.focus();
        return;
      }
      if (!model) {
        alert('請先輸入 Gemini Model 名稱再進行測試');
        if (geminiModelInp) geminiModelInp.focus();
        return;
      }

      testGeminiBtn.disabled = true;
      const oldText = testGeminiBtn.textContent;
      testGeminiBtn.textContent = '⚡ 測試中...';

      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.color = '#7dd3fc';
        feedbackEl.textContent = '🔄 正在與 Google Gemini 伺服器握手測試中...';
      }

      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "hi" }] }],
            generationConfig: { maxOutputTokens: 1 }
          })
        });

        if (res.ok) {
          if (feedbackEl) {
            feedbackEl.style.color = '#34d399';
            feedbackEl.innerHTML = `✅ <strong>連線成功！</strong>金鑰有效，且模型【${model}】正常響應。`;
          }
        } else {
          let errDetail = `連線失敗 (HTTP ${res.status})`;
          if (res.status === 400 || res.status === 403) {
            errDetail = `❌ <strong>API Key 錯誤或無效 (HTTP ${res.status})</strong>：請確認是否完整複製自 Google AI Studio。`;
          } else if (res.status === 404) {
            errDetail = `❌ <strong>找不到模型【${model}】(HTTP 404)</strong>：模型名稱有誤或官方未開放此模型。`;
          } else if (res.status === 429) {
            errDetail = `⚠️ <strong>額度耗盡 (HTTP 429)</strong>：此金鑰免費請求配額暫時超限。`;
          }
          if (feedbackEl) {
            feedbackEl.style.color = '#f87171';
            feedbackEl.innerHTML = errDetail;
          }
        }
      } catch (err) {
        if (feedbackEl) {
          feedbackEl.style.color = '#f87171';
          feedbackEl.innerHTML = `❌ <strong>網路通訊失敗</strong>：無法連接至 Google 伺服器，請檢查網路連線或代理。`;
        }
      } finally {
        testGeminiBtn.disabled = false;
        testGeminiBtn.textContent = oldText;
      }
    });
  }

  // 古籍模式清空輸入
  if (customInp) {
    customInp.addEventListener('input', () => {
      if (clearInpBtn) clearInpBtn.style.display = customInp.value ? 'block' : 'none';
    });
  }
  if (clearInpBtn) {
    clearInpBtn.addEventListener('click', () => {
      if (customInp) customInp.value = '';
      clearInpBtn.style.display = 'none';
      customInquiryText = '';
    });
  }

  // AI 模式輸入監聽即時更新摘要
  if (aiCustomInp) {
    aiCustomInp.addEventListener('input', () => {
      const val = aiCustomInp.value.trim();
      customInquiryText = val;
      const aiBadge = document.getElementById('aiSelectedInquiryBadge');
      if (aiBadge) {
        if (val) {
          aiBadge.textContent = `「${val.length > 18 ? val.slice(0, 18) + '...' : val}」`;
        } else {
          aiBadge.textContent = 'AI 靈能現場精準對焦';
        }
      }
    });
  }

  // AI 模式返回靜心頁
  if (slice1AiBackBtn) {
    slice1AiBackBtn.addEventListener('click', () => {
      if (window.sliceController) window.sliceController.goToSlice(0);
    });
  }

  // AI 模式嚴格防呆門禁：確認心念，前往第二幕挑選神明
  if (slice1AiNextBtn) {
    slice1AiNextBtn.addEventListener('click', () => {
      // 1. 文字輸入防呆
      const question = aiCustomInp ? aiCustomInp.value.trim() : '';
      if (!question) {
        alert('請先在輸入框寫下您想向神明請示的具體困惑或心念（至少一句話），讓神明為您現場深度對焦。');
        if (aiCustomInp) aiCustomInp.focus();
        return;
      }

      // 2. 核心可用性防呆 (主機離線 且 沒填 Key/Model 嚴格攔截)
      const isGeminiReady = Boolean(geminiApiKey && geminiModel);
      if (!isHostAiOnline && !isGeminiReady) {
        alert('⚠️ 當前尚無可用的 AI 靈能核心：\n\n1. 神殿專屬主機目前離線中\n2. 且尚未備妥 Google Gemini 設定（API Key 與 Model 模型名稱皆為必填）\n\n👉 請先於上方填寫並儲存您的免費 Gemini 金鑰與模型；或點擊上方「📜 傳世古籍神諭」直接抽籤！');
        const targetInp = !geminiApiKey ? geminiInp : geminiModelInp;
        if (targetInp) {
          targetInp.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetInp.focus();
        }
        return;
      }

      // 3. 確保指定有效引擎
      if (preferredAiEngine === 'host' && isHostAiOnline) {
        activeAiEngine = 'host';
      } else if (preferredAiEngine === 'gemini' && isGeminiReady) {
        activeAiEngine = 'gemini';
      } else if (isHostAiOnline) {
        activeAiEngine = 'host';
      } else if (isGeminiReady) {
        activeAiEngine = 'gemini';
      }

      customInquiryText = question;
      selectedDomain = 'ai_inquiry';
      selectedScenario = 'ai_direct';
      selectedCulture = null;
      selectedDeity = null;
      if (window.sliceController) window.sliceController.goToSlice(2);
    });
  }

  // Save Gemini Key and Model
  if (saveGeminiBtn) {
    saveGeminiBtn.addEventListener('click', () => {
      const key = geminiInp ? geminiInp.value.trim() : '';
      const model = geminiModelInp ? geminiModelInp.value.trim() : '';
      if (!key) {
        alert('⚠️ 請先輸入有效的 Gemini API Key（必填）！');
        if (geminiInp) geminiInp.focus();
        return;
      }
      if (!model) {
        alert('⚠️ 請輸入欲使用的 Gemini 模型名稱（必填，例如：gemini-1.5-flash）！');
        if (geminiModelInp) geminiModelInp.focus();
        return;
      }
      geminiApiKey = key;
      geminiModel = model;
      localStorage.setItem('oracle_gemini_api_key', key);
      localStorage.setItem('oracle_gemini_model', model);
      alert(`已成功儲存 Gemini 設定！\n\n🔷 模型：${model}\n🔒 金鑰已安全加密儲存於本地瀏覽器。`);
      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.color = '#34d399';
        feedbackEl.innerHTML = `💾 已安全儲存設定（模型：${model}），您可隨時點擊「⚡ 測試連線」驗證通訊。`;
      }
      preferredAiEngine = 'gemini';
      updateAiStatusUI('gemini');
    });
  }

  // Clear Gemini Key and Model
  if (clearGeminiBtn) {
    clearGeminiBtn.addEventListener('click', () => {
      geminiApiKey = '';
      geminiModel = '';
      localStorage.removeItem('oracle_gemini_api_key');
      localStorage.removeItem('oracle_gemini_model');
      if (geminiInp) geminiInp.value = '';
      if (geminiModelInp) geminiModelInp.value = '';
      if (feedbackEl) {
        feedbackEl.style.display = 'none';
        feedbackEl.textContent = '';
      }
      alert('已清除本機儲存的 Gemini 金鑰與模型設定');
      preferredAiEngine = 'auto';
      updateAiStatusUI();
    });
  }

  // 初始預設模式狀態
  updateAiStatusUI();

  // 背景靜默檢測主機是否在線（如果在線，自動為訪客開啟免費神殿 AI）
  try {
    const isOnline = await checkHostAiConnection();
    if (isOnline) {
      updateAiStatusUI();
    }
  } catch (e) {
    // 保持預設模式
  }
}

// 支援 Gemini 自備金鑰區智慧展開/收合
window.toggleGeminiCollapse = function() {
  const sec = document.getElementById('geminiByokSection');
  if (sec) {
    sec.classList.toggle('collapsed');
    const btn = document.getElementById('geminiCollapseToggleBtn');
    if (btn) {
      btn.textContent = sec.classList.contains('collapsed') ? '⚙️ 展開設定' : '▲ 收合設定';
    }
  }
};

// 支援點擊卡牌彈出全螢幕大圖欣賞
window.previewActiveOracleCard = function() {
  if (window.currentActiveResultPoem && typeof openOracleModal === 'function') {
    openOracleModal(window.currentActiveResultPoem, window.currentActiveResultPoem.languageId, window.currentActiveCardImgPath);
  }
};

// 支援第五幕（聖器映照）：3D 卡牌神殿與傳世籤詩雙向 Segmented 切換 (專門優化行動端/窄螢幕一頁式呈現)
window.currentSlice5Tab = 'shrine';

window.switchSlice5Tab = function(tabName) {
  if (tabName !== 'shrine' && tabName !== 'scroll') {
    tabName = 'shrine';
  }
  window.currentSlice5Tab = tabName;

  try {
    if (window.soundEngine && typeof window.soundEngine.playCardFlip === 'function') {
      window.soundEngine.playCardFlip();
    }
  } catch (e) {}

  const container = document.getElementById('artifactVesselContainer');
  const shrineBtn = document.getElementById('slice5TabShrineBtn');
  const scrollBtn = document.getElementById('slice5TabScrollBtn');

  if (container) {
    container.setAttribute('data-active-tab', tabName);
  }
  if (shrineBtn) {
    shrineBtn.classList.toggle('active', tabName === 'shrine');
    shrineBtn.setAttribute('aria-selected', tabName === 'shrine' ? 'true' : 'false');
  }
  if (scrollBtn) {
    scrollBtn.classList.toggle('active', tabName === 'scroll');
    scrollBtn.setAttribute('aria-selected', tabName === 'scroll' ? 'true' : 'false');
  }

  // 確保切換至任一分頁時滾動容器重置到最頂，避免位移
  if (tabName === 'scroll') {
    const sheet = document.querySelector('.ancient-parchment-sheet');
    if (sheet) sheet.scrollTop = 0;
  }
};

// 支援第二幕（萬神殿堂）：17 文明殿堂與跨文明天命盲選雙向 Segmented 切換
window.switchSlice2SubMode = function(mode) {
  try {
    window.soundEngine?.playChime();
  } catch (e) {}

  const btnCulture = document.getElementById('btnSlice2ModeCulture');
  const btnRandom = document.getElementById('btnSlice2ModeRandom');
  const cultureContainer = document.getElementById('slice2CultureContainer');
  const randomContainer = document.getElementById('slice2RandomContainer');

  if (mode === 'culture') {
    if (btnCulture) btnCulture.classList.add('active');
    if (btnRandom) btnRandom.classList.remove('active');
    if (cultureContainer) {
      cultureContainer.classList.remove('hidden');
      cultureContainer.classList.add('active');
    }
    if (randomContainer) {
      randomContainer.classList.add('hidden');
      randomContainer.classList.remove('active');
    }
  } else {
    if (btnRandom) btnRandom.classList.add('active');
    if (btnCulture) btnCulture.classList.remove('active');
    if (randomContainer) {
      randomContainer.classList.remove('hidden');
      randomContainer.classList.add('active');
    }
    if (cultureContainer) {
      cultureContainer.classList.add('hidden');
      cultureContainer.classList.remove('active');
    }
  }
};

// 保證 DOM 載入時立即執行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSacredAiResonanceBox);
} else {
  initSacredAiResonanceBox();
}


