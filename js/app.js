(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. SAFE HTML ESCAPING & STORAGE (PRESERVES v3 KEYS — NO DATA LOSS)
  // ---------------------------------------------------------------------------
  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const memoryStore = {};
  let storageAvailable = true;

  function safeGet(key) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      storageAvailable = false;
    }
    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
  }

  function safeSet(key, val) {
    memoryStore[key] = val;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, val);
      }
    } catch (e) {
      storageAvailable = false;
    }
  }

  // ---------------------------------------------------------------------------
  // 2. STATIC UI METADATA & 14-WEAPON PLUG-AND-PLAY REGISTRY
  // ---------------------------------------------------------------------------
  const SUBTABS = [
    { key: 'QUESTS', label: '🎯 ภารกิจหลัก & มอนครบทุกตัว (81)' },
    { key: 'FARMING', label: '⏳ ฟาร์มรอยต่อ (Farming Prep)' },
    { key: 'CHARMS', label: '📿 คัมภีร์สร้อย (14 เส้น)' },
    { key: 'EXTRAS', label: '🐉 บิลด์สามัญ, Fatalis, แก้ทาง & คลังสะสม' },
    { key: 'GATHERING', label: '💎 เซ็ตขุดแร่เหมือง' }
  ];

  const SUBTAB_CATEGORIES = {
    QUESTS: [
      { key: 'ALL', label: 'ทั้งหมด (81)' },
      { key: 'LR', label: 'Low Rank' },
      { key: 'HR', label: 'High Rank' },
      { key: 'MR', label: 'Master Rank' },
      { key: 'ENDGAME', label: 'Endgame & Special' },
      { key: 'OPTIONAL', label: '🧭 มอนเสริม & Optional / GL / AT (24)' }
    ],
    FARMING: [
      { key: 'ALL', label: 'ทุกรอยต่อ (14)' },
      { key: 'LR', label: 'Low Rank' },
      { key: 'HR', label: 'High Rank' },
      { key: 'MR', label: 'Master Rank' },
      { key: 'ENDGAME', label: 'Endgame (GL)' }
    ],
    CHARMS: [
      { key: 'ALL', label: 'ทั้งหมด (14 เส้น)' },
      { key: 'CHARM_CORE', label: '⚔️ สายดาเมจ & เอาตัวรอด (9)' },
      { key: 'CHARM_ELEM', label: '✨ สายธาตุทั้ง 5 ธาตุ (5)' }
    ],
    EXTRAS: [
      { key: 'ALL', label: 'ทั้งหมด' },
      { key: 'DAILY', label: '🏠 บิลด์สามัญประจำบ้าน' },
      { key: 'FATALIS', label: '🐉 Fatalis Builds' },
      { key: 'COUNTER', label: '🛡️ แก้ทางเฉพาะมอน (หลังฟาตา) (8)' },
      { key: 'COLLECTION', label: '👑 Safi & Kjárr' }
    ],
    GATHERING: [
      { key: 'ALL', label: 'เซ็ตขุดแร่เหมือง (1)' }
    ]
  };

  // All 14 MHW: Iceborne weapons (zero hardcoded availability — 100% plug-and-play!)
  const WEAPON_LIST = [
    { id: 'GS',     file: 'gs',     icon: '🪓', name: 'Great Sword',    short: 'GS',     label: 'Great Sword (GS)',    th: 'ดาบใหญ่' },
    { id: 'LS',     file: 'ls',     icon: '🌙', name: 'Long Sword',     short: 'LS',     label: 'Long Sword (LS)',     th: 'ดาบยาว' },
    { id: 'SnS',    file: 'sns',    icon: '🔰', name: 'Sword & Shield', short: 'SnS',    label: 'Sword & Shield (SnS)', th: 'ดาบโล่' },
    { id: 'DB',     file: 'db',     icon: '🗡️', name: 'Dual Blades',    short: 'DB',     label: 'Dual Blades (DB)',    th: 'ดาบคู่' },
    { id: 'Hammer', file: 'hammer', icon: '🔨', name: 'Hammer',         short: 'Hammer', label: 'Hammer',              th: 'ค้อน' },
    { id: 'HH',     file: 'hh',     icon: '🎺', name: 'Hunting Horn',   short: 'HH',     label: 'Hunting Horn (HH)',   th: 'ขลุ่ยค้อน' },
    { id: 'Lance',  file: 'lance',  icon: '🔱', name: 'Lance',          short: 'Lance',  label: 'Lance',               th: 'หอกโล่' },
    { id: 'GL',     file: 'gl',     icon: '💥', name: 'Gunlance',       short: 'GL',     label: 'Gunlance (GL)',       th: 'หอกปืน' },
    { id: 'SA',     file: 'sa',     icon: '⚔️', name: 'Switch Axe',     short: 'SA',     label: 'Switch Axe (SA)',     th: 'ขวานแปลงร่าง' },
    { id: 'CB',     file: 'cb',     icon: '🛡️', name: 'Charge Blade',   short: 'CB',     label: 'Charge Blade (CB)',   th: 'ดาบโล่ชาร์จ' },
    { id: 'IG',     file: 'ig',     icon: '🦟', name: 'Insect Glaive',  short: 'IG',     label: 'Insect Glaive (IG)',  th: 'พลองแมลง' },
    { id: 'LBG',    file: 'lbg',    icon: '🎯', name: 'Light Bowgun',   short: 'LBG',    label: 'Light Bowgun (LBG)',  th: 'ปืนเบา' },
    { id: 'HBG',    file: 'hbg',    icon: '🔫', name: 'Heavy Bowgun',   short: 'HBG',    label: 'Heavy Bowgun (HBG)',  th: 'ปืนหนัก' },
    { id: 'Bow',    file: 'bow',    icon: '🏹', name: 'Bow',            short: 'Bow',    label: 'Bow',                 th: 'ธนู' }
  ];

  const WEAPON_META = {};
  WEAPON_LIST.forEach(w => { WEAPON_META[w.id] = w; });

  const failedWeaponIcons = {};
  if (typeof window !== 'undefined') {
    window.__mhwIconFail = function (fileKey) {
      if (fileKey) failedWeaponIcons[fileKey] = true;
    };
  }

  function renderWeaponIcon(weaponOrId, imgCls, emojiCls) {
    const meta = typeof weaponOrId === 'string'
      ? (WEAPON_META[weaponOrId] || WEAPON_LIST[0])
      : (weaponOrId || WEAPON_LIST[0]);
    const eCls = emojiCls || 'text-base leading-none';
    if (failedWeaponIcons[meta.file]) {
      return '<span class="inline-flex items-center justify-center shrink-0 ' + eCls + '" aria-hidden="true">' + meta.icon + '</span>';
    }
    const iCls = imgCls || 'w-5 h-5 object-contain shrink-0';
    return '<span class="inline-flex items-center justify-center shrink-0">' +
      '<img src="icons/' + escHtml(meta.file) + '.png" alt="' + escHtml(meta.short) + '" class="' + iCls + '" data-weapon-icon="' + escHtml(meta.file) + '" ' +
      'onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.classList.remove(\'hidden\');if(window.__mhwIconFail)window.__mhwIconFail(this.getAttribute(\'data-weapon-icon\'));" />' +
      '<span class="hidden ' + eCls + '" aria-hidden="true">' + meta.icon + '</span>' +
    '</span>';
  }

  // ---------------------------------------------------------------------------
  // 3. RUNTIME DATA STORES & LAZY-LOAD CACHE
  // ---------------------------------------------------------------------------
  let sharedData = {
    quests: {},
    charms: [],
    gathering: [],
    dracoliteTips: []
  };
  let sharedLoaded = false;
  let sharedError = null;

  const weaponCache = {};   // { [weaponId]: { meta, items, farmingPrep, farmingLoadouts } }
  const weaponStatus = {};  // { [weaponId]: 'unknown' | 'loading' | 'ready' | 'missing' | 'error' }
  WEAPON_LIST.forEach(w => { weaponStatus[w.id] = 'unknown'; });

  let modalProbed = false;
  let loadSeq = 0;

  // ---------------------------------------------------------------------------
  // 4. APPLICATION STATE & LOCAL STORAGE
  // ---------------------------------------------------------------------------
  const state = {
    weapon: 'SA',
    subtab: 'QUESTS',
    category: 'ALL',
    search: '',
    activeId: 'sa-q1',
    checkedWeapons: {}
  };

  function loadStorage() {
    try {
      const savedChecks = safeGet('mhw_codex_checks_v3');
      if (savedChecks) {
        const parsed = JSON.parse(savedChecks);
        if (parsed && typeof parsed === 'object') state.checkedWeapons = parsed;
      }
      const savedState = safeGet('mhw_codex_state_v3');
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed && WEAPON_META[parsed.weapon]) state.weapon = parsed.weapon;
        if (parsed && parsed.activeId) state.activeId = parsed.activeId;
      }
    } catch (e) {
      // Ignore malformed storage
    }
  }

  function saveStorage() {
    try {
      safeSet('mhw_codex_checks_v3', JSON.stringify(state.checkedWeapons));
      safeSet('mhw_codex_state_v3', JSON.stringify({
        weapon: state.weapon,
        activeId: state.activeId
      }));
    } catch (e) {
      // Already cached in memoryStore
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    const msgEl = document.getElementById('toastMsg');
    if (!el || !msgEl) return;
    msgEl.textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-3');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('opacity-0', 'translate-y-3');
    }, 2000);
  }

  function refreshApp() {
    saveStorage();
    const icon = document.getElementById('refreshAppIcon');
    if (icon) icon.classList.add('animate-spin');
    showToast('🔄 กำลังดึงเวอร์ชันล่าสุด...');
    setTimeout(() => {
      try {
        if (window.location && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
          const url = new URL(window.location.href);
          url.searchParams.set('_r', String(Date.now()));
          window.location.replace(url.toString());
          return;
        }
      } catch (e) {}
      window.location.reload();
    }, 150);
  }

  // ---------------------------------------------------------------------------
  // 5. LAZY-LOAD FETCH ENGINE (PLUG-AND-PLAY JSON)
  // ---------------------------------------------------------------------------
  async function loadSharedData() {
    if (sharedLoaded) return true;
    try {
      const res = await fetch('data/shared.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' while loading data/shared.json');
      const data = await res.json();
      sharedData = {
        quests: data.quests || {},
        charms: data.charms || [],
        gathering: data.gathering || [],
        dracoliteTips: data.dracoliteTips || []
      };
      sharedLoaded = true;
      sharedError = null;
      return true;
    } catch (err) {
      sharedError = err && err.message ? err.message : String(err);
      return false;
    }
  }

  function hydrateWeaponPayload(raw) {
    const questsMap = sharedData.quests || {};
    const rawItems = Array.isArray(raw.items) ? raw.items : [];
    const items = rawItems.map(it => {
      if (it && it.qKey && questsMap[it.qKey]) {
        return Object.assign({}, questsMap[it.qKey], it);
      }
      return it;
    });
    return {
      meta: raw.meta || null,
      items: items,
      farmingPrep: raw.farmingPrep || {},
      farmingLoadouts: raw.farmingLoadouts || {}
    };
  }

  async function loadWeaponData(weaponId) {
    const meta = WEAPON_META[weaponId];
    if (!meta) return 'missing';
    if (weaponCache[weaponId]) {
      weaponStatus[weaponId] = 'ready';
      return 'ready';
    }

    const seq = ++loadSeq;
    weaponStatus[weaponId] = 'loading';
    renderAll();

    try {
      const res = await fetch('data/' + meta.file + '.json', { cache: 'no-cache' });
      if (seq !== loadSeq) return weaponStatus[weaponId];
      if (res.status === 404) {
        weaponStatus[weaponId] = 'missing';
        return 'missing';
      }
      if (!res.ok) {
        weaponStatus[weaponId] = 'error';
        return 'error';
      }
      const raw = await res.json();
      if (seq !== loadSeq) return weaponStatus[weaponId];
      weaponCache[weaponId] = hydrateWeaponPayload(raw);
      weaponStatus[weaponId] = 'ready';
      return 'ready';
    } catch (err) {
      if (seq !== loadSeq) return weaponStatus[weaponId];
      weaponStatus[weaponId] = (window.location && window.location.protocol === 'file:') ? 'error' : 'missing';
      return weaponStatus[weaponId];
    }
  }

  async function probeAllWeaponsInBackground() {
    if (modalProbed) return;
    modalProbed = true;
    const tasks = WEAPON_LIST.map(async w => {
      if (weaponStatus[w.id] === 'ready' || weaponStatus[w.id] === 'missing') return;
      try {
        const res = await fetch('data/' + w.file + '.json', { method: 'HEAD', cache: 'no-cache' });
        if (weaponStatus[w.id] === 'unknown') {
          weaponStatus[w.id] = res.ok ? 'ready' : (res.status === 404 ? 'missing' : 'unknown');
        }
      } catch (e) {
        // Ignore probe network errors; real click will still perform GET
      }
    });
    await Promise.all(tasks);
    renderWeaponModal();
  }

  // ---------------------------------------------------------------------------
  // 6. FILTERING & NAVIGATION
  // ---------------------------------------------------------------------------
  function isGlobalSubtab() {
    return state.subtab === 'CHARMS' || state.subtab === 'GATHERING';
  }

  function getCurrentWeaponBundle() {
    return weaponCache[state.weapon] || null;
  }

  function getDataset() {
    const bundle = getCurrentWeaponBundle();
    return bundle ? bundle.items : [];
  }

  function getFarmingPrep(id) {
    const bundle = getCurrentWeaponBundle();
    return (bundle && bundle.farmingPrep) ? bundle.farmingPrep[id] : null;
  }

  function getFarmingLoadout(id) {
    const bundle = getCurrentWeaponBundle();
    return (bundle && bundle.farmingLoadouts) ? bundle.farmingLoadouts[id] : null;
  }

  function getSubtabDataset() {
    if (state.subtab === 'CHARMS') return sharedData.charms || [];
    if (state.subtab === 'GATHERING') return sharedData.gathering || [];
    const data = getDataset();
    if (state.subtab === 'QUESTS') {
      return data.filter(item => item.type === 'quest' && (item.category === 'LR' || item.category === 'HR' || item.category === 'MR' || item.category === 'ENDGAME' || item.category === 'OPTIONAL'));
    }
    if (state.subtab === 'FARMING') {
      return data.filter(item => item.type === 'checkpoint');
    }
    const extraOrder = { DAILY: 1, FATALIS: 2, COUNTER: 3, COLLECTION: 4 };
    return data
      .filter(item => Object.prototype.hasOwnProperty.call(extraOrder, item.category))
      .sort((a, b) => extraOrder[a.category] - extraOrder[b.category]);
  }

  function getFilteredList() {
    const data = getSubtabDataset();
    const qStr = state.search.trim().toLowerCase();
    return data.filter(item => {
      if (state.category !== 'ALL' && item.category !== state.category) return false;
      if (!qStr) return true;
      const prep = getFarmingPrep(item.id);
      const hay = [
        item.title,
        item.monster || '',
        item.subtitle || '',
        item.req || '',
        item.weapon ? item.weapon.item : '',
        item.insight || '',
        item.note || '',
        prep ? (prep.build + ' ' + prep.tricks + ' ' + prep.charm) : '',
        item.levels ? item.levels.map(r => r.join(' ')).join(' ') : ''
      ].join(' ').toLowerCase();
      return hay.includes(qStr);
    });
  }

  function ensureValidActiveId() {
    const filtered = getFilteredList();
    if (filtered.length > 0 && !filtered.some(i => i.id === state.activeId)) {
      state.activeId = filtered[0].id;
    }
  }

  function switchSubtab(st) {
    if (state.subtab === st) return;
    state.subtab = st;
    state.category = 'ALL';
    const filtered = getFilteredList();
    if (filtered.length > 0) state.activeId = filtered[0].id;
    saveStorage();
    renderAll();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function toggleMobileToc(open) {
    const sidebar = document.getElementById('tocSidebar');
    const backdrop = document.getElementById('tocBackdrop');
    if (!sidebar || !backdrop) return;
    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
    }
  }

  function openWeaponModal() {
    const modal = document.getElementById('weaponModal');
    if (!modal) return;
    renderWeaponModal();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    probeAllWeaponsInBackground();
  }

  function closeWeaponModal() {
    const modal = document.getElementById('weaponModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  async function switchWeapon(w) {
    if (!WEAPON_META[w]) return;
    closeWeaponModal();
    if (state.weapon === w && (weaponStatus[w] === 'ready' || weaponStatus[w] === 'missing')) return;

    state.weapon = w;
    if (!isGlobalSubtab()) {
      state.category = 'ALL';
    }
    state.search = '';
    const searchEl = document.getElementById('tocSearch');
    if (searchEl) searchEl.value = '';
    const clearEl = document.getElementById('clearSearchBtn');
    if (clearEl) clearEl.classList.add('hidden');

    await loadWeaponData(w);
    ensureValidActiveId();
    saveStorage();
    renderAll();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function selectCategory(catKey) {
    state.category = catKey;
    ensureValidActiveId();
    saveStorage();
    renderAll();
  }

  function selectItem(id) {
    state.activeId = id;
    saveStorage();
    renderTOC();
    renderDetail();
    toggleMobileToc(false);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function navigate(delta) {
    const list = getFilteredList();
    if (list.length === 0) return;
    const idx = list.findIndex(i => i.id === state.activeId);
    const nextIdx = idx === -1 ? 0 : idx + delta;
    if (nextIdx >= 0 && nextIdx < list.length) {
      selectItem(list[nextIdx].id);
    }
  }

  function findWeaponNameById(weaponId) {
    const keys = Object.keys(weaponCache);
    for (let i = 0; i < keys.length; i++) {
      const bundle = weaponCache[keys[i]];
      if (!bundle || !bundle.items) continue;
      const col = bundle.items.find(x => x.type === 'collection');
      if (!col) continue;
      const combined = (col.safiList || []).concat(col.kjarrList || []);
      const found = combined.find(w => w.id === weaponId);
      if (found) return found.name;
    }
    return weaponId;
  }

  function toggleWeaponCheck(weaponId) {
    if (!weaponId) return;
    state.checkedWeapons[weaponId] = !state.checkedWeapons[weaponId];
    saveStorage();
    renderDetail();
    const weaponName = findWeaponNameById(weaponId);
    showToast(state.checkedWeapons[weaponId] ? '✓ เก็บแล้ว: ' + weaponName : 'ยกเลิกติ๊ก: ' + weaponName);
  }

  // ---------------------------------------------------------------------------
  // 7. RENDERING (ZERO INLINE HANDLERS)
  // ---------------------------------------------------------------------------
  function getBadgeColor(category, type) {
    if (type === 'checkpoint') return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    switch (category) {
      case 'LR': return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
      case 'HR': return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
      case 'MR': return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35';
      case 'ENDGAME': return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
      case 'OPTIONAL': return 'bg-violet-500/15 text-violet-300 border-violet-500/40';
      case 'DAILY': return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40';
      case 'FATALIS': return 'bg-gold-500/20 text-gold-300 border-gold-500/50';
      case 'COUNTER': return 'bg-orange-500/15 text-orange-300 border-orange-500/45';
      case 'COLLECTION': return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'GATHERING': return 'bg-teal-500/15 text-teal-300 border-teal-500/40';
      default: return 'bg-slate-700/50 text-slate-300 border-slate-600';
    }
  }

  function renderHeaderWeaponButton() {
    const meta = WEAPON_META[state.weapon] || WEAPON_LIST[0];
    const iconEl = document.getElementById('currentWeaponIcon');
    const labelEl = document.getElementById('currentWeaponLabel');
    if (iconEl) iconEl.innerHTML = renderWeaponIcon(meta, 'w-7 h-7 object-contain', 'text-xl leading-none');
    if (labelEl) labelEl.textContent = meta.label;
  }

  function renderWeaponModal() {
    const grid = document.getElementById('weaponModalGrid');
    const summaryEl = document.getElementById('weaponModalSummary');
    if (!grid) return;

    let readyCount = 0;
    let missingCount = 0;

    grid.innerHTML = WEAPON_LIST.map(w => {
      const isSelected = state.weapon === w.id;
      const st = weaponStatus[w.id];
      if (st === 'ready') readyCount++;
      if (st === 'missing') missingCount++;

      let statusBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-obsidian-950 border border-obsidian-700 text-[#A79EC0]">ตรวจสอบ...</span>';
      if (st === 'ready') {
        statusBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/45 text-emerald-300 font-medium">✓ พร้อมใช้</span>';
      } else if (st === 'missing') {
        statusBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300/85">🚧 เร็วๆ นี้</span>';
      } else if (st === 'loading') {
        statusBadge = '<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-sky-300">กำลังโหลด...</span>';
      }

      const cardCls = isSelected
        ? 'bg-gradient-to-br from-gold-500/20 via-obsidian-800 to-obsidian-850 border-gold-400 shadow-md shadow-gold-500/15'
        : (st === 'missing'
          ? 'bg-obsidian-800/45 border-obsidian-700/75 hover:border-amber-500/45 hover:bg-obsidian-800/80 opacity-80 hover:opacity-100'
          : 'bg-obsidian-800/90 border-obsidian-700 hover:border-gold-500/60 hover:bg-obsidian-800');

      return '<button type="button" data-action="switch-weapon" data-tab="' + escHtml(w.id) + '" class="text-left rounded-2xl p-3 border transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between gap-2 ' + cardCls + '">' +
        '<div class="flex items-start justify-between gap-1.5">' +
          renderWeaponIcon(w, 'w-8 h-8 sm:w-9 sm:h-9 object-contain', 'w-8 h-8 sm:w-9 sm:h-9 text-2xl leading-none') +
          statusBadge +
        '</div>' +
        '<div class="min-w-0">' +
          '<div class="font-display font-bold text-xs sm:text-sm truncate ' + (isSelected ? 'text-gold-300' : 'text-white') + '">' + escHtml(w.name) + '</div>' +
          '<div class="flex items-center justify-between gap-1 mt-0.5">' +
            '<span class="text-[11px] text-[#A79EC0] truncate">' + escHtml(w.th) + '</span>' +
            '<span class="text-[10px] font-mono text-gold-300/80 shrink-0">' + escHtml(w.short) + '</span>' +
          '</div>' +
        '</div>' +
      '</button>';
    }).join('');

    if (summaryEl) {
      if (readyCount + missingCount === WEAPON_LIST.length) {
        summaryEl.innerHTML = 'พร้อมใช้งาน <strong class="text-emerald-300">' + readyCount + '</strong> / ' + WEAPON_LIST.length + ' อาวุธ • กำลังจัดทำ <strong class="text-amber-300">' + missingCount + '</strong> อาวุธ';
      } else {
        summaryEl.textContent = 'กำลังสแกนไฟล์ในโฟลเดอร์ data/ (' + readyCount + ' พร้อมใช้)...';
      }
    }
  }

  function renderSubTabBar() {
    const bar = document.getElementById('subTabBar');
    if (!bar) return;
    bar.innerHTML = SUBTABS.map(st => {
      const isActive = state.subtab === st.key;
      const cls = isActive
        ? 'bg-gradient-to-r from-gold-600/30 to-amber-500/20 text-gold-300 border-gold-500/80 font-semibold shadow-sm'
        : 'bg-obsidian-900 text-[#A79EC0] border-obsidian-700 hover:text-white hover:border-gold-500/40';
      return '<button type="button" data-action="switch-subtab" data-subtab="' + escHtml(st.key) + '" class="shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-[13px] font-display border transition-all active:scale-95 cursor-pointer ' + cls + '">' + escHtml(st.label) + '</button>';
    }).join('');
  }

  function renderCategoryBar() {
    const bar = document.getElementById('categoryBar');
    if (!bar) return;
    const cats = SUBTAB_CATEGORIES[state.subtab] || [];
    bar.innerHTML = cats.map(cat => {
      const isActive = state.category === cat.key;
      const cls = isActive
        ? 'bg-gold-500/20 text-gold-300 border-gold-500/75 shadow-sm shadow-gold-500/10'
        : 'bg-obsidian-800/80 text-[#A79EC0] border-obsidian-700 hover:text-[#F2EFFA] hover:border-gold-500/40';
      return '<button type="button" data-action="select-cat" data-cat="' + escHtml(cat.key) + '" class="shrink-0 px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium border transition-all active:scale-95 cursor-pointer ' + cls + '">' + escHtml(cat.label) + '</button>';
    }).join('');
  }

  function renderTOC() {
    const tocEl = document.getElementById('tocList');
    const badgeEl = document.getElementById('tocCountBadge');
    const st = weaponStatus[state.weapon];

    if (!isGlobalSubtab() && (st === 'loading' || st === 'missing' || st === 'error')) {
      if (badgeEl) badgeEl.textContent = st === 'loading' ? 'กำลังโหลด...' : '0 รายการ';
      if (!tocEl) return;
      if (st === 'loading') {
        tocEl.innerHTML = '<div class="text-center py-10 px-4 text-[#A79EC0] text-xs space-y-2.5"><div class="inline-block w-6 h-6 border-2 border-gold-400 border-t-transparent rounded-full animate-spin"></div><p>กำลังโหลดข้อมูลอาวุธ...</p></div>';
      } else {
        const meta = WEAPON_META[state.weapon];
        tocEl.innerHTML =
          '<div class="text-center py-10 px-4 text-[#A79EC0] text-xs space-y-2.5">' +
            '<div class="text-2xl">🚧</div>' +
            '<p class="text-amber-200 font-semibold">' + escHtml(meta ? meta.label : state.weapon) + ' กำลังจัดทำ</p>' +
            '<p class="leading-relaxed">ยังไม่มีไฟล์ <code class="text-cyan-300 font-mono">data/' + escHtml(meta ? meta.file : '') + '.json</code></p>' +
            '<button type="button" data-action="open-weapon-modal" class="px-3.5 py-2 rounded-xl bg-obsidian-800 border border-gold-500/45 text-gold-300 hover:bg-obsidian-700 cursor-pointer font-medium">เลือกอาวุธอื่น</button>' +
          '</div>';
      }
      return;
    }

    const list = getFilteredList();
    if (badgeEl) badgeEl.textContent = list.length + ' รายการ';
    if (!tocEl) return;

    if (list.length === 0) {
      tocEl.innerHTML =
        '<div class="text-center py-10 px-4 text-[#A79EC0] text-xs space-y-2.5">' +
          '<div class="text-2xl">🔍</div>' +
          '<p>ไม่พบเควสต์หรือบิลด์ที่ตรงกับคำค้นหา</p>' +
          '<button type="button" data-action="clear-search" class="px-3.5 py-2 rounded-xl bg-obsidian-800 border border-obsidian-700 text-gold-300 hover:bg-obsidian-700 cursor-pointer">ล้างคำค้นหา</button>' +
        '</div>';
      return;
    }

    const groupLabels = {
      LR: '🟢 Low Rank (LR)',
      HR: '🔵 High Rank (HR)',
      MR: '🟣 Master Rank — Iceborne',
      ENDGAME: '🔴 Endgame & Guiding Lands',
      OPTIONAL: '🧭 มอนเสริม & Optional / GL / AT',
      DAILY: '🏠 บิลด์สามัญประจำบ้าน (Teo/Brachy/Goldian)',
      FATALIS: '🐉 Fatalis Final Endgame',
      COUNTER: '🛡️ แก้ทางเฉพาะมอน (หลังฟาตา)',
      COLLECTION: "👑 Safi'jiiva & Kjárr Collection",
      GATHERING: '💎 โบนัส: เซ็ตขุดแร่เหมือง',
      CHARM_CORE: '⚔️ สร้อยสายดาเมจ & เอาตัวรอด',
      CHARM_ELEM: '✨ สร้อยสายธาตุทั้ง 5 ธาตุ'
    };

    let html = '';
    let lastGroup = null;

    list.forEach(item => {
      if (state.category === 'ALL' && item.category !== lastGroup) {
        lastGroup = item.category;
        html += '<div class="pt-3 pb-1 px-2 text-[11px] font-display font-semibold uppercase tracking-wider text-gold-400/95 sticky top-0 bg-obsidian-950/95 lg:bg-obsidian-900/95 z-10">' + escHtml(groupLabels[item.category] || item.category) + '</div>';
      }

      const isActive = item.id === state.activeId;
      const badgeCls = getBadgeColor(item.category, item.type);
      const icon = item.type === 'charm' ? '📿' : (item.type === 'checkpoint' ? '⏳' : (item.type === 'collection' ? '👑' : (item.category === 'DAILY' ? '🏠' : (item.category === 'FATALIS' ? '🐉' : (item.category === 'COUNTER' ? '🛡️' : (item.category === 'OPTIONAL' ? '🧭' : (item.category === 'GATHERING' ? '💎' : '🎯')))))));
      const btnCls = isActive
        ? 'bg-gold-500/15 border-gold-500/65 text-white shadow-sm shadow-gold-500/10'
        : 'bg-transparent border-transparent hover:bg-obsidian-800/85 hover:border-obsidian-700 text-[#F2EFFA]';

      html +=
        '<button type="button" data-action="select-item" data-id="' + escHtml(item.id) + '" class="w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-start gap-2.5 group cursor-pointer ' + btnCls + '">' +
          '<span class="text-sm mt-0.5 shrink-0">' + icon + '</span>' +
          '<div class="min-w-0 flex-1">' +
            '<div class="text-xs font-medium truncate ' + (isActive ? 'text-gold-300 font-semibold' : 'text-[#F2EFFA] group-hover:text-white') + '">' + escHtml(item.title) + '</div>' +
            '<div class="flex items-center justify-between gap-1.5 mt-1">' +
              '<span class="text-[11px] text-[#A79EC0] truncate">' + escHtml(item.monster || item.subtitle || '') + '</span>' +
              '<span class="shrink-0 text-[10px] px-1.5 py-0.5 rounded border font-medium ' + badgeCls + '">' + escHtml(item.badge) + '</span>' +
            '</div>' +
          '</div>' +
        '</button>';
    });

    tocEl.innerHTML = html;

    const activeBtn = tocEl.querySelector('[data-id="' + state.activeId + '"]');
    if (activeBtn) {
      try {
        activeBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (e) {
        activeBtn.scrollIntoView(false);
      }
    }
  }

  function renderComingSoonCard(meta) {
    return '<div class="animate-entry bg-gradient-to-br from-amber-950/40 via-obsidian-800 to-obsidian-850 border border-amber-500/45 rounded-2xl p-6 sm:p-10 text-center space-y-5 shadow-xl">' +
      '<div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/45 p-2 shadow-inner">' +
        renderWeaponIcon(meta, 'w-11 h-11 object-contain', 'text-4xl leading-none') +
      '</div>' +
      '<div class="space-y-2 max-w-lg mx-auto">' +
        '<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-300 text-xs font-display font-semibold">🚧 กำลังจัดทำ (Coming Soon)</div>' +
        '<h2 class="font-display text-2xl sm:text-3xl font-bold text-white">' + escHtml(meta.label) + '</h2>' +
        '<p class="text-xs sm:text-sm text-[#D6D0E6] leading-relaxed">' +
          'คัมภีร์สำหรับ <strong class="text-gold-300">' + escHtml(meta.name) + ' (' + escHtml(meta.th) + ')</strong> ยังอยู่ระหว่างการจัดทำและยังไม่พบไฟล์ข้อมูล ' +
          '<code class="px-1.5 py-0.5 rounded bg-obsidian-950 border border-obsidian-700 text-cyan-300 font-mono">data/' + escHtml(meta.file) + '.json</code>' +
        '</p>' +
      '</div>' +
      '<div class="max-w-lg mx-auto bg-obsidian-950/75 border border-obsidian-700 rounded-2xl p-4 text-left text-xs sm:text-sm text-[#D6D0E6] space-y-1.5">' +
        '<div class="font-display font-semibold text-gold-300">🔌 ระบบ Plug-and-Play (เพิ่มอาวุธใหม่ไม่ต้องแก้โค้ด)</div>' +
        '<p class="leading-relaxed">เมื่ออัปโหลดไฟล์ <code class="text-cyan-300 font-mono">data/' + escHtml(meta.file) + '.json</code> ลงในโฟลเดอร์ <code class="text-emerald-300 font-mono">data/</code> บน GitHub Pages แล้ว เพียงกดปุ่มรีเฟรช <strong class="text-white">↻</strong> บนหัวเว็บ หน้านี้จะปลดล็อกใช้งานได้ทันที!</p>' +
      '</div>' +
      '<div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">' +
        '<button type="button" data-action="open-weapon-modal" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-400 text-obsidian-950 font-display font-bold text-xs sm:text-sm hover:brightness-110 active:scale-95 transition shadow-md shadow-gold-500/20 cursor-pointer">⚔️ เลือกอาวุธที่พร้อมใช้งาน</button>' +
        '<button type="button" data-action="switch-subtab" data-subtab="CHARMS" class="px-4 py-2.5 rounded-xl bg-obsidian-900 border border-obsidian-700 text-[#F2EFFA] hover:border-gold-500/55 hover:text-gold-300 font-display font-medium text-xs sm:text-sm transition cursor-pointer">📿 ดูคัมภีร์สร้อย (14 เส้น)</button>' +
        '<button type="button" data-action="switch-subtab" data-subtab="GATHERING" class="px-4 py-2.5 rounded-xl bg-obsidian-900 border border-obsidian-700 text-[#F2EFFA] hover:border-teal-500/55 hover:text-teal-300 font-display font-medium text-xs sm:text-sm transition cursor-pointer">💎 ดูเซ็ตขุดแร่เหมือง</button>' +
      '</div>' +
    '</div>';
  }

  function renderFileProtocolError(msg) {
    const isFile = window.location && window.location.protocol === 'file:';
    return '<div class="animate-entry bg-rose-950/45 border border-rose-500/50 rounded-2xl p-6 space-y-3 text-rose-100 text-xs sm:text-sm">' +
      '<div class="font-display font-bold text-base text-rose-300">⚠️ ไม่สามารถโหลดไฟล์ข้อมูล JSON ได้</div>' +
      '<p class="leading-relaxed text-[#F2EFFA]">' + (isFile
        ? 'เบราว์เซอร์บล็อกการอ่านไฟล์ <code class="text-cyan-300 font-mono">data/*.json</code> เมื่อเปิดแบบดับเบิลคลิกตรงๆ (<code class="font-mono text-amber-200">file://</code>) กรุณาอัปโหลดขึ้น GitHub Pages หรือรันเซิร์ฟเวอร์จำลองในเครื่องด้วยคำสั่ง <code class="px-1.5 py-0.5 rounded bg-obsidian-950 text-emerald-300 font-mono">python -m http.server 8000</code> แล้วเปิดที่ <code class="text-gold-300 font-mono">http://localhost:8000</code> ครับ'
        : ('รายละเอียด: ' + escHtml(msg || 'Network error'))) + '</p>' +
      '<button type="button" data-action="refresh-app" class="px-4 py-2 rounded-xl bg-obsidian-900 border border-rose-400/50 text-rose-200 hover:bg-obsidian-800 cursor-pointer font-semibold">↻ ลองโหลดใหม่</button>' +
    '</div>';
  }

  function renderDetail() {
    const container = document.getElementById('detailContainer');
    const counterEl = document.getElementById('progressCounter');
    const st = weaponStatus[state.weapon];

    if (sharedError) {
      ['prevBtnTop', 'prevBtnBottom', 'nextBtnTop', 'nextBtnBottom'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = true;
      });
      if (counterEl) counterEl.textContent = '0 / 0';
      if (container) container.innerHTML = renderFileProtocolError(sharedError);
      return;
    }

    if (!isGlobalSubtab() && (st === 'loading' || st === 'missing' || st === 'error')) {
      ['prevBtnTop', 'prevBtnBottom', 'nextBtnTop', 'nextBtnBottom'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = true;
      });
      if (counterEl) counterEl.textContent = st === 'loading' ? 'กำลังโหลด...' : 'Coming Soon';
      if (!container) return;
      if (st === 'loading') {
        const meta = WEAPON_META[state.weapon] || WEAPON_LIST[0];
        container.innerHTML = '<div class="bg-obsidian-800/90 border border-obsidian-700 rounded-2xl p-10 text-center space-y-3"><div class="inline-block w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin"></div><p class="text-sm text-[#A79EC0]">กำลังโหลดข้อมูล ' + escHtml(meta.label) + '...</p></div>';
      } else if (st === 'missing') {
        container.innerHTML = renderComingSoonCard(WEAPON_META[state.weapon] || WEAPON_LIST[0]);
      } else {
        container.innerHTML = renderFileProtocolError('ไม่สามารถโหลดไฟล์ data/' + escHtml((WEAPON_META[state.weapon] || {}).file || '') + '.json ได้');
      }
      return;
    }

    const list = getFilteredList();
    const idx = list.findIndex(i => i.id === state.activeId);

    const hasPrev = idx > 0;
    const hasNext = idx !== -1 && idx < list.length - 1;
    ['prevBtnTop', 'prevBtnBottom'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !hasPrev;
    });
    ['nextBtnTop', 'nextBtnBottom'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !hasNext;
    });

    if (counterEl) {
      counterEl.textContent = list.length > 0
        ? 'รายการที่ ' + (idx + 1) + ' / ' + list.length
        : '0 / 0';
    }

    if (!container) return;

    if (list.length === 0 || idx === -1) {
      container.innerHTML = '<div class="bg-obsidian-800 border border-obsidian-700 rounded-2xl p-10 text-center text-[#A79EC0]"><p class="text-sm sm:text-base">ไม่พบข้อมูลที่เลือก ลองล้างตัวกรองหรือเลือกเควสต์จากสารบัญครับ</p></div>';
      return;
    }

    const item = list[idx];
    if (item.type === 'charm') {
      container.innerHTML = renderCharmCard(item);
    } else if (item.type === 'checkpoint') {
      container.innerHTML = renderCheckpointCard(item);
    } else if (item.type === 'collection') {
      container.innerHTML = renderCollectionView(item);
    } else {
      container.innerHTML = renderQuestBuildCard(item);
    }
  }

  function renderQuestBuildCard(item) {
    const armorRows = item.customArmor || [];
    const totalSkills = item.totalSkills || [];
    const bonus = item.bonus !== undefined ? item.bonus : null;

    const allEquip = [
      { slot: 'อาวุธ', item: item.weapon.item, decos: item.weapon.decos || '-', skills: item.weapon.skills, isWeapon: true }
    ].concat(armorRows);

    const curWeaponMeta = WEAPON_META[state.weapon] || WEAPON_LIST[0];
    const slotIcons = { 'อาวุธ': renderWeaponIcon(curWeaponMeta, 'w-4 h-4 object-contain', 'text-sm leading-none'), 'แมลง': '🦟', 'แต่งปืน': '🔧', 'หัว': '🪖', 'ตัว': '🦺', 'แขน': '🧤', 'เอว': '🎗️', 'ขา': '🥾', 'สร้อย': '📿' };
    const badgeCls = getBadgeColor(item.category, item.type);

    const cbRuleBanner = (state.weapon === 'CB' && item.id === 'cb-q1')
      ? '<div class="bg-sky-950/40 border border-sky-500/35 rounded-2xl p-4 text-xs sm:text-sm text-sky-100 space-y-1.5">' +
          '<div class="font-display font-semibold text-sky-300 flex items-center gap-1.5">' + renderWeaponIcon('CB', 'w-5 h-5 object-contain', 'text-base leading-none') + '<span>กฎเหล็ก Charge Blade (Impact Phial vs Power Element Phial)</span></div>' +
          '<p class="text-[#D6D0E6] leading-relaxed">• <strong class="text-white">สาย Impact Phial:</strong> ขวดระเบิดทะลุเกราะและไม่ติดคริ แรงจาก Attack + <span class="text-gold-300">Artillery 3/5</span> + Felyne Bombardier และตีหัวทำ KO ได้! สกิลบังคับคือ <span class="text-gold-300">Capacity Boost</span>, <span class="text-gold-300">Focus 3</span>, <span class="text-gold-300">Guard 1/3</span></p>' +
          '<p class="text-[#D6D0E6] leading-relaxed">• <strong class="text-white">สาย Power Element Phial (PEP):</strong> แรงจากค่าธาตุ + Element Attack 6 + ชุด Safi (<span class="text-rose-300 font-semibold">ไม่สน Artillery!</span>) | โหมด <strong class="text-white">Savage Axe</strong> ใบเลื่อยติดคริได้ 100%</p>' +
        '</div>'
      : '';

    const rowsHtml = allEquip.map((row, i) => {
      const trBg = row.isWeapon ? 'bg-gold-500/10' : (i % 2 === 0 ? 'bg-obsidian-800/50' : 'bg-obsidian-900/40');
      return '<tr class="' + trBg + ' hover:bg-obsidian-700/45 transition-colors">' +
        '<td class="py-3 px-4 font-display font-medium text-[#D6D0E6] whitespace-nowrap"><span class="inline-flex items-center gap-1.5">' + (slotIcons[row.slot] || '•') + '<span>' + escHtml(row.slot) + '</span></span></td>' +
        '<td class="py-3 px-4 font-semibold ' + (row.isWeapon ? 'text-gold-300' : 'text-white') + '">' + escHtml(row.item) + '</td>' +
        '<td class="py-3 px-4 ' + (row.decos === '-' ? 'text-[#A79EC0]/50' : 'text-cyan-300 font-medium') + '">' + escHtml(row.decos) + '</td>' +
        '<td class="py-3 px-4 text-[#D6D0E6]">' + escHtml(row.skills) + '</td>' +
      '</tr>';
    }).join('');

    const skillsHtml = totalSkills.map(skill => {
      const isHigh = /Lv\.[567]|100%|Capacity|Guard Up|Blight/.test(skill);
      const chipCls = isHigh
        ? 'bg-gold-500/15 border-gold-500/50 text-gold-300'
        : 'bg-obsidian-900/95 border-obsidian-700 text-[#F2EFFA]';
      return '<span class="px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium border ' + chipCls + '">' + escHtml(skill) + '</span>';
    }).join('');

    const bonusHtml = bonus
      ? '<div class="mt-3 pt-3 border-t border-obsidian-700/80 flex items-start gap-2.5 text-xs sm:text-sm text-amber-200 bg-amber-500/10 border border-amber-500/35 rounded-xl p-3">' +
          '<span class="text-base shrink-0">✨</span>' +
          '<div><strong class="text-gold-300">Set Bonus / Augment / หมายเหตุ:</strong> ' + escHtml(bonus) + '</div>' +
        '</div>'
      : '';

    return '<div class="animate-entry space-y-5">' +
      cbRuleBanner +
      '<div class="bg-gradient-to-br from-obsidian-800 via-obsidian-800 to-obsidian-850 border border-gold-500/35 rounded-2xl p-4 sm:p-6 shadow-xl shadow-black/35 relative overflow-hidden">' +
        '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div class="space-y-1.5">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="text-xs px-2.5 py-0.5 rounded-full border font-semibold ' + badgeCls + '">' + escHtml(item.badge) + '</span>' +
              (item.category === 'GATHERING'
                ? '<span class="text-xs px-2.5 py-0.5 rounded-full bg-teal-950/80 border border-teal-500/45 text-teal-200">🌐 ใช้ได้ทุกอาวุธ (Global Set)</span>'
                : '<span class="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full bg-obsidian-950/90 border border-obsidian-700 text-[#D6D0E6]">' + renderWeaponIcon(curWeaponMeta, 'w-4 h-4 object-contain', 'text-xs leading-none') + '<span>' + escHtml(curWeaponMeta.label) + '</span></span>') +
            '</div>' +
            '<h2 class="font-display text-xl sm:text-2xl font-bold text-white leading-snug">' + escHtml(item.title) + '</h2>' +
            '<p class="text-sm text-gold-300 font-medium flex items-center gap-1.5"><span>🎯 เป้าหมาย:</span><span class="text-[#F2EFFA]">' + escHtml(item.monster) + '</span></p>' +
          '</div>' +
          '<div class="flex flex-col items-end gap-2 shrink-0">' +
            '<div class="text-right hidden sm:block">' +
              '<span class="text-[11px] uppercase tracking-wider text-[#A79EC0]">ระดับ / โครงสร้าง</span>' +
              '<div class="font-display text-sm font-semibold text-gold-300 mt-0.5">' + escHtml(item.req) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="bg-obsidian-800/95 border border-obsidian-700 rounded-2xl overflow-hidden shadow-lg shadow-black/30">' +
        '<div class="px-4 sm:px-5 py-3.5 bg-obsidian-950/75 border-b border-obsidian-700">' +
          '<h3 class="font-display font-semibold text-sm sm:text-base text-gold-300 flex items-center gap-2"><span>🛡️</span><span>รายการอุปกรณ์ &amp; การใส่เพชร (Equipment &amp; Decorations)</span></h3>' +
        '</div>' +
        '<div class="overflow-x-auto">' +
          '<table class="w-full text-left border-collapse min-w-[580px]">' +
            '<thead><tr class="bg-obsidian-950/45 text-[11px] sm:text-xs uppercase tracking-wider text-[#A79EC0] border-b border-obsidian-700">' +
              '<th class="py-3 px-4 w-[12%]">ชิ้นส่วน</th>' +
              '<th class="py-3 px-4 w-[28%]">ชื่อไอเทม (Item)</th>' +
              '<th class="py-3 px-4 w-[26%]">Decorations (การใส่เพชร)</th>' +
              '<th class="py-3 px-4 w-[34%]">สกิลที่ได้ (Skills)</th>' +
            '</tr></thead>' +
            '<tbody class="divide-y divide-obsidian-700/60 text-xs sm:text-sm">' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="bg-obsidian-800/95 border border-obsidian-700 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-lg shadow-black/25">' +
        '<h3 class="font-display font-semibold text-sm sm:text-base text-gold-300 flex items-center gap-2"><span>📊</span><span>สรุปสกิลรวมทั้งหมดของเซ็ตนี้</span></h3>' +
        '<div class="flex flex-wrap gap-2">' + skillsHtml + '</div>' +
        bonusHtml +
      '</div>' +

      '<div class="bg-gradient-to-r from-teal-950/60 via-obsidian-800 to-obsidian-800 border border-teal-500/40 border-l-4 border-l-teal-400 rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/25">' +
        '<h3 class="font-display font-semibold text-sm sm:text-base text-teal-300 flex items-center gap-2 mb-1.5"><span>💡</span><span>' + (item.category === 'GATHERING' ? 'ทริคการฟาร์ม &amp; วิธีใช้งาน' : ('วิเคราะห์เชิงลึก &amp; แนวทางการสู้ (' + state.weapon + ')')) + '</span></h3>' +
        '<p class="text-xs sm:text-sm text-[#F2EFFA] leading-relaxed">' + escHtml(item.insight) + '</p>' +
      '</div>' +
    '</div>';
  }

  function renderCheckpointCard(item) {
    const rowsHtml = item.rows.map((r, i) =>
      '<tr class="' + (i % 2 === 0 ? 'bg-obsidian-800/55' : 'bg-obsidian-900/45') + '">' +
        '<td class="py-3.5 px-4 font-semibold text-amber-200">' + escHtml(r[0]) + '</td>' +
        '<td class="py-3.5 px-4 font-semibold text-white">' + escHtml(r[1]) + '</td>' +
        '<td class="py-3.5 px-4 text-[#D6D0E6] leading-relaxed">' + escHtml(r[2]) + '</td>' +
      '</tr>'
    ).join('');

    const loadout = getFarmingLoadout(item.id);
    let loadoutHtml = '';
    if (loadout) {
      const armorRows = loadout.customArmor || [];
      const totalSkills = loadout.totalSkills || [];
      const allEquip = [
        { slot: 'อาวุธ', item: loadout.weapon.item, decos: loadout.weapon.decos || '-', skills: loadout.weapon.skills, isWeapon: true }
      ].concat(armorRows);
      const curWeaponMeta = WEAPON_META[state.weapon] || WEAPON_LIST[0];
      const slotIcons = { 'อาวุธ': renderWeaponIcon(curWeaponMeta, 'w-4 h-4 object-contain', 'text-sm leading-none'), 'แมลง': '🦟', 'แต่งปืน': '🔧', 'หัว': '🪖', 'ตัว': '🦺', 'แขน': '🧤', 'เอว': '🎗️', 'ขา': '🥾', 'สร้อย': '📿' };

      const eqRowsHtml = allEquip.map((row, i) => {
        const trBg = row.isWeapon ? 'bg-sky-500/10' : (i % 2 === 0 ? 'bg-obsidian-800/50' : 'bg-obsidian-900/40');
        return '<tr class="' + trBg + ' hover:bg-obsidian-700/45 transition-colors">' +
          '<td class="py-3 px-4 font-display font-medium text-[#D6D0E6] whitespace-nowrap"><span class="inline-flex items-center gap-1.5">' + (slotIcons[row.slot] || '•') + '<span>' + escHtml(row.slot) + '</span></span></td>' +
          '<td class="py-3 px-4 font-semibold ' + (row.isWeapon ? 'text-sky-300' : 'text-white') + '">' + escHtml(row.item) + '</td>' +
          '<td class="py-3 px-4 ' + (row.decos === '-' ? 'text-[#A79EC0]/50' : 'text-cyan-300 font-medium') + '">' + escHtml(row.decos) + '</td>' +
          '<td class="py-3 px-4 text-[#D6D0E6]">' + escHtml(row.skills) + '</td>' +
        '</tr>';
      }).join('');

      const skillsHtml = totalSkills.map(skill => {
        const isHigh = /Lv\.[567]|Geologist|Capacity|Guard Up/.test(skill);
        const chipCls = isHigh
          ? 'bg-sky-500/15 border-sky-400/50 text-sky-300'
          : 'bg-obsidian-900/95 border-obsidian-700 text-[#F2EFFA]';
        return '<span class="px-2.5 py-1 rounded-xl text-xs font-medium border ' + chipCls + '">' + escHtml(skill) + '</span>';
      }).join('');

      loadoutHtml =
        '<div class="bg-obsidian-800/95 border border-sky-500/40 rounded-2xl overflow-hidden shadow-lg shadow-black/30">' +
          '<div class="px-4 sm:px-5 py-3.5 bg-sky-950/50 border-b border-sky-500/30 flex flex-wrap items-center justify-between gap-2">' +
            '<h3 class="font-display font-semibold text-sm sm:text-base text-sky-300 flex items-center gap-2"><span>🛠️</span><span>ชุดที่ต้องใส่ไปฟาร์มรอยต่อนี้ (Recommended Farming Loadout)</span></h3>' +
            '<span class="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-obsidian-950 border border-sky-500/35 text-sky-200">' + renderWeaponIcon(curWeaponMeta, 'w-3.5 h-3.5 object-contain', 'text-xs leading-none') + '<span>' + escHtml(curWeaponMeta.label) + '</span></span>' +
          '</div>' +
          '<div class="overflow-x-auto">' +
            '<table class="w-full text-left border-collapse min-w-[580px]">' +
              '<thead><tr class="bg-obsidian-950/45 text-[11px] sm:text-xs uppercase tracking-wider text-[#A79EC0] border-b border-obsidian-700">' +
                '<th class="py-3 px-4 w-[12%]">ชิ้นส่วน</th>' +
                '<th class="py-3 px-4 w-[28%]">ชื่อไอเทมที่ต้องใส่</th>' +
                '<th class="py-3 px-4 w-[26%]">Decorations (การใส่เพชร)</th>' +
                '<th class="py-3 px-4 w-[34%]">สกิลที่ได้ (Skills)</th>' +
              '</tr></thead>' +
              '<tbody class="divide-y divide-obsidian-700/60 text-xs sm:text-sm">' + eqRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="px-4 sm:px-5 py-3.5 bg-obsidian-950/40 border-t border-obsidian-700/70 space-y-2">' +
            '<div class="text-xs font-display font-semibold text-sky-300">📊 สกิลรวมของชุดฟาร์มนี้:</div>' +
            '<div class="flex flex-wrap gap-1.5">' + skillsHtml + '</div>' +
          '</div>' +
        '</div>';
    }

    const prep = getFarmingPrep(item.id);
    const prepHtml = prep
      ? '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' +
          '<div class="bg-obsidian-800/95 border border-teal-500/40 border-l-4 border-l-teal-400 rounded-2xl p-4 space-y-1.5">' +
            '<div class="font-display font-semibold text-xs sm:text-sm text-teal-300">🎯 ทริคฟาร์มไว / เพชรแก้ทาง</div>' +
            '<p class="text-xs sm:text-sm text-[#F2EFFA] leading-relaxed">' + escHtml(prep.tricks) + '</p>' +
          '</div>' +
          '<div class="bg-obsidian-800/95 border border-gold-500/45 border-l-4 border-l-gold-400 rounded-2xl p-4 space-y-1.5">' +
            '<div class="font-display font-semibold text-xs sm:text-sm text-gold-300">📿 สร้อย (Charm) ที่ควรคราฟต์/อัปช่วงนี้</div>' +
            '<p class="text-xs sm:text-sm text-amber-100 leading-relaxed">' + escHtml(prep.charm) + '</p>' +
          '</div>' +
        '</div>'
      : '';

    return '<div class="animate-entry space-y-5">' +
      '<div class="bg-gradient-to-br from-amber-950/65 via-obsidian-800 to-obsidian-850 border border-amber-500/50 rounded-2xl p-5 sm:p-6 shadow-xl">' +
        '<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold mb-2.5"><span>⏳</span><span>จุดแวะฟาร์มรอยต่อ (Farming Checkpoint)</span></div>' +
        '<h2 class="font-display text-xl sm:text-2xl font-bold text-amber-200">' + escHtml(item.title) + '</h2>' +
        '<p class="text-xs sm:text-sm text-[#D6D0E6] mt-1.5">' + escHtml(item.subtitle) + '</p>' +
      '</div>' +
      '<div class="bg-obsidian-800/95 border border-amber-500/35 rounded-2xl overflow-hidden shadow-lg">' +
        '<div class="overflow-x-auto">' +
          '<table class="w-full text-left border-collapse min-w-[540px]">' +
            '<thead><tr class="bg-amber-950/45 text-xs uppercase tracking-wider text-amber-300 border-b border-amber-500/25">' +
              '<th class="py-3.5 px-4 w-[28%]">เป้าหมายที่ต้องฟาร์ม</th>' +
              '<th class="py-3.5 px-4 w-[28%]">ไอเทม / ชิ้นส่วนที่ได้</th>' +
              '<th class="py-3.5 px-4 w-[44%]">เอาไปทำอะไร? (สกิล / ประโยชน์)</th>' +
            '</tr></thead>' +
            '<tbody class="divide-y divide-obsidian-700/70 text-xs sm:text-sm">' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
      loadoutHtml +
      prepHtml +
    '</div>';
  }

  function renderCharmCard(item) {
    const rowsHtml = item.levels.map((r, i) =>
      '<tr class="' + (i % 2 === 0 ? 'bg-obsidian-800/55' : 'bg-obsidian-900/45') + '">' +
        '<td class="py-3 px-4 font-display font-bold text-gold-300 whitespace-nowrap">' + escHtml(r[0]) + '</td>' +
        '<td class="py-3 px-4 text-cyan-300 font-medium whitespace-nowrap">' + escHtml(r[1]) + '</td>' +
        '<td class="py-3 px-4 font-semibold text-white">' + escHtml(r[2]) + '</td>' +
        '<td class="py-3 px-4 text-[#D6D0E6] leading-relaxed">' + escHtml(r[3]) + '</td>' +
      '</tr>'
    ).join('');

    return '<div class="animate-entry space-y-5">' +
      '<div class="bg-gradient-to-br from-indigo-950/60 via-obsidian-800 to-obsidian-850 border border-gold-500/45 rounded-2xl p-5 sm:p-6 shadow-xl">' +
        '<div class="flex flex-wrap items-center gap-2 mb-2">' +
          '<span class="text-xs px-2.5 py-0.5 rounded-full bg-gold-500/20 border border-gold-500/50 text-gold-300 font-semibold">📿 Verified Charm Recipe</span>' +
          '<span class="text-xs px-2.5 py-0.5 rounded-full bg-obsidian-950 border border-obsidian-700 text-cyan-300 font-medium">' + escHtml(item.badge) + '</span>' +
        '</div>' +
        '<h2 class="font-display text-xl sm:text-2xl font-bold text-white">' + escHtml(item.title) + '</h2>' +
        '<p class="text-xs sm:text-sm text-gold-300 mt-1">' + escHtml(item.monster) + '</p>' +
      '</div>' +
      '<div class="bg-obsidian-800/95 border border-obsidian-700 rounded-2xl overflow-hidden shadow-lg">' +
        '<div class="overflow-x-auto">' +
          '<table class="w-full text-left border-collapse min-w-[580px]">' +
            '<thead><tr class="bg-obsidian-950/60 text-xs uppercase tracking-wider text-[#A79EC0] border-b border-obsidian-700">' +
              '<th class="py-3 px-4 w-[12%]">เลเวล</th>' +
              '<th class="py-3 px-4 w-[15%]">ช่วงที่ปลด</th>' +
              '<th class="py-3 px-4 w-[33%]">พิกัดล่า / โซน GL</th>' +
              '<th class="py-3 px-4 w-[40%]">วัตถุดิบสำคัญ (Verified)</th>' +
            '</tr></thead>' +
            '<tbody class="divide-y divide-obsidian-700/60 text-xs sm:text-sm">' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
      '<div class="bg-gradient-to-r from-teal-950/60 via-obsidian-800 to-obsidian-800 border border-teal-500/40 border-l-4 border-l-teal-400 rounded-2xl p-4 sm:p-5">' +
        '<div class="font-display font-semibold text-sm text-teal-300 mb-1">💡 ทริคการอัปเกรด &amp; การใช้งาน</div>' +
        '<p class="text-xs sm:text-sm text-[#F2EFFA] leading-relaxed">' + escHtml(item.note) + '</p>' +
      '</div>' +
      '<div class="bg-amber-950/35 border border-amber-500/35 rounded-2xl p-4 text-xs sm:text-sm text-amber-100 leading-relaxed">' +
        '<strong class="text-gold-300">📌 สูตรดัน 3 โซน Guiding Lands Lv.7 พร้อมกัน:</strong> Coral Lv.7 (T. Namielle ดูดเลือด R12 + T. Silver Los + T. Kirin) + Volcanic Lv.7 (T. Rajang + T. Lunastra + T. Teostra + T. Kushala) + Tundra Lv.7 (T. Velkhana + ช่อง Augment) — และอย่าลืมใส่ <strong class="text-white">Geologist Lv.1</strong> เก็บ Shiny Drops เบิ้ล 2 ชิ้นเสมอ!' +
      '</div>' +
    '</div>';
  }

  function renderCollectionView(item) {
    const allWeapons = item.safiList.concat(item.kjarrList);
    const collectedCount = allWeapons.filter(w => !!state.checkedWeapons[w.id]).length;
    const pct = Math.round((collectedCount / allWeapons.length) * 100);

    const renderCards = (list, isKjarr) => list.map(w => {
      const checked = !!state.checkedWeapons[w.id];
      const cardCls = checked
        ? 'bg-emerald-950/35 border-emerald-500/65 shadow-md shadow-emerald-500/10'
        : 'bg-obsidian-800/95 border-obsidian-700 hover:border-gold-500/55 hover:bg-obsidian-800';
      const boxCls = checked
        ? 'bg-emerald-500 border-emerald-400 text-obsidian-950 font-bold'
        : 'bg-obsidian-950 border-[#A79EC0]/50';
      const prioCls = w.prio.indexOf('★★★') !== -1
        ? 'bg-gold-500/20 text-gold-300 border border-gold-500/45'
        : 'bg-obsidian-900 text-[#D6D0E6] border border-obsidian-700';

      return '<button type="button" data-action="toggle-weapon" data-weapon-id="' + escHtml(w.id) + '" aria-pressed="' + (checked ? 'true' : 'false') + '" class="w-full text-left cursor-pointer rounded-2xl p-4 border transition-all select-none flex flex-col justify-between gap-3 active:scale-[0.99] ' + cardCls + '">' +
        '<div class="space-y-2 w-full">' +
          '<div class="flex items-start justify-between gap-2">' +
            '<div class="flex items-start gap-2.5 min-w-0">' +
              '<span class="mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 text-xs transition ' + boxCls + '">' + (checked ? '✓' : '') + '</span>' +
              '<div class="min-w-0">' +
                '<div class="font-display font-semibold text-sm sm:text-base ' + (checked ? 'text-emerald-300 line-through decoration-emerald-500/60' : 'text-white') + '">' + escHtml(w.name) + '</div>' +
                '<div class="flex flex-wrap items-center gap-1.5 mt-1">' +
                  '<span class="text-[11px] px-2 py-0.5 rounded-md bg-obsidian-950 border border-obsidian-700 text-gold-300">' + escHtml(w.elem) + '</span>' +
                  '<span class="text-[11px] px-2 py-0.5 rounded-md bg-obsidian-950 border border-obsidian-700 text-cyan-300">' + escHtml(w.phial) + '</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<span class="shrink-0 text-[11px] px-2 py-0.5 rounded-full font-semibold ' + prioCls + '">' + escHtml(w.prio) + '</span>' +
          '</div>' +
          '<div class="text-xs space-y-1 pt-2 border-t border-obsidian-700/80 text-[#D6D0E6]">' +
            '<div><span class="text-[#A79EC0]">' + (isKjarr ? '🔧 Custom:' : '⚡ Awakening:') + '</span> <span class="text-white font-medium">' + escHtml(isKjarr ? w.custom : w.awake) + '</span></div>' +
            '<div><span class="text-[#A79EC0]">💎 Augment R12:</span> <span class="text-amber-200">' + escHtml(w.aug) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<p class="w-full text-[11px] sm:text-xs text-[#A79EC0] bg-obsidian-950/70 rounded-xl p-2.5 leading-relaxed">💡 ' + escHtml(w.note) + '</p>' +
      '</button>';
    }).join('');

    const tipsRows = (sharedData.dracoliteTips || []).map((t, i) =>
      '<tr class="' + (i % 2 === 0 ? 'bg-obsidian-800/50' : 'bg-obsidian-900/40') + '">' +
        '<td class="py-3 px-4 font-semibold text-gold-300">' + escHtml(t[0]) + '</td>' +
        '<td class="py-3 px-4 text-white">' + escHtml(t[1]) + '</td>' +
        '<td class="py-3 px-4 text-[#D6D0E6]">' + escHtml(t[2]) + '</td>' +
      '</tr>'
    ).join('');

    return '<div class="animate-entry space-y-6">' +
      '<div class="bg-gradient-to-br from-purple-950/55 via-obsidian-800 to-obsidian-850 border border-gold-500/45 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="text-xs px-2.5 py-0.5 rounded-full bg-gold-500/20 border border-gold-500/50 text-gold-300 font-semibold">👑 Collection Tracker</span>' +
              '<span class="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full bg-obsidian-950/90 border border-obsidian-700 text-[#D6D0E6]">' + renderWeaponIcon(state.weapon, 'w-4 h-4 object-contain', 'text-xs leading-none') + '<span>' + escHtml((WEAPON_META[state.weapon] || WEAPON_LIST[0]).label) + '</span></span>' +
            '</div>' +
            '<h2 class="font-display text-xl sm:text-2xl font-bold text-white mt-2">' + escHtml(item.title) + '</h2>' +
            '<p class="text-xs sm:text-sm text-[#D6D0E6] mt-0.5">แตะที่การ์ดอาวุธแต่ละเล่มเพื่อติ๊กเก็บสะสม</p>' +
          '</div>' +
          '<div class="bg-obsidian-950/85 border border-gold-500/40 rounded-2xl px-4 py-2.5 text-center min-w-[135px]">' +
            '<div class="text-[11px] text-[#A79EC0]">สะสมแล้ว (' + pct + '%)</div>' +
            '<div class="font-display text-xl font-bold text-gold-300">' + collectedCount + ' / ' + allWeapons.length + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="w-full h-2.5 rounded-full bg-obsidian-950 overflow-hidden border border-obsidian-700">' +
          '<div class="h-full bg-gradient-to-r from-gold-600 via-gold-400 to-emerald-400 transition-all duration-300" style="width:' + pct + '%"></div>' +
        '</div>' +
      '</div>' +

      '<section class="space-y-3">' +
        '<div class="bg-rose-950/45 border border-rose-500/40 rounded-2xl p-4 space-y-1">' +
          '<h3 class="font-display text-base sm:text-lg font-bold text-rose-300">🔴 PART 1: อาวุธซาฟี่ Safi\'jiiva (' + item.safiList.length + ' ชิ้น)</h3>' +
          '<p class="text-xs sm:text-sm text-[#D6D0E6] leading-relaxed">' + escHtml(item.safiNote) + '</p>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' + renderCards(item.safiList, false) + '</div>' +
      '</section>' +

      '<section class="space-y-3">' +
        '<div class="bg-amber-950/45 border border-gold-500/45 rounded-2xl p-4 space-y-1">' +
          '<h3 class="font-display text-base sm:text-lg font-bold text-gold-300">👑 PART 2: อาวุธแพะทอง Kjárr &amp; ตัวจบ Endgame (' + item.kjarrList.length + ' ชิ้น)</h3>' +
          '<p class="text-xs sm:text-sm text-[#D6D0E6] leading-relaxed">' + escHtml(item.kjarrNote) + '</p>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' + renderCards(item.kjarrList, true) + '</div>' +
      '</section>' +

      '<section class="bg-obsidian-800/95 border border-purple-500/35 rounded-2xl overflow-hidden shadow-lg">' +
        '<div class="px-4 sm:px-5 py-3.5 bg-purple-950/45 border-b border-purple-500/25">' +
          '<h3 class="font-display font-semibold text-sm sm:text-base text-purple-200">💎 คัมภีร์ประหยัดหิน Dracolite &amp; ทริคฟาร์มแพะทอง</h3>' +
        '</div>' +
        '<div class="overflow-x-auto">' +
          '<table class="w-full text-left border-collapse min-w-[540px]">' +
            '<thead><tr class="bg-obsidian-950/45 text-xs text-[#A79EC0] border-b border-obsidian-700">' +
              '<th class="py-3 px-4 w-[24%]">เทคนิคสำคัญ</th>' +
              '<th class="py-3 px-4 w-[38%]">วิธีทำที่ถูกต้อง</th>' +
              '<th class="py-3 px-4 w-[38%]">เหตุผล / ประโยชน์ที่ได้</th>' +
            '</tr></thead>' +
            '<tbody class="divide-y divide-obsidian-700/60 text-xs sm:text-sm">' + tipsRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>' +
    '</div>';
  }

  function renderAll() {
    renderHeaderWeaponButton();
    renderSubTabBar();
    renderCategoryBar();
    renderTOC();
    renderDetail();
  }

  // ---------------------------------------------------------------------------
  // 8. SAFE INITIALIZATION & EVENT DELEGATION
  // ---------------------------------------------------------------------------
  let initialized = false;
  async function init() {
    if (initialized) return;
    initialized = true;

    try {
      try {
        if (window.location && window.history && typeof window.history.replaceState === 'function' && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
          const cleanUrl = new URL(window.location.href);
          if (cleanUrl.searchParams.has('_r')) {
            cleanUrl.searchParams.delete('_r');
            window.history.replaceState(null, '', cleanUrl.toString());
          }
        }
      } catch (e) {}

      loadStorage();

      // Unified click delegation for ALL buttons, cards, and modals
      document.addEventListener('click', function (e) {
        const target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
        if (!target) return;

        const action = target.getAttribute('data-action');
        if (action === 'open-weapon-modal') {
          openWeaponModal();
        } else if (action === 'close-weapon-modal') {
          closeWeaponModal();
        } else if (action === 'switch-weapon') {
          switchWeapon(target.getAttribute('data-tab'));
        } else if (action === 'switch-subtab') {
          switchSubtab(target.getAttribute('data-subtab'));
        } else if (action === 'select-cat') {
          selectCategory(target.getAttribute('data-cat'));
        } else if (action === 'select-item') {
          selectItem(target.getAttribute('data-id'));
        } else if (action === 'nav') {
          navigate(parseInt(target.getAttribute('data-index'), 10) || 0);
        } else if (action === 'toggle-toc') {
          const sidebar = document.getElementById('tocSidebar');
          toggleMobileToc(sidebar && sidebar.classList.contains('-translate-x-full'));
        } else if (action === 'close-toc') {
          toggleMobileToc(false);
        } else if (action === 'clear-search') {
          state.search = '';
          const searchEl = document.getElementById('tocSearch');
          if (searchEl) searchEl.value = '';
          const clearEl = document.getElementById('clearSearchBtn');
          if (clearEl) clearEl.classList.add('hidden');
          renderAll();
        } else if (action === 'toggle-weapon') {
          toggleWeaponCheck(target.getAttribute('data-weapon-id'));
        } else if (action === 'open-changelog') {
          const modal = document.getElementById('versionModal');
          if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
        } else if (action === 'close-changelog') {
          const modal = document.getElementById('versionModal');
          if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
        } else if (action === 'refresh-app') {
          refreshApp();
        } else if (action === 'scroll-top') {
          try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
        }
      });

      // Live TOC search input
      const searchInput = document.getElementById('tocSearch');
      const clearBtn = document.getElementById('clearSearchBtn');
      if (searchInput) {
        searchInput.addEventListener('input', function (e) {
          state.search = e.target.value;
          if (clearBtn) clearBtn.classList.toggle('hidden', state.search.length === 0);
          ensureValidActiveId();
          renderTOC();
          renderDetail();
        });
      }

      // Keyboard Escape & Left/Right navigation
      document.addEventListener('keydown', function (e) {
        if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
        const wModal = document.getElementById('weaponModal');
        const vModal = document.getElementById('versionModal');
        const wOpen = wModal && !wModal.classList.contains('hidden');
        const vOpen = vModal && !vModal.classList.contains('hidden');

        if (e.key === 'Escape') {
          if (wOpen) { closeWeaponModal(); return; }
          if (vOpen) { vModal.classList.add('hidden'); vModal.classList.remove('flex'); return; }
        }
        if (wOpen || vOpen) return;

        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigate(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigate(1);
        }
      });

      renderHeaderWeaponButton();
      renderSubTabBar();
      renderCategoryBar();

      const okShared = await loadSharedData();
      if (okShared) {
        await loadWeaponData(state.weapon);
        ensureValidActiveId();
      }
      renderAll();
    } catch (err) {
      const container = document.getElementById('detailContainer');
      if (container) {
        container.innerHTML = '<div class="bg-rose-950/50 border border-rose-500/50 rounded-2xl p-6 text-rose-200 text-sm">เกิดข้อผิดพลาดในการโหลดหน้าเว็บ: ' + escHtml(err && err.message ? err.message : err) + '</div>';
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
