import cardsData from './data/cards.json'

/**
 * Game controller for "炉石猜猜卡".
 * Ten name options per round; every option belongs to the same clue group as the target
 * (e.g. "圣骑士随从" only offers Paladin minions, "武器牌" only offers weapons).
 */
(function () {
  'use strict'

  var OPTION_COUNT = 10
  var HINT_TYPES = ['art', 'cost', 'attack', 'health', 'text', 'pool']

  var KEYWORD_CN = {
    BATTLECRY: '战吼',
    DEATHRATTLE: '亡语',
    TAUNT: '嘲讽',
    DIVINE_SHIELD: '圣盾',
    LIFESTEAL: '吸血',
    RUSH: '突袭',
    CHARGE: '冲锋',
    WINDFURY: '风怒',
    POISONOUS: '剧毒',
    STEALTH: '潜行',
    FREEZE: '冻结',
    REBORN: '复生',
    DISCOVER: '发现',
    CHOOSE_ONE: '抉择',
    OVERLOAD: '过载',
    COMBO: '连击',
    OUTCAST: '流放',
    TRADEABLE: '可交易',
    SPELLPOWER: '法术伤害',
    SECRET: '奥秘',
    QUEST: '任务',
    SIDE_QUEST: '支线任务',
    COLOSSAL: '巨型',
    ELUSIVE: '难以捉摸',
    ENRAGED: '激怒',
  }

  var CLASS_CN = {
    DEATHKNIGHT: '死亡骑士',
    DEMONHUNTER: '恶魔猎手',
    DRUID: '德鲁伊',
    HUNTER: '猎人',
    MAGE: '法师',
    PALADIN: '圣骑士',
    PRIEST: '牧师',
    ROGUE: '潜行者',
    SHAMAN: '萨满祭司',
    WARLOCK: '术士',
    WARRIOR: '战士',
    NEUTRAL: '中立',
  }

  var RARITY_CN = {
    COMMON: '普通',
    RARE: '稀有',
    EPIC: '史诗',
    LEGENDARY: '传说',
    FREE: '免费',
  }

  var RACE_CN = {
    BEAST: '野兽',
    ELEMENTAL: '元素',
    PIRATE: '海盗',
    UNDEAD: '亡灵',
    DEMON: '恶魔',
    MURLOC: '鱼人',
    MECHANICAL: '机械',
    DRAGON: '龙',
    TOTEM: '图腾',
    DRAENEI: '德莱尼',
    QUILBOAR: '野猪人',
    NAGA: '纳迦',
    ALL: '全部',
  }

  var SCHOOL_CN = {
    NATURE: '自然',
    SHADOW: '暗影',
    ARCANE: '奥术',
    FIRE: '火焰',
    HOLY: '神圣',
    FROST: '冰霜',
    FEL: '邪能',
  }

  var CARD_POOLS = {
    all: { label: '全部' },
    standard: { label: '标准' },
    wild: { label: '狂野' },
  }

  var TYPE_CN = {
    MINION: '随从',
    SPELL: '法术',
    WEAPON: '武器',
    LOCATION: '地标',
  }

  /* ---------- Original card frame assets layout (Sunwell reference space 670x1000) ---------- */

  var FRAME_DIR = './data/frames/'

  // Per-type tight viewport: covers the frame + every gem/hint element, so the card fills the canvas edge to edge.
  var FRAME_VIEWS = {
    MINION: { x: 36, y: 89, w: 577, h: 805 },
    SPELL: { x: 47, y: 105, w: 550, h: 774 },
    WEAPON: { x: 47, y: 103, w: 580, h: 783 },
    LOCATION: { x: 47, y: 92, w: 551, h: 766 },
  }

  // Original art-window clip shapes (Sunwell reference space 670x1000).
  // The art image is clipped to these polygons before the frame layer, so nothing leaks outside the card silhouette.
  var ART_CLIP_POLYGONS = {
    MINION: [
      [335, 102], [292, 110], [256, 131], [222, 163], [195, 203], [171, 273], [163, 330], [170, 398],
      [200, 474], [266, 547], [302, 563], [343, 567], [406, 544], [449, 506], [488, 432], [505, 346],
      [494, 255], [460, 172], [425, 135], [385, 111],
    ],
    SPELL: [
      [338, 171], [425, 179], [544, 213], [551, 474], [439, 511], [327, 519], [202, 505], [118, 474],
      [116, 213], [236, 176],
    ],
    WEAPON: [
      [352, 139], [418, 155], [469, 188], [497, 222], [523, 267], [533, 315], [531, 366], [514, 420],
      [485, 461], [444, 496], [375, 515], [309, 515], [236, 484], [192, 434], [160, 371], [158, 303],
      [173, 246], [203, 201], [242, 167], [287, 148],
    ],
    LOCATION: [
      [117, 402], [118, 256], [119, 249], [120, 245], [123, 236], [124, 234], [126, 231], [131, 226],
      [136, 222], [138, 221], [203, 196], [233, 186], [320, 159], [326, 159], [421, 189], [433, 193],
      [504, 220], [508, 222], [512, 225], [513, 226], [519, 235], [522, 241], [524, 261], [527, 389],
      [527, 423], [526, 431], [525, 436], [524, 440], [521, 449], [518, 455], [514, 462], [480, 518],
      [472, 522], [463, 526], [460, 527], [456, 528], [439, 532], [429, 534], [412, 537], [241, 539],
      [235, 539], [224, 537], [214, 535], [200, 532], [196, 531], [166, 520], [129, 458], [125, 450],
      [122, 443], [119, 434], [118, 429], [117, 422],
    ],
  }

  var FRAME_RECTS = {
    MINION: { x: 70, y: 89, w: 527, h: 793 },
    SPELL: { x: 70, y: 133, w: 527, h: 746 },
    WEAPON: { x: 80, y: 103, w: 527, h: 775 },
    LOCATION: { x: 70, y: 92, w: 528, h: 766 },
  }

  // Element positions follow Sunwell's component coordinates so hints land in their original card slots.
  var CARD_LAYOUTS = {
    MINION: {
      art: { x: 105, y: 100, w: 461, h: 461 },
      banner: { x: 96, y: 469, w: 485, h: 113 }, bannerFile: 'banner-minion.webp',
      name: { x: 338, y: 524, maxWidth: 420, size: 46 },
      rarityFileType: 'minion',
      rarity: { x: 263, y: 532, w: 148, h: 81 },
      cost: { x: 47, y: 105, w: 140, h: 144, textX: 115, textY: 174, size: 100 },
      attack: { file: 'gem-attack-minion.webp', x: 36, y: 721, w: 154, h: 173, textX: 125, textY: 824, size: 86 },
      health: { file: 'gem-health.webp', x: 504, y: 728, w: 109, h: 164, textX: 558, textY: 825, size: 78 },
      body: { x: 130, y: 622, w: 408, h: 176, color: '#181008', placeholderColor: 'rgba(88, 68, 40, 0.5)', size: 30 },
    },
    SPELL: {
      art: { x: 123, y: 138, w: 418, h: 418 },
      banner: { x: 80, y: 457, w: 507, h: 155 }, bannerFile: 'banner-spell.webp',
      name: { x: 334, y: 528, maxWidth: 430, size: 46 },
      rarityFileType: 'spell',
      rarity: { x: 272, y: 541, w: 116, h: 77 },
      cost: { x: 47, y: 105, w: 140, h: 144, textX: 115, textY: 174, size: 100 },
      body: { x: 144, y: 630, w: 378, h: 168, color: '#181008', placeholderColor: 'rgba(88, 68, 40, 0.5)', size: 29 },
    },
    WEAPON: {
      art: { x: 152, y: 135, w: 384, h: 384 },
      banner: { x: 87, y: 468, w: 514, h: 108 }, bannerFile: 'banner-weapon.webp',
      name: { x: 344, y: 522, maxWidth: 430, size: 44 },
      rarityFileType: 'weapon',
      rarity: { x: 302, y: 520, w: 96, h: 90 },
      cost: { x: 47, y: 105, w: 140, h: 144, textX: 115, textY: 174, size: 100 },
      attack: { file: 'gem-attack-weapon.webp', x: 65, y: 753, w: 135, h: 133, textX: 136, textY: 820, size: 76 },
      health: { file: 'gem-durability.webp', x: 501, y: 744, w: 126, h: 140, textX: 563, textY: 819, size: 76 },
      body: { x: 146, y: 628, w: 388, h: 168, color: '#f8f1df', placeholderColor: 'rgba(248, 241, 223, 0.4)', size: 28 },
    },
    LOCATION: {
      art: { x: 117, y: 159, w: 411, h: 381 },
      banner: null, bannerFile: null,
      name: { x: 334, y: 532, maxWidth: 380, size: 44 },
      rarityFileType: 'spell',
      rarity: { x: 274, y: 565, w: 101, h: 66 },
      cost: { x: 47, y: 105, w: 140, h: 144, textX: 115, textY: 174, size: 100 },
      health: { file: 'gem-durability.webp', x: 498, y: 739, w: 91, h: 101, textX: 543, textY: 790, size: 60 },
      body: { x: 146, y: 638, w: 372, h: 160, color: '#181008', placeholderColor: 'rgba(88, 68, 40, 0.5)', size: 28 },
    },
  }

  var frameImageCache = {}
  var ATLAS_CACHE_LIMIT = 6
  var atlasCacheOrder = []

  var VALID_TYPES = ['MINION', 'SPELL', 'WEAPON', 'LOCATION']
  var STORAGE_KEY = 'hearthstone-guess-settings-v1'
  var RECORDS_KEY = 'hearthstone-guess-records-v1'
  var LONG_PRESS_TIP_KEY = 'hearthstone-guess-longpress-tip-v1'
  var LONG_PRESS_MS = 480
  var LONG_PRESS_MOVE = 10
  var MAX_RECORDS = 5000
  var CLASS_ORDER = ['DEATHKNIGHT', 'DEMONHUNTER', 'DRUID', 'HUNTER', 'MAGE', 'PALADIN', 'PRIEST', 'ROGUE', 'SHAMAN', 'WARLOCK', 'WARRIOR', 'NEUTRAL']
  var MODE_ORDER = ['standard', 'wild']
  var MODE_CN = { standard: '标准', wild: '狂野' }

  var state = {
    cards: [],
    groups: [],
    groupsByPool: {},
    setNames: {},
    standardSets: {},
    settings: { cardPool: 'all', types: VALID_TYPES.slice(), artMode: false },
    records: [],
    score: 0,
    combo: 0,
    bestCombo: 0,
    roundsPlayed: 0,
    roundsCorrect: 0,
    correctClicks: 0,
    wrongClicks: 0,
    clueTotal: 0,
    roundNumber: 0,
    phase: 'loading', // loading | playing | revealed | error
    question: null,
    dom: {},
  }

  /* ---------- Small helpers ---------- */

  function eachNode(list, fn) {
    if (!list) return
    for (var i = 0; i < list.length; i++) fn(list[i], i)
  }

  function closestEl(el, selector) {
    while (el && el.nodeType === 1) {
      if (el.matches ? el.matches(selector) : (el.msMatchesSelector && el.msMatchesSelector(selector))) return el
      el = el.parentNode
    }
    return null
  }

  function isFiniteNumber(value) {
    return typeof value === 'number' && isFinite(value)
  }

  function toChars(text) {
    return typeof Array.from === 'function' ? Array.from(text) : String(text).split('')
  }

  function toggleClass(el, cls, on) {
    if (on) el.classList.add(cls)
    else el.classList.remove(cls)
  }

  function shuffle(list) {
    var arr = list.slice()
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1))
      var tmp = arr[i]
      arr[i] = arr[j]
      arr[j] = tmp
    }
    return arr
  }

  function normalizeText(text) {
    return String(text || '')
      .replace(/<[^>]+>/g, '')
      .replace(/\$/g, '')
      .replace(/#/g, '')
      .replace(/\[x\]/gi, '')
      .trim()
  }

  function maskText(text, ratio) {
    var clean = normalizeText(text)
    if (!clean) return ''
    if (ratio >= 1) return clean
    var chars = toChars(clean)
    var visible = Math.floor(chars.length * ratio)
    var punctuation = /[\s，。！？；：、“”‘’（）《》【】·…,.!?;:'"()\[\]\-—/]/
    return chars.map(function (ch, i) {
      if (i < visible) return ch
      if (ch === '\n' || punctuation.test(ch)) return ch
      return '▢'
    }).join('')
  }

  function classLabel(classes) {
    var list = Array.isArray(classes) && classes.length ? classes : ['NEUTRAL']
    return list.map(function (code) { return CLASS_CN[code] || code }).join(' / ')
  }

  function buildMetaLine(card) {
    var parts = ['费用 ' + card.cost]
    if (typeof card.attack === 'number') parts.push('攻击 ' + card.attack)
    if (typeof card.health === 'number') parts.push('生命 ' + card.health)
    if (typeof card.armor === 'number') parts.push('护甲 ' + card.armor)
    parts.push(RARITY_CN[card.rarity] || card.rarity || '未知')
    parts.push(state.setNames[card.set] || card.set || '未知系列')
    if (Array.isArray(card.races) && card.races.length) {
      parts.push(card.races.map(function (r) { return RACE_CN[r] || r }).join('/'))
    }
    if (card.school) parts.push(SCHOOL_CN[card.school] || card.school)
    return parts.join(' · ')
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  /** Displayed keywords that can be extracted from a card (zh names, dict order preserved). */
  function getKeywords(card) {
    var list = Array.isArray(card.mechanics) ? card.mechanics : []
    var mapped = []
    var seen = {}
    list.forEach(function (code) {
      var name = KEYWORD_CN[code]
      if (name && !seen[name]) {
        seen[name] = true
        mapped.push(name)
      }
    })
    if (!mapped.length) return []
    var text = normalizeText(card.text)
    if (!text) return mapped
    var inText = mapped.filter(function (name) { return text.indexOf(name) >= 0 })
    return inText.length ? inText : mapped
  }

  function getPoolLabel(card) {
    return state.standardSets[card.set] ? '标准卡池' : '狂野卡池'
  }

  /* ---------- Card art sprite atlas (10x10 tiles of 192px per sheet) ---------- */

  var ART_TILE = 192
  var ART_GRID = 10

  /** Resolve a card's artwork tile into its atlas sheet path and pixel offsets. */
  function cardArtInfo(card) {
    if (!card || !card.art || typeof card.art !== 'object') return null
    var sheet = card.art.s
    var prefix = sheet < 10 ? '0' + sheet : String(sheet)
    return {
      src: './data/art/atlas-' + prefix + '.webp',
      x: card.art.x,
      y: card.art.y,
    }
  }

  /** Apply a sprite tile to a square DOM element via percentage background positioning. */
  function applySpriteArt(el, art) {
    if (!el || !art) return
    var col = Math.round(art.x / ART_TILE)
    var row = Math.round(art.y / ART_TILE)
    el.style.backgroundImage = 'url("' + art.src + '")'
    el.style.backgroundSize = (ART_GRID * 100) + '% ' + (ART_GRID * 100) + '%'
    el.style.backgroundPosition = (col * 100 / (ART_GRID - 1)) + '% ' + (row * 100 / (ART_GRID - 1)) + '%'
    el.style.backgroundRepeat = 'no-repeat'
  }

  /** Random hint candidates applicable to this card; embedded hints live inside the card frame. */
  function buildHintBag(card, includePool) {
    var bag = []
    if (card.art) bag.push('art')
    if (isFiniteNumber(card.cost)) bag.push('cost')
    if (isFiniteNumber(card.attack)) bag.push('attack')
    if (isFiniteNumber(card.health)) bag.push('health')
    if (normalizeText(card.text) || getKeywords(card).length) bag.push('text')
    if (includePool) bag.push('pool')
    return bag
  }

  function hintTitle(q, type) {
    if (type === 'health') return q.target.type === 'MINION' ? '血量' : '耐久'
    if (type === 'text') {
      if (state.phase === 'revealed') return '卡面表述'
      return q.textHintMode === 'keywords' ? '关键词' : '卡面表述'
    }
    if (type === 'art') return '卡面'
    if (type === 'cost') return '消耗'
    if (type === 'attack') return '攻击'
    if (type === 'pool') return '卡池'
    return '提示'
  }

  /** Reveal the next hint from the pre-shuffled queue; returns its type or null when exhausted. */
  function unlockNextHint(q) {
    if (q.hintCursor >= q.hintQueue.length) return null
    var type = q.hintQueue[q.hintCursor]
    q.hintCursor += 1
    q.hintsRevealed[type] = true
    q.cluesUnlocked = 1 + q.hintCursor
    q.lastUnlocked = q.cluesUnlocked - 1
    return type
  }

  function revealAllHints(q) {
    while (unlockNextHint(q)) { /* reveal every remaining hint */ }
    q.lastUnlocked = -1
  }

  /* ---------- Guess records and statistics (local device only) ---------- */

  function cardModeOf(card) {
    return state.standardSets[card.set] ? 'standard' : 'wild'
  }

  function cardClassKey(card) {
    var classes = Array.isArray(card.classes) && card.classes.length ? card.classes : ['NEUTRAL']
    return classes.join('+')
  }

  function cardClassLabelFromKey(key) {
    return String(key || 'NEUTRAL').split('+').map(function (code) { return CLASS_CN[code] || code }).join('/')
  }

  function loadRecords() {
    try {
      var raw = localStorage.getItem(RECORDS_KEY)
      if (!raw) { state.records = []; return }
      var parsed = JSON.parse(raw)
      state.records = Array.isArray(parsed) ? parsed.filter(function (item) {
        return item && typeof item.name === 'string' && typeof item.cls === 'string'
      }) : []
    } catch (e) {
      state.records = []
    }
  }

  function saveRecords() {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(state.records))
    } catch (e) {
      // Storage quota/unavailable: records still work for this session
    }
  }

  /** Record one answer submission for the current target card. */
  function recordGuess(q, correct) {
    if (!q || !q.target) return
    var card = q.target
    state.records.push({
      name: card.name,
      cls: cardClassKey(card),
      mode: cardModeOf(card),
      type: card.type,
      ok: !!correct,
      ts: Date.now(),
    })
    if (state.records.length > MAX_RECORDS) {
      state.records = state.records.slice(state.records.length - MAX_RECORDS)
    }
    saveRecords()
  }

  /** Per-card accuracy for the current device based on recorded submissions. */
  function getCardAccuracy(cardName) {
    var total = 0
    var correct = 0
    for (var i = 0; i < state.records.length; i++) {
      var item = state.records[i]
      if (item.name !== cardName) continue
      total += 1
      if (item.ok) correct += 1
    }
    return { total: total, correct: correct, rate: total ? Math.round((correct / total) * 100) : null }
  }

  function buildStatsAggregate() {
    var overall = { total: 0, correct: 0 }
    var byMode = {}
    var byType = {}
    var byClass = {}
    MODE_ORDER.forEach(function (key) { byMode[key] = { total: 0, correct: 0 } })
    VALID_TYPES.forEach(function (key) { byType[key] = { total: 0, correct: 0 } })
    CLASS_ORDER.forEach(function (key) { byClass[key] = { total: 0, correct: 0 } })
    state.records.forEach(function (item) {
      var ok = item.ok ? 1 : 0
      overall.total += 1
      overall.correct += ok
      if (byMode[item.mode]) { byMode[item.mode].total += 1; byMode[item.mode].correct += ok }
      if (byType[item.type]) { byType[item.type].total += 1; byType[item.type].correct += ok }
      if (item.cls) {
        if (!byClass[item.cls]) byClass[item.cls] = { total: 0, correct: 0 }
        byClass[item.cls].total += 1
        byClass[item.cls].correct += ok
      }
    })
    return { overall: overall, byMode: byMode, byType: byType, byClass: byClass }
  }

  function createStatRow(label, stat) {
    var row = document.createElement('div')
    row.className = 'stat-row'
    var nameEl = document.createElement('span')
    nameEl.className = 'stat-row-label'
    nameEl.textContent = label
    nameEl.title = label
    var bar = document.createElement('div')
    bar.className = 'stat-row-bar'
    var fill = document.createElement('span')
    if (stat.total) {
      var rate = Math.max(0, Math.min(100, Math.round((stat.correct / stat.total) * 100)))
      fill.style.width = rate + '%'
      fill.className = rate >= 66 ? 'good' : (rate >= 34 ? 'mid' : 'low')
    } else {
      fill.style.width = '0%'
    }
    bar.appendChild(fill)
    var valueEl = document.createElement('strong')
    valueEl.className = 'stat-row-value'
    valueEl.textContent = stat.total ? Math.round((stat.correct / stat.total) * 100) + '%' : '—'
    var detailEl = document.createElement('span')
    detailEl.className = 'stat-row-detail'
    detailEl.textContent = stat.total ? (stat.correct + ' / ' + stat.total) : '暂无数据'
    row.appendChild(nameEl)
    row.appendChild(bar)
    row.appendChild(valueEl)
    row.appendChild(detailEl)
    return row
  }

  function fillStatRows(container, rows, data) {
    if (!container) return
    container.innerHTML = ''
    rows.forEach(function (row) {
      var stat = data[row.key] || { total: 0, correct: 0 }
      container.appendChild(createStatRow(row.label, stat))
    })
  }

  function renderStatsPage() {
    var dom = state.dom
    if (!dom.statsPage) return
    var agg = buildStatsAggregate()
    var total = agg.overall.total
    var correct = agg.overall.correct
    if (dom.statsTotal) {
      dom.statsTotal.textContent = total
        ? '本机累计 ' + total + ' 次提交 · 最多保留最近 ' + MAX_RECORDS + ' 条'
        : '暂无提交记录，完成任意一次猜测后自动统计'
    }
    if (dom.statsSummary) {
      dom.statsSummary.innerHTML = ''
      var cards = [
        { label: '总提交次数', value: String(total) },
        { label: '猜测正确次数', value: String(correct) },
        { label: '整体正确率', value: total ? Math.round((correct / total) * 100) + '%' : '—' },
      ]
      cards.forEach(function (item) {
        var box = document.createElement('div')
        box.className = 'stats-summary-card'
        var lab = document.createElement('span')
        lab.textContent = item.label
        var val = document.createElement('strong')
        val.textContent = item.value
        box.appendChild(lab)
        box.appendChild(val)
        dom.statsSummary.appendChild(box)
      })
    }
    fillStatRows(dom.statsByMode, MODE_ORDER.map(function (key) {
      return { key: key, label: MODE_CN[key] }
    }), agg.byMode)
    fillStatRows(dom.statsByType, VALID_TYPES.map(function (key) {
      return { key: key, label: TYPE_CN[key] || key }
    }), agg.byType)
    var classRows = CLASS_ORDER.map(function (key) {
      return { key: key, label: CLASS_CN[key] || key }
    })
    Object.keys(agg.byClass).forEach(function (key) {
      if (CLASS_ORDER.indexOf(key) >= 0) return
      classRows.push({ key: key, label: cardClassLabelFromKey(key) })
    })
    fillStatRows(dom.statsByClass, classRows, agg.byClass)
  }

  function openStatsPage() {
    if (!state.dom.statsPage) return
    renderStatsPage()
    state.dom.statsPage.classList.remove('hidden')
    if (state.dom.layout) state.dom.layout.classList.add('is-hidden')
    try { window.scrollTo(0, 0) } catch (e) { /* ignore */ }
  }

  function closeStatsPage() {
    if (!state.dom.statsPage) return
    state.dom.statsPage.classList.add('hidden')
    if (state.dom.layout) state.dom.layout.classList.remove('is-hidden')
  }

  /* ---------- First-launch long-press tip ---------- */

  function hasSeenLongPressTip() {
    try {
      return localStorage.getItem(LONG_PRESS_TIP_KEY) === '1'
    } catch (e) {
      return false
    }
  }

  function maybeShowLongPressTip() {
    if (hasSeenLongPressTip() || !state.dom.longPressTip) return
    state.dom.longPressTip.classList.remove('hidden')
    if (state.dom.longPressTipClose) {
      try { state.dom.longPressTipClose.focus({ preventScroll: true }) } catch (e) { /* ignore */ }
    }
  }

  function closeLongPressTip() {
    if (state.dom.longPressTip) state.dom.longPressTip.classList.add('hidden')
    try { localStorage.setItem(LONG_PRESS_TIP_KEY, '1') } catch (e) { /* ignore */ }
  }

  /* ---------- Clue groups (first clue defines the option pool) ---------- */

  function buildGroups(cards) {
    var map = {}

    function register(key, clue, type, classCode, classLabel, card) {
      var group = map[key]
      if (!group) {
        group = { key: key, clue: clue, type: type, classCode: classCode, classLabel: classLabel, cards: [] }
        map[key] = group
      }
      group.cards.push(card)
    }

    cards.forEach(function (card) {
      var classes = Array.isArray(card.classes) && card.classes.length ? card.classes : ['NEUTRAL']

      if (card.type === 'MINION' && classes.length === 1) {
        var cls = classes[0]
        var clsName = cls === 'NEUTRAL' ? '中立' : (CLASS_CN[cls] || cls)
        register(cls + '|MINION', clsName + '随从', 'MINION', cls, clsName, card)
      } else if (card.type === 'SPELL' && classes.length === 1 && classes[0] !== 'NEUTRAL') {
        var spellCls = classes[0]
        register(spellCls + '|SPELL', (CLASS_CN[spellCls] || spellCls) + '法术', 'SPELL', spellCls, CLASS_CN[spellCls] || spellCls, card)
      } else if (card.type === 'WEAPON') {
        register('ALL|WEAPON', '武器牌', 'WEAPON', 'ANY', '武器', card)
      } else if (card.type === 'LOCATION') {
        register('ALL|LOCATION', '地标牌', 'LOCATION', 'ANY', '地标', card)
      }
    })

    var groups = []
    Object.keys(map).forEach(function (key) {
      var group = map[key]
      // Only keep groups that can fill ten distinct names.
      if (group.cards.length >= OPTION_COUNT) groups.push(group)
    })
    return groups
  }

  /**
   * Pick the option pool for a group.
   * Prefer a rarity bucket with at least ten cards so every option matches the frame's rarity;
   * fall back to the whole group when no rarity bucket is large enough (e.g. locations).
   */
  function pickPool(group) {
    var byRarity = {}
    group.cards.forEach(function (card) {
      var key = card.rarity || 'COMMON'
      if (!byRarity[key]) byRarity[key] = []
      byRarity[key].push(card)
    })
    var buckets = Object.keys(byRarity).map(function (key) {
      return byRarity[key]
    }).filter(function (list) {
      return list.length >= OPTION_COUNT
    })
    if (buckets.length) {
      return { pool: buckets[Math.floor(Math.random() * buckets.length)], rarityLocked: true }
    }
    return { pool: group.cards, rarityLocked: false }
  }

  function eligibleGroups() {
    var pool = state.settings.cardPool || 'all'
    var poolGroups = state.groupsByPool[pool] || state.groupsByPool.all || state.groups
    return poolGroups.filter(function (group) {
      return state.settings.types.indexOf(group.type) >= 0
    })
  }

  /** Cards matching the current card pool and type filters (all classes, not grouped by class). */
  function poolCardsForMode() {
    var pool = state.settings.cardPool || 'all'
    return state.cards.filter(function (card) {
      if (state.settings.types.indexOf(card.type) < 0) return false
      if (pool === 'standard') return !!state.standardSets[card.set]
      if (pool === 'wild') return !state.standardSets[card.set]
      return true
    })
  }

  /**
   * Guess-the-art round: the target can be any card with artwork in the current filter,
   * and the nine distractor names are drawn across all classes/types instead of the frame's clue group.
   */
  function buildArtModeRound() {
    var broadPool = poolCardsForMode()
    var targetCandidates = broadPool.filter(function (card) { return !!card.art })
    if (!targetCandidates.length) {
      targetCandidates = state.cards.filter(function (card) { return !!card.art })
    }
    if (!targetCandidates.length) return null
    var target = targetCandidates[Math.floor(Math.random() * targetCandidates.length)]
    var usedNames = {}
    usedNames[target.name] = true
    var picked = []
    var source = shuffle(broadPool.length ? broadPool : state.cards)
    for (var i = 0; i < source.length && picked.length < OPTION_COUNT - 1; i++) {
      var card = source[i]
      if (usedNames[card.name]) continue
      usedNames[card.name] = true
      picked.push(card)
    }
    if (picked.length < OPTION_COUNT - 1) {
      var fallback = shuffle(state.cards)
      for (var fi = 0; fi < fallback.length && picked.length < OPTION_COUNT - 1; fi++) {
        var fcard = fallback[fi]
        if (usedNames[fcard.name]) continue
        usedNames[fcard.name] = true
        picked.push(fcard)
      }
    }
    if (picked.length < OPTION_COUNT - 1) return null
    return { target: target, options: shuffle([target].concat(picked)) }
  }

  /* ---------- Settings persistence ---------- */

  function loadSettings() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      var parsed = JSON.parse(raw)
      if (parsed && CARD_POOLS[parsed.cardPool]) state.settings.cardPool = parsed.cardPool
      if (parsed && Array.isArray(parsed.types)) {
        var valid = parsed.types.filter(function (type) { return VALID_TYPES.indexOf(type) >= 0 })
        if (valid.length) state.settings.types = valid
      }
      if (parsed && typeof parsed.artMode === 'boolean') state.settings.artMode = parsed.artMode
    } catch (e) {
      // Broken storage falls back to defaults
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings))
    } catch (e) {
      // Storage may be unavailable; settings still work for this session
    }
  }

  function syncSettingsUI() {
    var poolButtons = state.dom.poolGroup.querySelectorAll('button')
    eachNode(poolButtons, function (btn) {
      toggleClass(btn, 'active', btn.getAttribute('data-pool') === state.settings.cardPool)
    })
    var typeButtons = state.dom.typeFilterGroup.querySelectorAll('button')
    eachNode(typeButtons, function (btn) {
      toggleClass(btn, 'active', state.settings.types.indexOf(btn.getAttribute('data-type')) >= 0)
    })
    if (state.dom.artModeToggle) state.dom.artModeToggle.checked = !!state.settings.artMode
    if (state.dom.artModeToggleText) state.dom.artModeToggleText.textContent = state.settings.artMode ? '开启' : '关闭'
    if (state.dom.artModeRow) toggleClass(state.dom.artModeRow, 'is-on', !!state.settings.artMode)
  }

  /* ---------- Rendering ---------- */

  function updateStats() {
    state.dom.scoreValue.textContent = String(state.score)
    state.dom.comboValue.textContent = String(state.combo)
    state.dom.bestComboValue.textContent = String(state.bestCombo)
    var totalClicks = state.correctClicks + state.wrongClicks
    state.dom.accuracyValue.textContent = totalClicks
      ? Math.round((state.correctClicks / totalClicks) * 100) + '%'
      : '—'
    state.dom.avgCluesValue.textContent = state.roundsCorrect
      ? (state.clueTotal / state.roundsCorrect).toFixed(1)
      : '—'
  }

  function updateHintButton() {
    var q = state.question
    var artMode = !!(q && q.artMode)
    var locked = !q || state.phase !== 'playing' || artMode || q.cluesUnlocked >= q.maxClues
    state.dom.hintBtn.disabled = locked
    state.dom.hintBtnText.textContent = artMode
      ? '猜卡面模式不提供线索'
      : ((q && q.cluesUnlocked >= q.maxClues) ? '线索已全部解锁' : '揭示下一条线索')
  }

  function toggleMarkedOption(btn) {
    var marked = !btn.classList.contains('marked')
    toggleClass(btn, 'marked', marked)
    btn.setAttribute('data-marked', marked ? '1' : '0')
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(12) } catch (e) { /* ignore */ }
    }
  }

  function createOptionButton(card, index) {
    var btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'option-btn'
    btn.dataset.index = String(index)
    btn.dataset.id = card.id
    btn.dataset.marked = '0'

    var key = document.createElement('span')
    key.className = 'option-key'
    key.textContent = index === 9 ? '0' : String(index + 1)

    var name = document.createElement('span')
    name.className = 'option-name'
    name.textContent = card.name

    var mark = document.createElement('span')
    mark.className = 'option-mark'
    mark.setAttribute('aria-hidden', 'true')

    btn.appendChild(key)
    btn.appendChild(name)
    btn.appendChild(mark)

    // Mobile long press toggles a temporary blue mark without submitting a guess.
    var pressTimer = null
    var pressStart = null
    var suppressClick = false

    function clearPressTimer() {
      if (pressTimer) {
        clearTimeout(pressTimer)
        pressTimer = null
      }
    }

    btn.addEventListener('touchstart', function (event) {
      if (btn.disabled) return
      if (event.touches && event.touches.length > 1) return
      suppressClick = false
      clearPressTimer()
      var touch = event.touches && event.touches[0]
      pressStart = touch ? { x: touch.clientX, y: touch.clientY } : null
      pressTimer = setTimeout(function () {
        pressTimer = null
        if (btn.disabled) return
        suppressClick = true
        toggleMarkedOption(btn)
      }, LONG_PRESS_MS)
    }, { passive: true })

    btn.addEventListener('touchmove', function (event) {
      if (!pressStart || !event.touches || !event.touches[0]) return
      var touch = event.touches[0]
      if (Math.abs(touch.clientX - pressStart.x) > LONG_PRESS_MOVE || Math.abs(touch.clientY - pressStart.y) > LONG_PRESS_MOVE) {
        clearPressTimer()
        suppressClick = false
      }
    }, { passive: true })

    btn.addEventListener('touchend', function (event) {
      clearPressTimer()
      pressStart = null
      if (suppressClick) {
        if (event.cancelable) event.preventDefault()
        setTimeout(function () { suppressClick = false }, 400)
      }
    }, { passive: false })

    btn.addEventListener('touchcancel', function () {
      clearPressTimer()
      pressStart = null
      setTimeout(function () { suppressClick = false }, 0)
    })

    btn.addEventListener('contextmenu', function (event) {
      if (!btn.disabled) event.preventDefault()
    })

    btn.addEventListener('click', function (event) {
      if (suppressClick) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      handleGuess(index)
    })
    return btn
  }

  /* ---------- Canvas card frame using original assets ---------- */

  function loadFrameImage(src, callback) {
    var entry = frameImageCache[src]
    if (entry && entry.img) {
      callback(null, entry.img)
      return
    }
    if (entry && entry.failed) {
      callback(entry.error || new Error('素材缺失: ' + src))
      return
    }
    if (!entry) {
      entry = { img: null, failed: false, error: null, waiters: [] }
      frameImageCache[src] = entry
      var img = new Image()
      img.onload = function () {
        entry.img = img
        if (src.indexOf('./data/art/atlas-') === 0) {
          atlasCacheOrder.push(src)
          while (atlasCacheOrder.length > ATLAS_CACHE_LIMIT) {
            var evict = atlasCacheOrder.shift()
            if (evict && evict !== src) delete frameImageCache[evict]
          }
        }
        var waiters = entry.waiters
        entry.waiters = []
        for (var i = 0; i < waiters.length; i++) waiters[i](null, img)
      }
      img.onerror = function () {
        entry.failed = true
        entry.error = new Error('素材缺失: ' + src)
        var waiters = entry.waiters
        entry.waiters = []
        for (var i = 0; i < waiters.length; i++) waiters[i](entry.error)
      }
      img.src = src
    }
    entry.waiters.push(callback)
  }

  /** Frame class is the card's actual class: fixed for minion/spell groups, read from card for weapon/location. */
  function frameClassOf(card, group) {
    if (group.classCode && group.classCode !== 'ANY') return group.classCode
    var classes = Array.isArray(card.classes) && card.classes.length ? card.classes : ['NEUTRAL']
    return CLASS_CN[classes[0]] ? classes[0] : 'NEUTRAL'
  }

  function drawGemValue(ctx, text, pos) {
    ctx.save()
    ctx.font = '700 ' + pos.size + 'px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = Math.max(6, Math.round(pos.size * 0.17))
    ctx.strokeStyle = 'rgba(12, 8, 4, 0.92)'
    ctx.strokeText(text, pos.textX, pos.textY)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(text, pos.textX, pos.textY)
    ctx.restore()
  }

  function drawBannerText(ctx, text, pos, revealed) {
    ctx.save()
    var size = pos.size
    var family = '"STKaiti", "KaiTi", "Noto Serif SC", "Microsoft YaHei", serif'
    ctx.font = '700 ' + size + 'px ' + family
    while (size > 18 && ctx.measureText(text).width > pos.maxWidth) {
      size -= 2
      ctx.font = '700 ' + size + 'px ' + family
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
    ctx.shadowBlur = 4
    ctx.shadowOffsetY = 2
    ctx.lineWidth = Math.max(6, Math.round(size * 0.2))
    ctx.strokeStyle = '#150d06'
    ctx.strokeText(text, pos.x, pos.y)
    ctx.fillStyle = revealed ? '#fff6e0' : 'rgba(255, 246, 224, 0.88)'
    ctx.fillText(text, pos.x, pos.y)
    ctx.restore()
  }

  function wrapBodyLines(ctx, text, maxWidth) {
    var lines = []
    var line = ''
    var closing = /[，。！？；：、）》】”’…,.!?;:]/
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i)
      if (ch === '\n') {
        lines.push(line)
        line = ''
        continue
      }
      var next = line + ch
      if (line && ctx.measureText(next).width > maxWidth) {
        if (closing.test(ch)) {
          lines.push(next)
          line = ''
        } else {
          lines.push(line)
          line = ch
        }
      } else {
        line = next
      }
    }
    if (line) lines.push(line)
    return lines
  }

  function drawBodyText(ctx, body, q, card, revealed, hints) {
    var mode = 'placeholder'
    var content = '？'
    var weight = 600
    if (revealed) {
      mode = 'revealed'
      content = normalizeText(card.text)
      if (!content) {
        var kwsFull = getKeywords(card)
        content = kwsFull.length ? kwsFull.join('　') : '（无卡面表述）'
      }
    } else if (hints.text) {
      if (q.textHintMode === 'keywords' && q.textHintKeywords.length) {
        mode = 'keywords'
        content = q.textHintKeywords.join('　')
        weight = 700
      } else if (q.textHintMasked) {
        mode = 'quote'
        content = q.textHintMasked
      } else {
        mode = 'quote'
        content = '（无卡面表述）'
      }
    }

    var family = '"Microsoft YaHei", "SimHei", "PingFang SC", "Noto Sans SC", sans-serif'
    var fontSize = mode === 'placeholder' ? body.size + 6 : body.size
    var lines = []
    var lineHeight = 0
    for (;;) {
      ctx.save()
      ctx.font = weight + ' ' + fontSize + 'px ' + family
      lines = wrapBodyLines(ctx, content, body.w - 8)
      ctx.restore()
      lineHeight = Math.round(fontSize * 1.36)
      var fitsWidth = true
      ctx.save()
      ctx.font = weight + ' ' + fontSize + 'px ' + family
      for (var c = 0; c < lines.length; c++) {
        if (ctx.measureText(lines[c]).width > body.w + 4) { fitsWidth = false; break }
      }
      ctx.restore()
      if ((lines.length * lineHeight <= body.h - 6 && fitsWidth) || fontSize <= 14) break
      fontSize -= 1
    }

    ctx.save()
    ctx.font = weight + ' ' + fontSize + 'px ' + family
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (mode !== 'placeholder') {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)'
      ctx.shadowBlur = 1
      ctx.shadowOffsetY = 1
    }
    ctx.fillStyle = mode === 'placeholder' ? body.placeholderColor : body.color
    var startY = body.y + body.h / 2 - ((lines.length - 1) * lineHeight) / 2
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], body.x + body.w / 2, startY + i * lineHeight)
    }
    ctx.restore()
  }

  function drawPlaceholderArt(ctx, art) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(art.x, art.y, art.w, art.h)
    ctx.clip()
    var grad = ctx.createLinearGradient(art.x, art.y, art.x + art.w, art.y + art.h)
    grad.addColorStop(0, '#2b2219')
    grad.addColorStop(1, '#110c08')
    ctx.fillStyle = grad
    ctx.fillRect(art.x, art.y, art.w, art.h)
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.07)'
    ctx.lineWidth = 12
    for (var s = -art.h; s < art.w + art.h; s += 30) {
      ctx.beginPath()
      ctx.moveTo(art.x + s, art.y)
      ctx.lineTo(art.x + s - art.h, art.y + art.h)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(255, 233, 184, 0.3)'
    ctx.font = '700 ' + Math.round(art.w * 0.32) + 'px "STKaiti", "KaiTi", "Noto Serif SC", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('?', art.x + art.w / 2, art.y + art.h / 2)
    ctx.restore()
  }

  function drawCardFrame(ctx, q, revealed, classCode, type, rarity, hints, images) {
    var layout = CARD_LAYOUTS[type] || CARD_LAYOUTS.MINION
    var frameRect = FRAME_RECTS[type] || FRAME_RECTS.MINION
    var card = q.target
    var typeLower = String(type).toLowerCase()
    var frameKey = FRAME_DIR + 'frame-' + typeLower + '-' + String(classCode).toLowerCase() + '.webp'
    var frameImg = images[frameKey] || images[FRAME_DIR + 'frame-' + typeLower + '-neutral.webp']

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    var view = FRAME_VIEWS[type] || FRAME_VIEWS.MINION
    ctx.clearRect(0, 0, view.w, view.h)
    ctx.setTransform(1, 0, 0, 1, -view.x, -view.y)

    // 1) Art window: clipped to the original art-window shape so art/placeholder cannot leak past the frame silhouette.
    var clip = ART_CLIP_POLYGONS[type]
    ctx.save()
    ctx.beginPath()
    if (clip && clip.length > 2) {
      ctx.moveTo(clip[0][0], clip[0][1])
      for (var ci = 1; ci < clip.length; ci++) ctx.lineTo(clip[ci][0], clip[ci][1])
      ctx.closePath()
    } else {
      ctx.rect(layout.art.x, layout.art.y, layout.art.w, layout.art.h)
    }
    ctx.clip()
    var artInfo = cardArtInfo(card)
    var artImg = artInfo ? images[artInfo.src] : null
    if ((hints.art || revealed) && artImg) {
      ctx.drawImage(artImg, artInfo.x, artInfo.y, ART_TILE, ART_TILE, layout.art.x, layout.art.y, layout.art.w, layout.art.h)
    } else {
      drawPlaceholderArt(ctx, layout.art)
    }
    ctx.restore()

    // 2) Original class/type frame art.
    if (frameImg) {
      ctx.drawImage(frameImg, frameRect.x, frameRect.y, frameRect.w, frameRect.h)
    }

    // 3) Rarity gem (always visible: the frame clue reveals rarity; drawn before the banner like in-game order).
    var gemFile = 'rarity-' + layout.rarityFileType + '-' + String(rarity).toLowerCase() + '.webp'
    if (images[FRAME_DIR + gemFile]) {
      ctx.drawImage(images[FRAME_DIR + gemFile], layout.rarity.x, layout.rarity.y, layout.rarity.w, layout.rarity.h)
    }

    // 4) Name banner + name (hidden until round reveal).
    if (layout.banner && images[FRAME_DIR + layout.bannerFile]) {
      ctx.drawImage(images[FRAME_DIR + layout.bannerFile], layout.banner.x, layout.banner.y, layout.banner.w, layout.banner.h)
    }
    drawBannerText(ctx, revealed ? card.name : '？', layout.name, revealed)

    // 5) Cost crystal + number or '?'.
    if (images[FRAME_DIR + 'gem-cost.webp']) {
      ctx.drawImage(images[FRAME_DIR + 'gem-cost.webp'], layout.cost.x, layout.cost.y, layout.cost.w, layout.cost.h)
    }
    var showCost = !!hints.cost || revealed
    drawGemValue(ctx, showCost ? String(card.cost) : '?', layout.cost)

    // 6) Attack gem (minions and weapons only).
    if (layout.attack) {
      if (images[FRAME_DIR + layout.attack.file]) {
        ctx.drawImage(images[FRAME_DIR + layout.attack.file], layout.attack.x, layout.attack.y, layout.attack.w, layout.attack.h)
      }
      var showAttack = (!!hints.attack || revealed) && typeof card.attack === 'number'
      drawGemValue(ctx, showAttack ? String(card.attack) : '?', layout.attack)
    }

    // 7) Health / durability gem.
    if (layout.health) {
      if (images[FRAME_DIR + layout.health.file]) {
        ctx.drawImage(images[FRAME_DIR + layout.health.file], layout.health.x, layout.health.y, layout.health.w, layout.health.h)
      }
      var showHealth = (!!hints.health || revealed) && typeof card.health === 'number'
      drawGemValue(ctx, showHealth ? String(card.health) : '?', layout.health)
    }

    // 8) Card text box content last, matching the in-game layer order.
    drawBodyText(ctx, layout.body, q, card, revealed, hints)
  }

  /**
   * Render the original-art card frame on the left rail.
   * The real frame already encodes class palette, card type silhouette and rarity gem;
   * random hints are drawn in place: cost crystal, attack / health gems, art window, text box.
   */
  function renderCardFrame() {
    var q = state.question
    if (!q) return
    var card = q.target
    var group = q.group
    var revealed = state.phase === 'revealed'
    var hints = q.hintsRevealed || {}
    var classCode = frameClassOf(card, group)
    var type = card.type
    var rarity = card.rarity || 'COMMON'
    var typeLower = String(type).toLowerCase()
    var rarityName = RARITY_CN[rarity] || rarity

    var showCost = !!hints.cost || revealed
    var showArt = (!!hints.art || revealed) && !!card.art
    var showAttack = (!!hints.attack || revealed) && typeof card.attack === 'number'
    var showHealth = (!!hints.health || revealed) && typeof card.health === 'number'

    var el = state.dom.cardFrame
    el.className = 'card-frame-sim' + (revealed ? ' is-revealed' : '')
    el.setAttribute('aria-label', '模拟卡图框：' + group.clue + '，稀有度' + rarityName + (revealed ? '，已揭晓' : ''))
    el.dataset.type = type
    el.dataset.frameClass = classCode
    el.dataset.rarity = rarity
    el.dataset.hintsRevealed = Object.keys(hints).join(',')
    el.dataset.costShown = showCost ? '1' : '0'
    el.dataset.artShown = showArt ? '1' : '0'
    el.dataset.attackShown = showAttack ? '1' : '0'
    el.dataset.healthShown = showHealth ? '1' : '0'
    el.dataset.drawn = '0'

    var poolRevealed = !!hints.pool
    if (poolRevealed) {
      state.dom.framePoolNote.textContent = '卡池提示：' + getPoolLabel(card)
      state.dom.framePoolNote.classList.remove('hidden')
    } else {
      state.dom.framePoolNote.classList.add('hidden')
    }

    state.dom.frameCaption.textContent = group.clue + ' · ' + rarityName

    var canvas = state.dom.cardFrameCanvas
    if (!canvas || !canvas.getContext) return
    var ctx = canvas.getContext('2d')
    if (!ctx) return

    var layout = CARD_LAYOUTS[type] || CARD_LAYOUTS.MINION
    var view = FRAME_VIEWS[type] || FRAME_VIEWS.MINION
    if (canvas.width !== view.w || canvas.height !== view.h) {
      canvas.width = view.w
      canvas.height = view.h
    }
    canvas.style.aspectRatio = view.w + ' / ' + view.h
    var files = [
      FRAME_DIR + 'frame-' + typeLower + '-' + String(classCode).toLowerCase() + '.webp',
      FRAME_DIR + 'gem-cost.webp',
      FRAME_DIR + 'rarity-' + layout.rarityFileType + '-' + String(rarity).toLowerCase() + '.webp',
    ]
    if (layout.bannerFile) files.push(FRAME_DIR + layout.bannerFile)
    if (layout.attack) files.push(FRAME_DIR + layout.attack.file)
    if (layout.health) files.push(FRAME_DIR + layout.health.file)

    q.renderToken = (q.renderToken || 0) + 1
    var token = q.renderToken
    var images = {}
    var remaining = files.length
    var failed = false
    var drawAndMark = function () {
      drawCardFrame(ctx, q, revealed, classCode, type, rarity, hints, images)
      el.dataset.drawn = '1'
    }
    var finish = function (error) {
      if (failed) return
      if (error) {
        failed = true
        return
      }
      var artInfo = (showArt && card.art) ? cardArtInfo(card) : null
      if (!artInfo) {
        drawAndMark()
        return
      }
      // Card art is optional: a missing/blocked artwork falls back to the placeholder instead of blocking the frame.
      loadFrameImage(artInfo.src, function (artError, artImg) {
        if (state.question !== q || q.renderToken !== token) return
        if (!artError && artImg) images[artInfo.src] = artImg
        drawAndMark()
      })
    }
    if (!remaining) {
      finish(null)
      return
    }
    for (var fi = 0; fi < files.length; fi++) {
      (function (src) {
        loadFrameImage(src, function (err, img) {
          if (state.question !== q || q.renderToken !== token) return
          if (err) {
            finish(err)
            return
          }
          images[src] = img
          remaining -= 1
          if (remaining === 0) finish(null)
        })
      })(files[fi])
    }
  }

  function renderRound() {
    var q = state.question
    state.dom.roundBadge.textContent = '第 ' + state.roundNumber + ' 题'
    setStatus(q.artMode ? '猜卡面模式：仅看卡框与卡图猜名称' : '已额外提供 1 条线索，从 10 个名称中选出正确卡牌')
    state.dom.revealPanel.classList.add('hidden')
    state.dom.earnedNote.textContent = ''

    renderCardFrame()

    state.dom.optionsGrid.innerHTML = ''
    q.options.forEach(function (card, index) {
      state.dom.optionsGrid.appendChild(createOptionButton(card, index))
    })

    renderClues()
    updateHintButton()
    updateStats()
  }

  function makePills(items) {
    var pills = document.createElement('div')
    pills.className = 'clue-pills'
    items.forEach(function (text) {
      var pill = document.createElement('span')
      pill.className = 'clue-pill'
      pill.textContent = text
      pills.appendChild(pill)
    })
    return pills
  }

  function buildClueBody(index, q) {
    var card = q.target
    var revealed = state.phase === 'revealed'
    var body = document.createElement('div')
    body.className = 'clue-body'

    if (index === 0) {
      var frameRarity = RARITY_CN[q.target.rarity] || q.target.rarity
      var main = document.createElement('span')
      main.className = 'clue-main'
      main.textContent = q.group.clue + ' · ' + frameRarity
      body.appendChild(main)
      return body
    }

    var type = q.hintQueue[index - 1]

    if (type === 'cost') {
      body.appendChild(makePills(['消耗 ' + card.cost]))
      return body
    }

    if (type === 'attack') {
      body.appendChild(makePills(['攻击 ' + card.attack]))
      return body
    }

    if (type === 'health') {
      var healthLabel = card.type === 'MINION' ? '血量' : '耐久'
      body.appendChild(makePills([healthLabel + ' ' + card.health]))
      return body
    }

    if (type === 'art') {
      var artWrap = document.createElement('div')
      artWrap.className = 'art-clue'
      var artInfo = cardArtInfo(card)
      if (artInfo) {
        var artSprite = document.createElement('div')
        artSprite.className = 'art-sprite'
        artSprite.setAttribute('role', 'img')
        artSprite.setAttribute('aria-label', '卡面图案线索')
        applySpriteArt(artSprite, artInfo)
        artWrap.appendChild(artSprite)
      } else {
        var noArt = document.createElement('div')
        noArt.className = 'locked-hint'
        noArt.textContent = '无卡面图案'
        artWrap.appendChild(noArt)
      }
      body.appendChild(artWrap)
      return body
    }

    if (type === 'text') {
      if (revealed) {
        var fullQuote = document.createElement('p')
        fullQuote.className = 'clue-quote'
        fullQuote.textContent = normalizeText(card.text) || '（这张牌没有卡面表述）'
        body.appendChild(fullQuote)
        return body
      }
      if (q.textHintMode === 'keywords' && q.textHintKeywords.length) {
        body.appendChild(makePills(q.textHintKeywords.map(function (kw) { return '关键词：' + kw })))
        return body
      }
      var maskedQuote = document.createElement('p')
      maskedQuote.className = 'clue-quote masked'
      maskedQuote.textContent = q.textHintMasked || '（这张牌没有卡面表述）'
      body.appendChild(maskedQuote)
      return body
    }

    // Pool hint stays outside the card face (no card-face position for format).
    body.appendChild(makePills([getPoolLabel(card)]))
    return body
  }

  function renderClues() {
    var q = state.question
    if (!q) return
    var highlight = q.lastUnlocked
    q.lastUnlocked = -1
    var list = state.dom.clueList
    list.innerHTML = ''

    for (var i = 0; i < q.maxClues; i++) {
      var unlocked = i < q.cluesUnlocked
      var hintType = i === 0 ? null : q.hintQueue[i - 1]
      var item = document.createElement('li')
      item.className = 'clue-item' + (unlocked ? '' : ' locked') + (i === highlight ? ' just-unlocked' : '')
      if (unlocked && hintType) item.dataset.hintType = hintType

      var title = document.createElement('div')
      title.className = 'clue-title'
      var titleText = document.createElement('span')
      titleText.textContent = i === 0
        ? '卡图框'
        : (unlocked ? hintTitle(q, hintType) : '未解锁')
      title.appendChild(titleText)
      if (!unlocked) {
        var lock = document.createElement('span')
        lock.className = 'clue-lock'
        lock.textContent = '？'
        title.appendChild(lock)
      }
      item.appendChild(title)

      if (unlocked) item.appendChild(buildClueBody(i, q))
      list.appendChild(item)
    }
  }

  function showReveal() {
    var q = state.question
    var card = q.target
    state.dom.revealTag.textContent = q.group.clue + ' · 费用 ' + card.cost
    state.dom.revealName.textContent = card.name
    state.dom.revealMeta.textContent = buildMetaLine(card)
    state.dom.revealText.textContent = normalizeText(card.text) || '（没有卡牌文本）'
    state.dom.revealFlavor.textContent = normalizeText(card.flavor) || '（没有背景故事）'
    if (state.dom.cardAccuracy) {
      var accuracy = getCardAccuracy(card.name)
      state.dom.cardAccuracy.textContent = accuracy.total
        ? '该卡牌猜测正确率（本机）：' + accuracy.rate + '%（答对 ' + accuracy.correct + ' / 共 ' + accuracy.total + ' 次）'
        : '该卡牌猜测正确率（本机）：暂无数据'
    }
    var artInfo = cardArtInfo(card)
    if (artInfo) {
      applySpriteArt(state.dom.revealArt, artInfo)
      state.dom.revealArt.setAttribute('aria-label', card.name + ' 卡图')
      state.dom.revealArt.style.display = ''
    } else {
      state.dom.revealArt.style.backgroundImage = ''
      state.dom.revealArt.setAttribute('aria-label', '')
      state.dom.revealArt.style.display = 'none'
    }
    state.dom.revealPanel.classList.remove('hidden')
  }

  /* ---------- Round flow ---------- */

  function startRound() {
    var artMode = !!state.settings.artMode
    var target
    var options
    var group
    var selection
    var hintQueue
    if (artMode) {
      var artRound = buildArtModeRound()
      if (!artRound) {
        state.dom.statusText.textContent = '当前筛选下没有可用卡图'
        return
      }
      target = artRound.target
      options = artRound.options
      group = { key: 'ARTMODE', clue: '猜卡面', type: target.type, classCode: 'ANY', classLabel: '' }
      selection = { pool: options, rarityLocked: false }
      // Only the default frame and the artwork clue are provided; artwork is visible immediately.
      hintQueue = ['art']
    } else {
      var groups = eligibleGroups()
      if (!groups.length) {
        state.settings.types = VALID_TYPES.slice()
        saveSettings()
        syncSettingsUI()
        groups = eligibleGroups()
      }
      if (!groups.length) return
      group = groups[Math.floor(Math.random() * groups.length)]
      selection = pickPool(group)
      var pool = selection.pool
      target = pool[Math.floor(Math.random() * pool.length)]
      var distractors = shuffle(pool.filter(function (card) {
        return card.name !== target.name
      }))
      var usedNames = {}
      usedNames[target.name] = true
      var picked = []
      for (var di = 0; di < distractors.length && picked.length < OPTION_COUNT - 1; di++) {
        var dcard = distractors[di]
        if (usedNames[dcard.name]) continue
        usedNames[dcard.name] = true
        picked.push(dcard)
      }
      options = shuffle([target].concat(picked))
      var includePoolHint = state.settings.cardPool === 'all'
      hintQueue = shuffle(buildHintBag(target, includePoolHint))
      // Card art is always the final clue.
      var artIndex = hintQueue.indexOf('art')
      if (artIndex >= 0 && artIndex !== hintQueue.length - 1) {
        hintQueue.splice(artIndex, 1)
        hintQueue.push('art')
      }
    }
    state.roundNumber += 1

    var cleanText = normalizeText(target.text)
    var keywords = getKeywords(target)
    var textHintMode = 'quote'
    var textHintKeywords = []
    var textHintMasked = ''
    if (cleanText || keywords.length) {
      if (cleanText && keywords.length) {
        textHintMode = Math.random() < 0.5 ? 'keywords' : 'quote'
      } else if (keywords.length) {
        textHintMode = 'keywords'
      }
      if (textHintMode === 'keywords') textHintKeywords = keywords
      else textHintMasked = maskText(cleanText, 0.42)
    }

    // Default rule: every round starts with one extra random clue already revealed (frame clue + 1 hint).
    // In art mode this single initial hint is the artwork itself.
    var initialHint = hintQueue.length ? hintQueue[0] : null
    var initialHints = {}
    if (initialHint) initialHints[initialHint] = true

    state.question = {
      target: target,
      group: group,
      options: options,
      artMode: artMode,
      wrongIds: {},
      cluesUnlocked: initialHint ? 2 : 1,
      manualHints: 0,
      wrongCount: 0,
      rarityLocked: selection.rarityLocked,
      answerIndex: options.indexOf(target),
      lastUnlocked: -1,
      hintQueue: hintQueue,
      hintCursor: initialHint ? 1 : 0,
      maxClues: 1 + hintQueue.length,
      hintsRevealed: initialHints,
      textHintMode: textHintMode,
      textHintKeywords: textHintKeywords,
      textHintMasked: textHintMasked,
    }
    state.phase = 'playing'
    renderRound()
  }

  function handleGuess(index) {
    var q = state.question
    if (!q || state.phase !== 'playing') return
    var card = q.options[index]
    if (!card || q.wrongIds[card.id]) return
    if (card.id === q.target.id) resolveCorrect(index)
    else resolveWrong(index, card)
  }

  function resolveWrong(index, card) {
    var q = state.question
    q.wrongIds[card.id] = true
    q.wrongCount += 1
    state.combo = 0
    state.wrongClicks += 1
    recordGuess(q, false)
    updateStats()

    var buttons = state.dom.optionsGrid.querySelectorAll('.option-btn')
    var btn = buttons[index]
    if (btn) {
      btn.classList.add('wrong')
      btn.disabled = true
      btn.setAttribute('aria-disabled', 'true')
    }

    var addedHint = unlockNextHint(q)
    if (addedHint) {
      renderCardFrame()
      state.dom.statusText.textContent = '回答错误，已解锁' + hintTitle(q, addedHint) + '并嵌入卡图框'
    } else {
      state.dom.statusText.textContent = '回答错误，继续试试'
    }
    renderClues()
    updateHintButton()

  }

  function handleHint() {
    var q = state.question
    if (!q || state.phase !== 'playing' || q.cluesUnlocked >= q.maxClues) return
    q.manualHints += 1
    var addedHint = unlockNextHint(q)
    renderCardFrame()
    renderClues()
    updateHintButton()
    state.dom.statusText.textContent = addedHint
      ? '已主动揭示' + hintTitle(q, addedHint) + '并嵌入卡图框（会降低本题得分）'
      : '线索已全部解锁'
  }

  function resolveCorrect(index) {
    var q = state.question
    if (!q || state.phase !== 'playing') return
    state.phase = 'revealed'

    var comboBefore = state.combo
    var comboMultiplier = 1 + Math.min(comboBefore, 10) * 0.1
    var raw = Math.max(20, 100 - q.wrongCount * 15 - q.manualHints * 15)
    var earned = Math.max(10, Math.round(raw * comboMultiplier))

    state.score += earned
    state.combo = comboBefore + 1
    state.bestCombo = Math.max(state.bestCombo, state.combo)
    state.roundsPlayed += 1
    state.roundsCorrect += 1
    state.clueTotal += q.cluesUnlocked
    state.correctClicks += 1
    recordGuess(q, true)
    updateStats()

    var buttons = state.dom.optionsGrid.querySelectorAll('.option-btn')
    eachNode(buttons, function (b, i) {
      b.disabled = true
      b.setAttribute('aria-disabled', 'true')
      if (i === index) b.classList.add('correct')
      else if (!b.classList.contains('wrong')) b.classList.add('dimmed')
    })

    revealAllHints(q)
    renderCardFrame()
    renderClues()
    updateHintButton()
    state.dom.statusText.textContent = '回答正确！'
    var notes = ['本题 +' + earned + ' 分']
    if (comboBefore > 0) notes.push('连击加成 ×' + comboMultiplier.toFixed(1))
    if (state.combo > 1) notes.push('当前 ' + state.combo + ' 连击')
    state.dom.earnedNote.textContent = notes.join(' · ')
    showReveal()

    state.dom.nextBtn.focus({ preventScroll: true })
  }

  function handleNext() {
    if (state.phase !== 'revealed') return
    startRound()
  }

  /* ---------- Settings interactions ---------- */

  function handlePoolChange(pool) {
    if (!CARD_POOLS[pool] || state.settings.cardPool === pool) return
    state.settings.cardPool = pool
    saveSettings()
    syncSettingsUI()
    state.dom.statusText.textContent = '卡池已切换为「' + CARD_POOLS[pool].label + '」，下一题生效'
  }

  function handleTypeToggle(type) {
    if (VALID_TYPES.indexOf(type) < 0) return
    var selected = state.settings.types.slice()
    var position = selected.indexOf(type)
    if (position >= 0) {
      if (selected.length === 1) {
        state.dom.statusText.textContent = '至少保留一种卡牌类型'
        return
      }
      selected.splice(position, 1)
    } else {
      selected.push(type)
    }
    state.settings.types = selected
    saveSettings()
    syncSettingsUI()
  }

  function handleArtModeToggle(enabled) {
    state.settings.artMode = !!enabled
    saveSettings()
    syncSettingsUI()
    state.dom.statusText.textContent = state.settings.artMode
      ? '猜卡面模式已开启：仅显示卡框与卡图，选项随机，下一题生效'
      : '猜卡面模式已关闭：下一题恢复线索猜卡'
  }

  /* ---------- Wiring ---------- */

  function cacheDom() {
    var dom = state.dom
    dom.scoreValue = document.getElementById('scoreValue')
    dom.comboValue = document.getElementById('comboValue')
    dom.accuracyValue = document.getElementById('accuracyValue')
    dom.bestComboValue = document.getElementById('bestComboValue')
    dom.avgCluesValue = document.getElementById('avgCluesValue')
    dom.roundBadge = document.getElementById('roundBadge')
    dom.statusText = document.getElementById('statusText')
    dom.cardFrame = document.getElementById('cardFrame')
    dom.cardFrameCanvas = document.getElementById('cardFrameCanvas')
    dom.frameCaption = document.getElementById('frameCaption')
    dom.framePoolNote = document.getElementById('framePoolNote')
    dom.optionsGrid = document.getElementById('optionsGrid')
    dom.hintBtn = document.getElementById('hintBtn')
    dom.hintBtnText = document.getElementById('hintBtnText')
    dom.revealPanel = document.getElementById('revealPanel')
    dom.revealArt = document.getElementById('revealArt')
    dom.revealTag = document.getElementById('revealTag')
    dom.revealName = document.getElementById('revealName')
    dom.revealMeta = document.getElementById('revealMeta')
    dom.revealText = document.getElementById('revealText')
    dom.revealFlavor = document.getElementById('revealFlavor')
    dom.earnedNote = document.getElementById('earnedNote')
    dom.nextBtn = document.getElementById('nextBtn')
    dom.clueList = document.getElementById('clueList')
    dom.poolGroup = document.getElementById('poolGroup')
    dom.typeFilterGroup = document.getElementById('typeFilterGroup')
    dom.artModeRow = document.querySelector('.art-mode-row')
    dom.artModeToggle = document.getElementById('artModeToggle')
    dom.artModeToggleText = document.getElementById('artModeToggleText')
    dom.layout = document.querySelector('.layout')
    dom.statsPage = document.getElementById('statsPage')
    dom.statsBtn = document.getElementById('statsBtn')
    dom.statsBackBtn = document.getElementById('statsBackBtn')
    dom.statsTotal = document.getElementById('statsTotal')
    dom.statsSummary = document.getElementById('statsSummary')
    dom.statsByMode = document.getElementById('statsByMode')
    dom.statsByType = document.getElementById('statsByType')
    dom.statsByClass = document.getElementById('statsByClass')
    dom.cardAccuracy = document.getElementById('cardAccuracy')
    dom.longPressTip = document.getElementById('longPressTip')
    dom.longPressTipBackdrop = document.getElementById('longPressTipBackdrop')
    dom.longPressTipClose = document.getElementById('longPressTipClose')
  }

  function bindEvents() {
    state.dom.hintBtn.addEventListener('click', handleHint)
    state.dom.nextBtn.addEventListener('click', handleNext)

    state.dom.poolGroup.addEventListener('click', function (event) {
      var btn = closestEl(event.target, 'button[data-pool]')
      if (btn) handlePoolChange(btn.getAttribute('data-pool'))
    })

    state.dom.typeFilterGroup.addEventListener('click', function (event) {
      var btn = closestEl(event.target, 'button[data-type]')
      if (btn) handleTypeToggle(btn.getAttribute('data-type'))
    })

    if (state.dom.artModeToggle) {
      state.dom.artModeToggle.addEventListener('change', function (event) {
        handleArtModeToggle(event.target.checked)
      })
    }

    if (state.dom.statsBtn) state.dom.statsBtn.addEventListener('click', openStatsPage)
    if (state.dom.statsBackBtn) state.dom.statsBackBtn.addEventListener('click', closeStatsPage)
    if (state.dom.longPressTipClose) state.dom.longPressTipClose.addEventListener('click', closeLongPressTip)
    if (state.dom.longPressTipBackdrop) state.dom.longPressTipBackdrop.addEventListener('click', closeLongPressTip)

    state.dom.statusText.addEventListener('click', function () {
      if (state.phase !== 'error') return
      state.phase = 'loading'
      loadRetryCount = 0
      setStatus('正在载入卡牌数据…')
      loadCardsData()
    })


    document.addEventListener('keydown', function (event) {
      if (state.dom.longPressTip && !state.dom.longPressTip.classList.contains('hidden')) {
        if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          closeLongPressTip()
        }
        return
      }
      if (state.dom.statsPage && !state.dom.statsPage.classList.contains('hidden')) {
        if (event.key === 'Escape') closeStatsPage()
        return
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return
      var tag = event.target && event.target.tagName ? event.target.tagName : ''
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (event.key !== 'Enter') return
      }

      if (state.phase === 'revealed') {
        if (event.key === 'Enter' || event.key === ' ') {
          if (event.target === state.dom.nextBtn) return
          event.preventDefault()
          handleNext()
        }
        return
      }
      if (state.phase !== 'playing') return

      if (event.key === 'h' || event.key === 'H') {
        event.preventDefault()
        handleHint()
        return
      }
      if (/^[1-9]$/.test(event.key)) {
        var idx = Number(event.key) - 1
        if (state.question && idx < state.question.options.length) handleGuess(idx)
      } else if (event.key === '0') {
        handleGuess(9)
      }
    })
  }

  function setStatus(text, retryable) {
    var el = state.dom.statusText
    if (!el) return
    el.textContent = text
    toggleClass(el, 'retryable', !!retryable)
  }

  function onDataLoaded(data) {
    var cards = Array.isArray(data && data.cards) ? data.cards : []
    state.cards = cards
    var sets = data && data.meta && Array.isArray(data.meta.standardSets) ? data.meta.standardSets : []
    sets.forEach(function (item) {
      if (item && item.code) {
        state.setNames[item.code] = item.name
        state.standardSets[item.code] = true
      }
    })
    state.groupsByPool = {
      all: buildGroups(cards),
      standard: buildGroups(cards.filter(function (card) { return !!state.standardSets[card.set] })),
      wild: buildGroups(cards.filter(function (card) { return !state.standardSets[card.set] })),
    }
    state.groups = state.groupsByPool.all
    if (!state.groups.length) throw new Error('没有可用的出题分组')

    startRound()
  }

  function onLoadError(error) {
    state.phase = 'error'
    var message = error && error.message ? error.message : String(error)
    setStatus('载入失败: ' + message + '（点击重试）', true)
    if (state.dom.frameCaption) state.dom.frameCaption.textContent = '载入失败'
    if (state.dom.optionsGrid) state.dom.optionsGrid.innerHTML = ''
  }

  var loadRetryCount = 0

  /** Card data is bundled into the module at build time; production CSP disallows network requests. */
  function loadCardsData() {
    try {
      onDataLoaded(cardsData)
    } catch (error) {
      onLoadError(error)
    }
  }

  function init() {
    try {
      cacheDom()
      loadSettings()
      loadRecords()
      syncSettingsUI()
      bindEvents()
    } catch (error) {
      try {
        cacheDom()
        if (state.dom.statusText) state.dom.statusText.textContent = '初始化失败: ' + (error && error.message ? error.message : error)
        if (state.dom.frameCaption) state.dom.frameCaption.textContent = '初始化失败'
      } catch (ignored) { /* ignore */ }
      return
    }

    loadCardsData()
    maybeShowLongPressTip()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
