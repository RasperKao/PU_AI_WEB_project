/**
 * Pantheon Oracle - Data Access & Cache Layer
 * 負責世界 17 文明神諭、萬神卡牌、子情境標籤與 LocalStorage 進度管理
 */

class OracleDataManager {
  constructor() {
    this.manifest = null;
    this.cardImagesMap = null;
    this.godManifest = null;
    this.oraclesCache = new Map(); // lang -> array of 120 poems
    this.useWebp = true; // 設為 true 讀取秒開輕量化的 god_image_webp，設為 false 切換回原圖 god_image

    // 人生 7 大領域與 30 種細分微情境字典
    this.domainsMap = {
      career: {
        name: '事業發展',
        icon: '💼',
        desc: '求職、轉職、升遷、創業與職場貴人',
        scenarios: {
          work_current_growth: '當前瓶頸與升遷突破',
          work_interpersonal_trouble: '職場人際與小人是非',
          work_change_timing: '轉職跳槽與換跑道時機',
          work_seeking_interview: '求職面試與錄取展望',
          work_side_hustle: '斜槓副業與個人品牌',
          work_entrepreneur_partner: '創業籌備與合夥盟友'
        }
      },
      love: {
        name: '情感緣分',
        icon: '💖',
        desc: '單身正緣、暗戀告白、伴侶溝通與婚定',
        scenarios: {
          love_single_destiny: '單身正緣何時降臨',
          love_crush_confession: '暗戀心意與告白契機',
          love_couple_conflict: '伴侶摩擦與溝通化解',
          love_marriage_readiness: '步入婚姻與終身大事',
          love_reconciliation_choice: '舊愛復合與放手抉擇',
          love_marital_crisis: '婚姻風波與信任重修'
        }
      },
      wealth: {
        name: '財富投資',
        icon: '🪙',
        desc: '薪資正財、理財偏財、買房置產與防破財',
        scenarios: {
          wealth_salary_bonus: '正財薪資與加薪分紅',
          wealth_investment_speculation: '投資理財與行情趨勢',
          wealth_real_estate: '買房置產與不動產運',
          wealth_debt_loss_prevention: '債務化解與防破財避坑'
        }
      },
      study: {
        name: '學業考運',
        icon: '📜',
        desc: '升學應試、國考公職、專業證照與留學',
        scenarios: {
          study_school_entrance: '升學考試與志願錄取',
          study_civil_service: '國家公職與國考榜單',
          study_license_cert: '專業證照與資格考取',
          study_abroad_research: '出國留學與論文研究'
        }
      },
      health: {
        name: '身心安康',
        icon: '🌿',
        desc: '心理壓力、身心調養與長輩平安',
        scenarios: {
          health_mental_stress: '精神焦慮與壓力調適',
          health_medical_surgery: '求醫問診與體質調養',
          health_chronic_elderly: '長輩平安與養生之道'
        }
      },
      family: {
        name: '家庭家宅',
        icon: '🏡',
        desc: '喬遷風水、子嗣生育與家族和睦',
        scenarios: {
          family_relocation_fengshui: '喬遷入厝與居所氣場',
          family_children_pregnancy: '子嗣緣分與添丁平安',
          family_inlaw_conflict: '家族婆媳與長輩和睦'
        }
      },
      decision: {
        name: '重大抉擇',
        icon: '🧭',
        desc: '官司紛爭、遷徙遠行、失物尋回與核心方向',
        scenarios: {
          decision_lawsuit_litigation: '官司訴訟與合約糾紛',
          decision_travel_relocation: '遠行遷徙與出差旅程',
          decision_lost_item: '尋找失物與尋求下落',
          action_core_philosophy: '當前人生轉折核心方針'
        }
      }
    };
  }

  // 初始化載入核心 Manifest
  async init() {
    try {
      const [manifestRes, cardMapRes, godRes] = await Promise.all([
        fetch('fortunes/manifest.json'),
        fetch('card_images_map.json'),
        fetch('god_cards_manifest.json')
      ]);

      this.manifest = await manifestRes.json();
      this.cardImagesMap = await cardMapRes.json();
      this.godManifest = await godRes.json();
      return true;
    } catch (e) {
      console.error('Failed to load initial metadata:', e);
      return false;
    }
  }

  getLanguages() {
    return this.manifest ? this.manifest.languages : [];
  }

  getLanguage(langId) {
    if (!this.manifest) return null;
    return this.manifest.languages.find(l => l.id === langId) || null;
  }

  // 非同步載入指定語言的 120 首神諭資料
  async loadOracle(langId) {
    if (this.oraclesCache.has(langId)) {
      return this.oraclesCache.get(langId);
    }
    const lang = this.getLanguage(langId);
    if (!lang) throw new Error(`Unknown language: ${langId}`);

    const res = await fetch(`fortunes/${lang.file}`);
    const data = await res.json();
    this.oraclesCache.set(langId, data);
    return data;
  }

  // 取得卡牌圖片路徑 (1~120)
  getCardImagePath(langId, cardId) {
    if (!cardId) return '';
    // 提取出純數字 (例如 'ti_013' 或 'eg_005' 轉為 13 或 5)
    const numMatch = String(cardId).match(/\d+/);
    const num = numMatch ? parseInt(numMatch[0], 10) : cardId;
    const pad = String(num).padStart(3, '0');

    if (this.cardImagesMap && this.cardImagesMap[langId]) {
      if (this.cardImagesMap[langId][cardId]) return this.cardImagesMap[langId][cardId];
      if (this.cardImagesMap[langId][num]) return this.cardImagesMap[langId][num];
      if (this.cardImagesMap[langId][String(num)]) return this.cardImagesMap[langId][String(num)];
    }
    // Fallback: 預設格式化路徑
    return `card_image/images/${langId}/card_${pad}.jpg`;
  }

  // 取得該文明對應的 Q版神祇列表
  getDeities(langId) {
    if (!this.godManifest || !this.godManifest.cultures) return [];
    // 處理語言 ID 映射 (greek -> grecolatin, norse_german -> german)
    let cultureKey = langId;
    if (langId === 'grecolatin') cultureKey = 'greek';
    if (langId === 'german') cultureKey = 'norse_german';

    const culture = this.godManifest.cultures[cultureKey];
    if (!culture) return [];
    const baseFolder = this.useWebp
      ? culture.folder.replace(/^god_image/, 'god_image_webp')
      : culture.folder;
    return (culture.deities || []).map(d => {
      const filename = this.useWebp ? d.filename.replace(/\.png$/i, '.webp') : d.filename;
      return {
        ...d,
        culture_name: culture.culture_name,
        ancient_script: culture.ancient_script,
        border_motifs: culture.border_motifs,
        folder: baseFolder,
        imagePath: `${baseFolder}/${filename}`
      };
    });
  }

  // 取得隨機神明 (跨所有文明)
  getRandomDeity() {
    if (!this.godManifest || !this.godManifest.cultures) return null;
    const cultureEntries = Object.entries(this.godManifest.cultures);
    const [cKey, randCulture] = cultureEntries[Math.floor(Math.random() * cultureEntries.length)];
    const deities = randCulture.deities;
    const randDeity = deities[Math.floor(Math.random() * deities.length)];

    let langId = cKey;
    if (cKey === 'greek') langId = 'grecolatin';
    if (cKey === 'norse_german') langId = 'german';

    const baseFolder = this.useWebp
      ? randCulture.folder.replace(/^god_image/, 'god_image_webp')
      : randCulture.folder;
    const filename = this.useWebp ? randDeity.filename.replace(/\.png$/i, '.webp') : randDeity.filename;

    return {
      ...randDeity,
      culture_key: langId,
      culture_name: randCulture.culture_name,
      ancient_script: randCulture.ancient_script,
      border_motifs: randCulture.border_motifs,
      folder: baseFolder,
      imagePath: `${baseFolder}/${filename}`
    };
  }

  // 取得特定文明內的隨機神明 (針對當前文明 24 尊)
  getRandomDeityFromCulture(cultureKey) {
    if (!this.godManifest || !this.godManifest.cultures) return null;
    let targetKey = cultureKey;
    if (targetKey === 'grecolatin') targetKey = 'greek';
    if (targetKey === 'german') targetKey = 'norse_german';
    const cObj = this.godManifest.cultures[targetKey] || this.godManifest.cultures[cultureKey];
    if (!cObj || !cObj.deities || cObj.deities.length === 0) {
      return this.getRandomDeity();
    }
    const deities = cObj.deities;
    const randDeity = deities[Math.floor(Math.random() * deities.length)];

    const baseFolder = this.useWebp
      ? cObj.folder.replace(/^god_image/, 'god_image_webp')
      : cObj.folder;
    const filename = this.useWebp ? randDeity.filename.replace(/\.png$/i, '.webp') : randDeity.filename;

    return {
      ...randDeity,
      culture_key: cultureKey,
      culture_name: cObj.culture_name,
      ancient_script: cObj.ancient_script,
      border_motifs: cObj.border_motifs,
      folder: baseFolder,
      imagePath: `${baseFolder}/${filename}`
    };
  }

  // LocalStorage 進度管理
  getDailyRecord() {
    const today = new Date().toISOString().slice(0, 10);
    const key = `pantheon_daily_${today}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  }

  saveDailyRecord(record) {
    const today = new Date().toISOString().slice(0, 10);
    const key = `pantheon_daily_${today}`;
    localStorage.setItem(key, JSON.stringify(record));
  }

  getUnlockedCards() {
    const stored = localStorage.getItem('pantheon_unlocked_cards');
    return stored ? JSON.parse(stored) : {}; // { [langId]: [id1, id2...] }
  }

  unlockCard(langId, cardId) {
    const unlocked = this.getUnlockedCards();
    if (!unlocked[langId]) unlocked[langId] = [];
    if (!unlocked[langId].includes(cardId)) {
      unlocked[langId].push(cardId);
      localStorage.setItem('pantheon_unlocked_cards', JSON.stringify(unlocked));
    }
  }

  getHistory() {
    const stored = localStorage.getItem('pantheon_oracle_history');
    return stored ? JSON.parse(stored) : [];
  }

  addHistory(item) {
    const list = this.getHistory();
    list.unshift({
      ...item,
      timestamp: Date.now()
    });
    // 保留最近 50 筆
    if (list.length > 50) list.pop();
    localStorage.setItem('pantheon_oracle_history', JSON.stringify(list));
  }
}

window.oracleData = new OracleDataManager();
