/**
 * AndroFlash: ROM Flasher & Root Simulator (4PDA Edition)
 * Huge Content Expansion: KernelSU, OrangeFox, Custom Kernels, 6 Distinct OSes, ViPER4Android, LSPosed & Gaming 120 FPS.
 */

// --- Audio Synthesizer (Realistic Haptic & Chimes via Web Audio API) ---
class SoundManager {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }
  beep(freq = 600, duration = 0.08, type = 'sine', gainVal = 0.1) {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }
  click() {
    this.beep(320, 0.018, 'sine', 0.08);
  }
  bootChime() {
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [261.63, 329.63, 392.00, 523.25];
      notes.forEach((freq, idx) => {
        setTimeout(() => this.beep(freq, 0.28, 'sine', 0.12), idx * 110);
      });
    } catch (e) {}
  }
  fastbootTone() {
    this.beep(440, 0.06, 'sawtooth', 0.08);
    setTimeout(() => this.beep(880, 0.1, 'sine', 0.1), 70);
  }
  swipeTone() {
    this.beep(520, 0.1, 'sine', 0.12);
    setTimeout(() => this.beep(784, 0.18, 'sine', 0.12), 100);
  }
  errorTone() {
    this.beep(180, 0.2, 'sawtooth', 0.18);
    setTimeout(() => this.beep(130, 0.28, 'sawtooth', 0.18), 120);
  }
  vibrate(ms = 30) {
    if (window.AndroidInterface && window.AndroidInterface.vibrate) {
      window.AndroidInterface.vibrate(ms);
    } else if (navigator.vibrate) {
      navigator.vibrate(ms);
    }
  }
}

const sounds = new SoundManager();

// --- Complete Global Simulation State ---
const SAVE_KEY = 'romflasher_save_v2';

function createDefaultState() {
  return {
    model: 'Poco X3 Pro (vayu)',
    serial: 'e7c8491a',
    battery: 98,
    brightness: 90,
    usbConnected: true,
    bootloaderUnlocked: false,
    oemUnlocking: false,
    vbmetaDisabled: false,
    adbSideloadActive: false,
    activeSlot: 'a',
    recoveryLog: '',
    backups: [],
    batteryVoltage: 4180,
    thermalThrottled: false,
    activeAppId: null,

    // Recovery: Stock Mi Recovery 5.0 by default (NO TWRP preinstalled!)
    recoveryType: 'stock', // 'stock' | 'twrp' | 'orangefox'
    recoveryInstalled: false,

    // Kernel & Root Architecture
    kernel: 'stock', // 'stock' | 'ngk_ksu' | 'stormbreaker'
    kernelVersion: 'Linux 4.14.336-stock',
    ksuWorking: false,
    ksuSuperuserApps: new Set(['termux']),
    ksuUnmountRoot: new Set(['bank']),
    magiskInstalled: false,
    magiskZygisk: false,

    // Active Modules
    modules: new Set(),

    // ROM & System
    rom: 'stock', // 'stock' | 'pixel' | 'lineage' | 'crdroid' | 'evolution' | 'kali' | null
    romCleanInstalled: true,
    screenState: 'OS', // 'OFF' | 'FASTBOOT' | 'BOOTING' | 'CRASHDUMP' | 'RECOVERY' | 'OS'
    isLocked: false,
    aodEnabled: true,

    // Display & Performance
    displayRefreshRate: 120,
    antutuScore: 0,
    developerUnlocked: false,
    buildTapCount: 0,
    selinuxMode: 'enforcing',
    usbDebugging: true,
    perfProfile: 'balanced',
    privateDns: 'dns.adguard.com',
    darkMode: true,
    displayColorMode: 'dci_p3',
    forcePeakRefreshRate: false,
    dpiScale: 392,
    animationScale: '1.0x',
    forceMsaa: false,
    netWifi: true,
    netSim: true,
    netHotspot: false,
    fpsOverlay: true,

    // Modder Career & 4PDA Community
    modderReputation: 0,
    modderRank: 'Новичок 4PDA',
    solvedForumThreads: new Set(),
    solvedOrders: new Set(),
    completedClientOrders: 0,
    activeClientOrder: null,

    // Hardware Overclocking (FKM)
    cpuFreq: 2.96,
    gpuFreq: 675,
    cpuGovernor: 'schedutil',
    zramSize: 3,
    thermalProfile: 'stock',
    cpuTemp: 34.2,

    // Virtual Filesystem & build.prop
    buildProp: {
      'ro.product.brand': 'POCO',
      'ro.product.model': 'Poco X3 Pro',
      'ro.product.device': 'vayu',
      'ro.build.version.release': '14',
      'ro.build.display.id': 'UQ1A.240205.002.A1',
      'debug.sf.fps': '120',
      'persist.sys.unlimited_gphotos': 'true'
    },

    // Downloads, Storage, Recents & Notifications
    pcDownloads: new Set(),
    phoneStorage: new Set(),
    recentApps: [],
    notifications: [
      { id: 1, title: 'Добро пожаловать в симулятор', msg: 'На телефоне заводская HyperOS и стоковое Mi Recovery. Откройте «ПК» сверху для Fastboot и 4PDA.', time: 'Сейчас' }
    ],

    // Quests
    quests: [
      { id: 'usb', title: 'Подключение к ПК', desc: 'Убедитесь, что USB кабель подключен к ПК', exp: 50, done: true },
      { id: 'unlock', title: 'Разблокировка загрузчика', desc: 'Перейдите в Fastboot и введите fastboot oem unlock', exp: 150, done: false },
      { id: 'recovery', title: 'Прошивка кастомного рекавери', desc: 'Прошейте TWRP или OrangeFox через Fastboot', exp: 200, done: false },
      { id: 'wipe', title: 'Очистка Format Data', desc: 'Сделайте Format Data в рекавери для избежания бутлупа', exp: 150, done: false },
      { id: 'flash_rom', title: 'Установка кастомной ОС', desc: 'Прошейте PixelOS, LineageOS, crDroid, Evolution X или Kali', exp: 300, done: false },
      { id: 'ksu_kernel', title: 'Установка ядра с KernelSU', desc: 'Прошейте NoGravityKernel или StormBreaker с поддержкой KSU', exp: 350, done: false },
      { id: 'ksu_root', title: 'Активация прав KernelSU', desc: 'Откройте KernelSU Manager и предоставьте root приложению Termux', exp: 250, done: false },
      { id: 'modules', title: 'Установка модулей', desc: 'Установите Play Integrity Fix, Shamiko, LSPosed или ViPER4Android', exp: 200, done: false },
      { id: 'bank', title: 'Обход банковских защит', desc: 'Изолируйте root через KernelSU или активируйте Play Integrity Fix', exp: 300, done: false },
      { id: 'fps120', title: 'Разгон PUBG до 120 FPS', desc: 'Запустите игровой тест на разогнанном ядре', exp: 400, done: false },
      { id: 'antutu_record', title: 'Рекорд AnTuTu (1,000,000+)', desc: 'Выбейте миллион очков на StormBreaker Kernel с оверклоком', exp: 500, done: false }
    ]
  };
}

let GameState = createDefaultState();

function saveGameState() {
  try {
    const serializable = {
      ...GameState,
      ksuSuperuserApps: Array.from(GameState.ksuSuperuserApps),
      ksuUnmountRoot: Array.from(GameState.ksuUnmountRoot),
      modules: Array.from(GameState.modules),
      solvedForumThreads: Array.from(GameState.solvedForumThreads),
      solvedOrders: Array.from(GameState.solvedOrders),
      pcDownloads: Array.from(GameState.pcDownloads),
      phoneStorage: Array.from(GameState.phoneStorage)
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(serializable));
  } catch (e) {}
}

function loadGameState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const def = createDefaultState();
    const mergedQuests = def.quests.map(dq => {
      const sq = Array.isArray(saved.quests) ? saved.quests.find(q => q.id === dq.id) : null;
      return sq ? { ...dq, done: !!sq.done } : dq;
    });
    GameState = {
      ...def,
      ...saved,
      ksuSuperuserApps: new Set(saved.ksuSuperuserApps || ['termux']),
      ksuUnmountRoot: new Set(saved.ksuUnmountRoot || ['bank']),
      modules: new Set(saved.modules || []),
      solvedForumThreads: new Set(saved.solvedForumThreads || []),
      solvedOrders: new Set(saved.solvedOrders || []),
      pcDownloads: new Set(saved.pcDownloads || []),
      phoneStorage: new Set(saved.phoneStorage || []),
      recentApps: Array.isArray(saved.recentApps) ? saved.recentApps : [],
      notifications: Array.isArray(saved.notifications) ? saved.notifications : def.notifications,
      backups: Array.isArray(saved.backups) ? saved.backups : [],
      quests: mergedQuests
    };
    GameState.activeAppId = null;
    GameState.adbSideloadActive = false;
    if (GameState.screenState === 'BOOTING') GameState.screenState = 'OS';
  } catch (e) {
    GameState = createDefaultState();
  }
}

const FILE_SIZES_MB = {
  'twrp_3.7.0.img': 64,
  'orangefox_R11.1.img': 78,
  'PixelOS_vayu_A14.zip': 1884,
  'LineageOS_21_official.zip': 1146,
  'crDroid_v10_gaming.zip': 1515,
  'EvolutionX_8.5_vayu.zip': 2099,
  'Kali_NetHunter_vayu.zip': 2713,
  'HyperOS_Stock_Fastboot.tgz': 5529,
  'NGK_KernelSU_v5.2.zip': 24,
  'StormBreaker_KernelSU_v9.zip': 26,
  'KernelSU_Manager.apk': 12,
  'Magisk_v27.0.zip': 14,
  'PlayIntegrityFix_v16.zip': 2,
  'Shamiko_v1.0.1.zip': 3,
  'ViPER4Android_FX.zip': 9,
  'LSPosed_v1.9.2.zip': 4,
  'Game_120FPS_Unlocker.zip': 1
};

function formatFileSize(filename) {
  const mb = FILE_SIZES_MB[filename] ?? 16;
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} ГБ` : `${mb} МБ`;
}

function getPlayIntegrityVerdicts() {
  const hasKsu = !!GameState.ksuWorking;
  const hasMagisk = !!GameState.magiskInstalled;
  const rootConflict = hasKsu && hasMagisk;
  const hasRoot = hasKsu || hasMagisk;
  const hiddenByKsu = hasKsu && GameState.ksuUnmountRoot.has('bank') && !hasMagisk;
  const hasPif = GameState.modules.has('PlayIntegrityFix');
  const hasShamiko = GameState.modules.has('Shamiko');

  const basic = !rootConflict;
  const device = !rootConflict && (
    (!GameState.bootloaderUnlocked && !hasRoot) ||
    hiddenByKsu ||
    (hasPif && (!hasRoot || hasShamiko || hasKsu))
  );
  const strong = !GameState.bootloaderUnlocked && !hasRoot;
  return { basic, device, strong, rootConflict, hasRoot, hiddenByKsu, hasPif };
}

function applyAnimationScale() {
  const map = { '0.5x': '0.5', '1.0x': '1', 'Без анимаций': '0.01' };
  document.documentElement.style.setProperty('--anim-mult', map[GameState.animationScale] || '1');
}

function resetGameProgress() {
  localStorage.removeItem(SAVE_KEY);
  GameState = createDefaultState();
  saveGameState();
  closeFullscreenApp(true);
  if (UI.pcOverlay) UI.pcOverlay.classList.remove('active');
  document.querySelectorAll('.btn-download').forEach(btn => {
    btn.textContent = 'Скачать';
    btn.classList.remove('downloaded');
  });
  renderQuests();
  updatePcStatusUI();
  setScreenState('OS');
  showToast('Сброс выполнен', 'Устройство возвращено к заводской HyperOS со стоковым Mi Recovery.', 'info');
}

// --- Native In-Phone Notifications & Dialogs (No ugly browser alert/confirm) ---
let toastTimer = null;
function showToast(title, msg, type = 'info') {
  const toast = document.getElementById('sys-toast');
  const tTitle = document.getElementById('sys-toast-title');
  const tMsg = document.getElementById('sys-toast-msg');
  if (!toast || !tTitle || !tMsg) return;

  tTitle.textContent = title;
  tMsg.textContent = msg;
  toast.className = `sys-toast visible ${type}`;

  const nowStr = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  GameState.notifications.unshift({ id: Date.now(), title, msg, time: nowStr });
  if (GameState.notifications.length > 12) GameState.notifications.length = 12;
  renderNotificationsList();
  saveGameState();

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3400);
}

function showDialog({ title = 'Система', msg = '', confirmText = 'ОК', cancelText = null, danger = false, onConfirm = null }) {
  const backdrop = document.getElementById('sys-dialog-backdrop');
  const dTitle = document.getElementById('sys-dialog-title');
  const dMsg = document.getElementById('sys-dialog-msg');
  const btnOk = document.getElementById('sys-dialog-confirm');
  const btnCancel = document.getElementById('sys-dialog-cancel');
  if (!backdrop) return;

  dTitle.textContent = title;
  dMsg.textContent = msg;
  btnOk.textContent = confirmText;
  btnOk.className = `sys-dialog-btn confirm${danger ? ' danger' : ''}`;
  if (cancelText) {
    btnCancel.style.display = '';
    btnCancel.textContent = cancelText;
  } else {
    btnCancel.style.display = 'none';
  }

  backdrop.classList.add('active');
  btnCancel.onclick = () => {
    sounds.click();
    backdrop.classList.remove('active');
  };
  btnOk.onclick = () => {
    sounds.click();
    backdrop.classList.remove('active');
    if (onConfirm) onConfirm();
  };
}

// --- DOM References ---
const UI = {
  screens: {
    OFF: document.getElementById('screen-off'),
    FASTBOOT: document.getElementById('screen-fastboot'),
    BOOTING: document.getElementById('screen-booting'),
    CRASHDUMP: document.getElementById('screen-crashdump'),
    RECOVERY: document.getElementById('screen-recovery'),
    OS: document.getElementById('screen-os')
  },

  // Edge Hardware Controls
  hwPower: document.getElementById('btn-hw-power'),
  hwVolUp: document.getElementById('btn-hw-volup'),
  hwVolDown: document.getElementById('btn-hw-voldown'),

  // Floating PC HUD
  hudPcToggle: document.getElementById('hud-pc-toggle'),
  hudUsbDot: document.getElementById('hud-usb-dot'),
  pcOverlay: document.getElementById('pc-overlay'),
  btnClosePc: document.getElementById('btn-close-pc'),
  pcTabs: document.querySelectorAll('.pc-tab-btn'),
  pcViews: {
    terminal: document.getElementById('tab-terminal'),
    forum: document.getElementById('tab-forum'),
    kernels: document.getElementById('tab-kernels'),
    modules: document.getElementById('tab-modules'),
    miflash: document.getElementById('tab-miflash'),
    quests: document.getElementById('tab-quests')
  },

  // Fastboot
  fbDeviceState: document.getElementById('fb-device-state'),

  // Booting
  bootUnlockedIcon: document.getElementById('boot-unlocked-icon'),
  bootAnimCenter: document.getElementById('boot-anim-center'),

  // Recovery (TWRP / OrangeFox)
  screenRecovery: document.getElementById('screen-recovery'),
  recBrandTitle: document.getElementById('rec-brand-title'),
  recClock: document.getElementById('rec-clock'),
  recPages: {
    main: document.getElementById('rec-page-main'),
    install: document.getElementById('rec-page-install'),
    confirm: document.getElementById('rec-page-confirm'),
    console: document.getElementById('rec-page-console'),
    wipe: document.getElementById('rec-page-wipe'),
    backup: document.getElementById('rec-page-backup'),
    restore: document.getElementById('rec-page-restore'),
    mount: document.getElementById('rec-page-mount'),
    settings: document.getElementById('rec-page-settings'),
    advanced: document.getElementById('rec-page-advanced'),
    reboot: document.getElementById('rec-page-reboot')
  },
  recFileTree: document.getElementById('rec-file-tree'),
  confirmTargetName: document.getElementById('confirm-target-name'),
  confirmFileTitle: document.getElementById('confirm-file-title'),
  recSliderHandle: document.getElementById('rec-slider-handle'),
  recLogConsole: document.getElementById('rec-log-console'),
  btnRecRebootSystem: document.getElementById('btn-rec-reboot-system'),
  btnShowFormatData: document.getElementById('btn-show-format-data'),
  formatDataDialog: document.getElementById('format-data-dialog'),
  formatYesInput: document.getElementById('format-yes-input'),
  btnConfirmFormatData: document.getElementById('btn-confirm-format-data'),
  btnDalvikWipe: document.getElementById('btn-dalvik-wipe'),

  // OS
  osClock: document.getElementById('os-clock'),
  osHeroWidget: document.getElementById('os-hero-widget'),
  pixelSearchBar: document.getElementById('pixel-search-bar'),
  osKsuBadge: document.getElementById('os-ksu-badge'),
  osMagiskBadge: document.getElementById('os-magisk-badge'),
  osFpsBadge: document.getElementById('os-fps-badge'),
  osAppGrid: document.getElementById('os-app-grid'),
  osAppWindow: document.getElementById('os-app-window'),
  appWindowTitle: document.getElementById('app-window-title'),
  appWindowContent: document.getElementById('app-window-content'),
  appWindowBack: document.getElementById('app-window-back'),
  appWindowClose: document.getElementById('app-window-close'),

  // Superuser Dialog
  magiskSuPrompt: document.getElementById('magisk-su-prompt'),
  suPromptTitle: document.getElementById('su-prompt-title'),
  suPromptDesc: document.getElementById('su-prompt-desc'),
  suCountdown: document.getElementById('su-countdown'),
  suBtnGrant: document.getElementById('su-btn-grant'),
  suBtnDeny: document.getElementById('su-btn-deny'),

  // PC Terminal
  pcLog: document.getElementById('pc-terminal-log'),
  pcInput: document.getElementById('pc-terminal-input'),
  pcSend: document.getElementById('pc-terminal-send'),

  // Mi Flash
  mfDeviceName: document.getElementById('mf-device-name'),
  mfProgressBar: document.getElementById('mf-progress-bar'),
  mfStatusText: document.getElementById('mf-status-text'),
  mfResultText: document.getElementById('mf-result-text'),
  btnMfRefresh: document.getElementById('btn-mf-refresh'),
  btnMfFlash: document.getElementById('btn-mf-flash'),

  // Quests
  questsScroll: document.getElementById('quests-scroll')
};

// --- INITIALIZATION ---
function initApp() {
  loadGameState();
  bindEdgeHardwareKeys();
  bindPowerMenu();
  bindQuickSettings();
  bindLockscreen();
  bindRecentsView();
  bindPcHud();
  bindPcTerminal();
  bindForumDownloads();
  bindMiFlash();
  bindRecovery();
  bindOsNavigation();

  // Restore downloaded badge state in 4PDA UI
  document.querySelectorAll('.btn-download').forEach(btn => {
    if (GameState.pcDownloads.has(btn.dataset.file)) {
      btn.textContent = '✓ Скачано';
      btn.classList.add('downloaded');
    }
  });

  // Apply brightness
  const pcEl = document.getElementById('phone-container');
  if (pcEl) pcEl.style.filter = `brightness(${(GameState.brightness || 90) / 100})`;
  const bSlider = document.getElementById('qs-brightness-slider');
  if (bSlider) bSlider.value = GameState.brightness || 90;

  renderQuests();
  renderNotificationsList();
  updatePcStatusUI();
  applyAnimationScale();
  setScreenState(GameState.screenState || 'OS');
  startHardwareTelemetry();

  // Realtime Clocks
  const updateAllClocks = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');

    if (UI.osClock) UI.osClock.textContent = timeStr;
    if (UI.recClock) UI.recClock.textContent = timeStr;

    const aodTime = document.getElementById('aod-time');
    const aodDate = document.getElementById('aod-date');
    if (aodTime) aodTime.textContent = timeStr;
    if (aodDate) aodDate.textContent = dateStr;

    const lsClock = document.getElementById('ls-clock');
    const lsDate = document.getElementById('ls-date');
    if (lsClock) lsClock.textContent = timeStr;
    if (lsDate) lsDate.textContent = dateStr;

    const qsTime = document.getElementById('qs-big-time');
    const qsDate = document.getElementById('qs-date-small');
    if (qsTime) qsTime.textContent = timeStr;
    if (qsDate) qsDate.textContent = dateStr;

    const dynamicTime = document.getElementById('dyn-clock-time');
    if (dynamicTime) dynamicTime.textContent = timeStr;
    const dynH = document.getElementById('dyn-clock-h');
    const dynM = document.getElementById('dyn-clock-m');
    if (dynH && dynM) {
      dynH.textContent = hours;
      dynM.textContent = mins;
    }
  };
  updateAllClocks();
  setInterval(updateAllClocks, 1000);
}

let telemetryTickCount = 0;
function startHardwareTelemetry() {
  const updateTelemetryUI = () => {
    const pct = Math.max(0, Math.min(100, Math.round(GameState.battery)));
    const chargePrefix = GameState.usbConnected ? '⚡ ' : '';
    const osBat = document.getElementById('os-bat-text');
    const osBatFill = document.getElementById('os-bat-fill');
    if (osBat) osBat.textContent = `${chargePrefix}${pct}%`;
    if (osBatFill) osBatFill.style.width = `${pct}%`;

    document.querySelectorAll('.sb-bat-pct').forEach(el => {
      if (el.id !== 'os-bat-text') el.textContent = `${pct}%`;
    });
    const recTemp = document.getElementById('rec-temp');
    if (recTemp) {
      recTemp.textContent = `${GameState.cpuTemp.toFixed(0)}°C`;
      recTemp.style.color = GameState.cpuTemp >= 46 ? '#f87171' : '#38bdf8';
    }
    const pubgTemp = document.getElementById('pubg-temp-val');
    if (pubgTemp) pubgTemp.textContent = `${GameState.cpuTemp.toFixed(1)}°C`;
  };

  updateTelemetryUI();
  setInterval(() => {
    telemetryTickCount++;
    const screenOn = GameState.screenState !== 'OFF';
    const heavyApp = GameState.activeAppId === 'pubg' || GameState.activeAppId === 'antutu';
    let load = screenOn ? 0.35 : 0.0;
    if (screenOn && GameState.displayRefreshRate >= 120) load += 0.25;
    if (screenOn && GameState.perfProfile === 'performance') load += 0.45;
    if (screenOn && GameState.kernel === 'stormbreaker') load += 0.55;
    if (screenOn && GameState.cpuFreq >= 3.1) load += 0.35;
    if (screenOn && heavyApp) load += 1.05;

    const targetTemp = 30.2 + load * 7.2;
    GameState.cpuTemp += (targetTemp - GameState.cpuTemp) * 0.08;
    GameState.cpuTemp = Math.max(28.0, Math.min(54.5, GameState.cpuTemp));
    GameState.thermalThrottled = GameState.cpuTemp >= 46.0 && GameState.thermalProfile === 'stock';

    if (GameState.usbConnected) {
      if (telemetryTickCount % 4 === 0 && GameState.battery < 100) {
        GameState.battery = Math.min(100, GameState.battery + 1);
      }
      GameState.batteryVoltage = Math.round(4180 + GameState.battery * 2.1);
    } else if (screenOn) {
      const drainInterval = heavyApp ? 5 : GameState.perfProfile === 'performance' ? 10 : 18;
      if (telemetryTickCount % drainInterval === 0 && GameState.battery > 0) {
        GameState.battery = Math.max(0, GameState.battery - 1);
        if (GameState.battery <= 0) {
          setScreenState('OFF');
          showToast('Батарея разряжена (0%)', 'Подключите USB-кабель в «ПК» / шторке для зарядки.', 'error');
        }
      }
      GameState.batteryVoltage = Math.round(3550 + GameState.battery * 6.2);
    }

    updateTelemetryUI();
  }, 1000);
}

// --- FULLSCREEN SCREEN STATE MACHINE ---
function setScreenState(newState) {
  GameState.screenState = newState;
  Object.keys(UI.screens).forEach(key => {
    if (UI.screens[key]) {
      UI.screens[key].classList.toggle('active', key === newState);
    }
  });

  // Update Screen Off AOD visibility
  if (newState === 'OFF') {
    const aod = document.getElementById('aod-clock');
    if (aod) aod.style.display = GameState.aodEnabled && GameState.rom ? 'block' : 'none';
  }

  if (newState === 'FASTBOOT') {
    if (UI.fbDeviceState) {
      UI.fbDeviceState.textContent = GameState.bootloaderUnlocked ? 'unlocked' : 'locked';
      UI.fbDeviceState.className = GameState.bootloaderUnlocked ? 'state-unlocked' : 'state-locked';
    }
    const fbRec = document.getElementById('fb-recovery-state');
    if (fbRec) {
      fbRec.textContent = GameState.recoveryInstalled
        ? (GameState.recoveryType === 'orangefox' ? 'OrangeFox R11.1' : 'TWRP 3.7.0')
        : 'stock (Mi Recovery 5.0)';
    }
  } else if (newState === 'RECOVERY') {
    applyRecoveryTheme();
  } else if (newState === 'OS') {
    updateOsUI();
    const ls = document.getElementById('os-lockscreen');
    if (ls) ls.classList.toggle('active', !!GameState.isLocked);
  }

  updatePcStatusUI();
  saveGameState();
}

// --- EDGE HARDWARE KEYS & COMBO GESTURES ---
let keyStates = { power: false, volUp: false, volDown: false };
let keyComboTimer = null;
let powerHoldTimer = null;
let comboTriggered = false;
let powerHoldTriggered = false;

function bindEdgeHardwareKeys() {
  const attachKey = (btn, keyName) => {
    if (!btn) return;
    const onPress = (e) => {
      e.preventDefault();
      if (keyStates[keyName]) return;
      keyStates[keyName] = true;
      btn.classList.add('pressed');
      sounds.click();
      sounds.vibrate(25);

      // Stock Mi-Recovery volume key navigation
      if (GameState.screenState === 'RECOVERY' && !GameState.recoveryInstalled) {
        if (keyName === 'volUp' && !keyStates.power) { stockRecMove(-1); return; }
        if (keyName === 'volDown' && !keyStates.power) { stockRecMove(1); return; }
      }

      if (keyStates.power && keyStates.volDown) {
        clearTimeout(powerHoldTimer);
        clearTimeout(keyComboTimer);
        keyComboTimer = setTimeout(() => {
          comboTriggered = true;
          bootToFastboot();
        }, 420);
        return;
      }

      if (keyStates.power && keyStates.volUp) {
        clearTimeout(powerHoldTimer);
        clearTimeout(keyComboTimer);
        keyComboTimer = setTimeout(() => {
          comboTriggered = true;
          bootToRecovery();
        }, 420);
        return;
      }

      if (keyName === 'power') {
        comboTriggered = false;
        powerHoldTriggered = false;
        clearTimeout(powerHoldTimer);
        powerHoldTimer = setTimeout(() => {
          if (keyStates.power && !keyStates.volUp && !keyStates.volDown) {
            powerHoldTriggered = true;
            if (GameState.screenState === 'OFF') {
              bootDevice();
            } else {
              openPowerMenu();
            }
          }
        }, 520);
      }
    };

    const onRelease = (e) => {
      e.preventDefault();
      const wasPower = keyName === 'power';
      keyStates[keyName] = false;
      btn.classList.remove('pressed');
      clearTimeout(keyComboTimer);

      if (wasPower) {
        clearTimeout(powerHoldTimer);
        if (!comboTriggered && !powerHoldTriggered) {
          handleShortPowerPress();
        }
      }
    };

    btn.addEventListener('mousedown', onPress);
    btn.addEventListener('mouseup', onRelease);
    btn.addEventListener('touchstart', onPress, { passive: false });
    btn.addEventListener('touchend', onRelease, { passive: false });
  };

  attachKey(UI.hwPower, 'power');
  attachKey(UI.hwVolUp, 'volUp');
  attachKey(UI.hwVolDown, 'volDown');
}

function handleShortPowerPress() {
  sounds.vibrate(25);
  if (GameState.screenState === 'RECOVERY' && !GameState.recoveryInstalled) {
    stockRecConfirm();
    return;
  }
  if (GameState.screenState === 'OFF') {
    if (GameState.rom) {
      GameState.isLocked = true;
      setScreenState('OS');
    } else {
      bootDevice();
    }
    return;
  }
  if (GameState.screenState === 'OS') {
    GameState.isLocked = true;
    closeQuickSettings();
    closeRecentsView();
    setScreenState('OFF');
    return;
  }
  if (GameState.screenState === 'CRASHDUMP' || GameState.screenState === 'FASTBOOT') {
    bootDevice();
  }
}

function bindPowerMenu() {
  const pm = document.getElementById('power-menu-overlay');
  if (!pm) return;
  const close = () => pm.classList.remove('active');
  document.getElementById('pm-cancel').onclick = () => { sounds.click(); close(); };
  document.getElementById('pm-reboot').onclick = () => { sounds.click(); close(); bootDevice(); };
  document.getElementById('pm-recovery').onclick = () => { sounds.click(); close(); bootToRecovery(); };
  document.getElementById('pm-fastboot').onclick = () => { sounds.click(); close(); bootToFastboot(); };
  document.getElementById('pm-poweroff').onclick = () => { sounds.click(); close(); setScreenState('OFF'); };
  pm.addEventListener('click', (e) => { if (e.target === pm) close(); });
}

function openPowerMenu() {
  const pm = document.getElementById('power-menu-overlay');
  if (!pm) return;
  sounds.vibrate(45);
  pm.classList.add('active');
}

function bootToFastboot() {
  sounds.vibrate(70);
  document.getElementById('power-menu-overlay')?.classList.remove('active');
  setScreenState('FASTBOOT');
  sounds.fastbootTone();
  termLog('Fastboot: Устройство переведено в Fastboot Mode.', 'info');
  updateMiFlashDevice();
}

function bootToRecovery() {
  sounds.vibrate(70);
  document.getElementById('power-menu-overlay')?.classList.remove('active');
  setScreenState('RECOVERY');
  if (GameState.recoveryInstalled) {
    openRecoverySubpage('main');
    sounds.bootChime();
    termLog(`Recovery: Запущен ${GameState.recoveryType === 'orangefox' ? 'OrangeFox Recovery Project R11.1' : 'TeamWin Recovery Project 3.7.0'}`, 'info');
    checkQuest('recovery');
  } else {
    stockRecState = { page: 'main', idx: 0, log: 'Mi-Recovery 5.0 загружен.\nКастомное рекавери не прошито: для кастомов разблокируйте загрузчик и прошейте TWRP / OrangeFox через Fastboot.' };
    renderStockRecovery();
    termLog('Stock Recovery: Загружен заводской Mi-Recovery 5.0 (кастомное рекавери не установлено).', 'warning');
  }
}

// --- STOCK MI-RECOVERY 5.0 ENGINE ---
let stockRecState = { page: 'main', idx: 0, log: '' };

function getStockRecItems() {
  if (stockRecState.page === 'wipe') {
    return [
      { id: 'wipe_all', title: 'Wipe All Data', sub: 'Сброс пользовательских данных и шифрования' },
      { id: 'wipe_cache', title: 'Wipe Cache', sub: 'Очистка кэша приложений' },
      { id: 'back_main', title: 'Back to Main Menu', sub: 'Назад в главное меню' }
    ];
  }
  return [
    { id: 'reboot_sys', title: 'Reboot', sub: 'Перезагрузка в систему (или Fastboot)' },
    { id: 'wipe_menu', title: 'Wipe Data', sub: 'Очистка данных и кэша' },
    { id: 'connect_mia', title: 'Install update.zip / MIAssistant', sub: 'Прошивка официальных OTA пакетов' },
    { id: 'to_fastboot', title: 'Reboot to Fastboot', sub: 'Переход в режим загрузчика для прошивки TWRP' }
  ];
}

function stockRecMove(delta) {
  const items = getStockRecItems();
  stockRecState.idx = (stockRecState.idx + delta + items.length) % items.length;
  renderStockRecovery();
}

function stockRecConfirm(overrideIdx = null) {
  const items = getStockRecItems();
  const idx = overrideIdx !== null ? overrideIdx : stockRecState.idx;
  const item = items[idx];
  if (!item) return;
  sounds.click();
  sounds.vibrate(25);

  if (item.id === 'reboot_sys') {
    bootDevice();
  } else if (item.id === 'to_fastboot') {
    bootToFastboot();
  } else if (item.id === 'wipe_menu') {
    stockRecState.page = 'wipe';
    stockRecState.idx = 0;
    renderStockRecovery();
  } else if (item.id === 'back_main') {
    stockRecState.page = 'main';
    stockRecState.idx = 0;
    renderStockRecovery();
  } else if (item.id === 'wipe_cache') {
    stockRecState.log = 'Formatting /cache...\nCache wipe complete.';
    renderStockRecovery();
  } else if (item.id === 'wipe_all') {
    GameState.romCleanInstalled = true;
    GameState.modules.clear();
    stockRecState.log = 'Formatting /data...\nData wiped successfully! (Factory reset)';
    stockRecState.page = 'main';
    stockRecState.idx = 0;
    saveGameState();
    renderStockRecovery();
  } else if (item.id === 'connect_mia') {
    sounds.errorTone();
    stockRecState.log = 'ERROR: Signature verification failed!\nMi-Recovery 5.0 блокирует неофициальные ZIP-архивы.\nРешение: Настройки -> О телефоне (7 тапов) -> Разработчику -> OEM Unlock -> Fastboot -> fastboot oem unlock -> fastboot flash recovery twrp_3.7.0.img';
    renderStockRecovery();
  }
}

function renderStockRecovery() {
  const menu = document.getElementById('stock-rec-menu');
  const logBox = document.getElementById('stock-rec-log');
  if (!menu || !logBox) return;

  const items = getStockRecItems();
  if (stockRecState.idx >= items.length) stockRecState.idx = 0;

  menu.innerHTML = items.map((it, idx) => `
    <button class="stock-rec-item ${idx === stockRecState.idx ? 'selected' : ''}" data-sridx="${idx}">
      <div>
        <div>${it.title}</div>
        <span class="sr-sub">${it.sub}</span>
      </div>
      <span>${idx === stockRecState.idx ? '◀' : ''}</span>
    </button>
  `).join('');

  menu.querySelectorAll('.stock-rec-item').forEach(btn => {
    btn.onclick = () => {
      const i = parseInt(btn.dataset.sridx, 10);
      stockRecState.idx = i;
      stockRecConfirm(i);
    };
  });

  logBox.innerHTML = (stockRecState.log || '').replace(/\n/g, '<br>');
}

// Fullscreen Reboot Animation
function bootDevice() {
  document.getElementById('power-menu-overlay')?.classList.remove('active');
  setScreenState('BOOTING');
  sounds.bootChime();

  if (UI.bootUnlockedIcon) {
    UI.bootUnlockedIcon.classList.toggle('visible', GameState.bootloaderUnlocked);
  }

  const center = UI.bootAnimCenter;
  center.innerHTML = '';

  if (GameState.rom === 'pixel') {
    center.innerHTML = `
      <div class="pixel-g-logo">G</div>
      <div class="logo-sub-text">Google Pixel • Android 14</div>
    `;
  } else if (GameState.rom === 'lineage') {
    center.innerHTML = `
      <div class="lineage-arc-logo">◯</div>
      <div class="logo-big-text" style="color:#4dd0c4;">LineageOS</div>
      <div class="logo-sub-text">LineageOS 21</div>
    `;
  } else if (GameState.rom === 'crdroid') {
    center.innerHTML = `
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#e11d48" stroke="#fda4af" stroke-width="1.5"/></svg>
      <div class="logo-big-text" style="color:#f43f5e;">crDroid</div>
      <div class="logo-sub-text">crDroid 10.5 • Android 14</div>
    `;
  } else if (GameState.rom === 'evolution') {
    center.innerHTML = `
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#d0bcff" stroke-width="1.9"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
      <div class="logo-big-text" style="color:#d0bcff;">Evolution X</div>
      <div class="logo-sub-text">Keep Evolving • Android 14</div>
    `;
  } else if (GameState.rom === 'kali') {
    center.innerHTML = `
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#367bf0" stroke-width="1.9"><path d="M12 2a10 10 0 0 0-7.07 17.07L12 22l7.07-2.93A10 10 0 0 0 12 2z"/><path d="M9 10h.01M15 10h.01M9 15c1.5 1.5 4.5 1.5 6 0"/></svg>
      <div class="logo-big-text" style="color:#60a5fa;">NetHunter</div>
      <div class="logo-sub-text">Kali Linux Android 14</div>
    `;
  } else if (GameState.rom === 'stock') {
    center.innerHTML = `
      <div class="logo-big-text" style="color:#ff9900;">POCO</div>
      <div class="logo-sub-text">Xiaomi HyperOS</div>
    `;
  } else {
    center.innerHTML = `
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <div class="logo-big-text" style="color:#ef4444;">NO OS INSTALLED</div>
    `;
  }

  setTimeout(() => {
    if (!GameState.rom) {
      sounds.errorTone();
      setScreenState('FASTBOOT');
      showToast('ОС не найдена', 'Система отсутствует. Прошейте прошивку через рекавери или Mi Flash.', 'error');
      return;
    }

    if (!GameState.romCleanInstalled) {
      sounds.errorTone();
      setScreenState('CRASHDUMP');
      termLog('CRASHDUMP: Device bootloop! Kernel panic: Data encryption mismatch. Сделайте Format Data в рекавери!', 'error');
      return;
    }

    GameState.isLocked = true;
    setScreenState('OS');
    sounds.vibrate(35);
    if (GameState.rom !== 'stock') {
      checkQuest('flash_rom');
    }
  }, 1900);
}

// --- RECOVERY ENGINE (STOCK MI / TWRP / ORANGEFOX) ---
let currentRecFile = null;
let isDraggingSlider = false;

function applyRecoveryTheme() {
  const el = UI.screenRecovery;
  if (!GameState.recoveryInstalled || GameState.recoveryType === 'stock') {
    el.className = 'screen-view active theme-stock';
    renderStockRecovery();
  } else if (GameState.recoveryType === 'orangefox') {
    el.className = 'screen-view active theme-orangefox';
    UI.recBrandTitle.textContent = 'OrangeFox Recovery R11.1';
  } else {
    el.className = 'screen-view active theme-twrp';
    UI.recBrandTitle.textContent = 'Team Win Recovery 3.7.0';
  }
}

let currentRecoveryPage = 'main';

function handleRecoveryBack() {
  sounds.click();
  sounds.vibrate(20);
  if (currentRecoveryPage === 'confirm') {
    openRecoverySubpage('install');
  } else if (currentRecoveryPage === 'console') {
    openRecoverySubpage('main');
  } else if (currentRecoveryPage !== 'main') {
    openRecoverySubpage('main');
  } else {
    showDialog({
      title: 'Перезагрузка',
      msg: 'Перезагрузить устройство в систему (Reboot System)?',
      confirmText: 'Reboot',
      cancelText: 'Остаться',
      onConfirm: () => bootDevice()
    });
  }
}

function openRecoverySubpage(pageName) {
  currentRecoveryPage = pageName;
  if (pageName !== 'console') {
    GameState.adbSideloadActive = false;
    const termRow = document.getElementById('rec-term-input-row');
    const progWrap = document.getElementById('rec-prog-wrap');
    if (termRow) termRow.style.display = 'none';
    if (progWrap) progWrap.style.display = 'none';
  }
  if (pageName === 'restore') {
    renderRestoreBackupsList();
  }
  Object.keys(UI.recPages).forEach(k => {
    if (UI.recPages[k]) UI.recPages[k].style.display = 'none';
  });
  if (UI.recPages[pageName]) {
    UI.recPages[pageName].style.display = 'flex';
  }
}

function renderRestoreBackupsList() {
  const listEl = document.getElementById('restore-backup-list');
  if (!listEl) return;
  const factoryBackup = {
    id: 'factory_stock',
    name: 'Poco_X3_Pro_Stock_HyperOS_Nandroid.tar',
    date: 'Заводской образ',
    rom: 'stock',
    kernel: 'stock',
    kernelVersion: 'Linux 4.14.336-stock',
    ksuWorking: false,
    magiskInstalled: false,
    modules: [],
    size: '5.8 ГБ'
  };
  const all = [...(GameState.backups || []), factoryBackup];
  listEl.innerHTML = all.map(b => `
    <div style="padding:10px; background:#222a3a; border:1px solid #334155; border-radius:8px; cursor:pointer;" data-backup-id="${b.id}">
      <b>${b.name}</b>
      <div style="font-size:10px; color:#94a3b8; margin-top:2px;">
        ${b.date} · ОС: ${(b.rom || 'stock').toUpperCase()} · Ядро: ${b.kernel} · ${b.size}
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-backup-id]').forEach(el => {
    el.onclick = () => {
      const b = all.find(item => item.id === el.dataset.backupId);
      if (!b) return;
      sounds.click();
      showDialog({
        title: 'Восстановить бэкап?',
        msg: `Восстановить Nandroid «${b.name}» (ОС: ${(b.rom || 'stock').toUpperCase()})? Текущие разделы будут перезаписаны.`,
        confirmText: 'Восстановить',
        cancelText: 'Отмена',
        danger: true,
        onConfirm: () => {
          openRecoverySubpage('console');
          runRecoveryConsoleLog([
            `Restoring Nandroid package [${b.name}]...`,
            'Restoring Boot partition from backup...',
            'Restoring Super (System/Vendor/Product) images...',
            'Verifying SHA256 checksums... MATCHED',
            'Restoring SELinux contexts...',
            'Nandroid Restore completed successfully!'
          ], () => {
            GameState.rom = b.rom;
            GameState.romCleanInstalled = true;
            GameState.kernel = b.kernel;
            GameState.kernelVersion = b.kernelVersion;
            GameState.ksuWorking = !!b.ksuWorking;
            GameState.magiskInstalled = !!b.magiskInstalled;
            GameState.modules = new Set(b.modules || []);
            saveGameState();
            UI.btnRecRebootSystem.style.display = 'block';
          });
        }
      });
    };
  });
}

function bindRecovery() {
  // Top Back Button in Recovery
  const topBack = document.getElementById('rec-top-back-btn');
  if (topBack) {
    topBack.addEventListener('click', handleRecoveryBack);
  }

  // Bottom Navigation Bar Buttons
  const btmBack = document.getElementById('rec-bottom-back');
  if (btmBack) {
    btmBack.addEventListener('click', handleRecoveryBack);
  }

  const btmHome = document.getElementById('rec-bottom-home');
  if (btmHome) {
    btmHome.addEventListener('click', () => {
      sounds.click();
      sounds.vibrate(20);
      openRecoverySubpage('main');
    });
  }

  const btmConsole = document.getElementById('rec-bottom-console');
  if (btmConsole) {
    btmConsole.addEventListener('click', () => {
      sounds.click();
      sounds.vibrate(20);
      if (currentRecoveryPage === 'console') openRecoverySubpage('main');
      else openRecoverySubpage('console');
    });
  }

  const btmReboot = document.getElementById('rec-bottom-reboot');
  if (btmReboot) {
    btmReboot.addEventListener('click', () => {
      sounds.click();
      sounds.vibrate(20);
      openRecoverySubpage('reboot');
    });
  }

  // Main 8 tiles
  document.querySelectorAll('.rec-tile[data-action]').forEach(tile => {
    tile.addEventListener('click', () => {
      sounds.click();
      const action = tile.dataset.action;
      if (action === 'install') {
        renderRecoveryFiles();
        openRecoverySubpage('install');
      } else if (action === 'wipe') {
        openRecoverySubpage('wipe');
      } else if (action === 'backup') {
        openRecoverySubpage('backup');
      } else if (action === 'restore') {
        openRecoverySubpage('restore');
      } else if (action === 'mount') {
        openRecoverySubpage('mount');
      } else if (action === 'settings') {
        openRecoverySubpage('settings');
      } else if (action === 'advanced') {
        openRecoverySubpage('advanced');
      } else if (action === 'reboot') {
        openRecoverySubpage('reboot');
      }
    });
  });

  // All in-page Back buttons
  document.querySelectorAll('.rec-nav-back').forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.click();
      const target = btn.dataset.back || 'main';
      openRecoverySubpage(target);
    });
  });

  // Reboot buttons
  document.getElementById('rb-system').addEventListener('click', () => { sounds.click(); bootDevice(); });
  document.getElementById('rb-recovery').addEventListener('click', () => { sounds.click(); bootToRecovery(); });
  document.getElementById('rb-bootloader').addEventListener('click', () => { sounds.click(); bootToFastboot(); });
  document.getElementById('rb-poweroff').addEventListener('click', () => { sounds.click(); setScreenState('OFF'); });

  // Backup subpage action (creates real snapshot of current OS/Kernel/Modules)
  const btnDoBackup = document.getElementById('btn-do-backup');
  if (btnDoBackup) {
    btnDoBackup.addEventListener('click', () => {
      sounds.click();
      openRecoverySubpage('console');
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}`;
      const romTag = (GameState.rom || 'stock').toUpperCase();
      const bName = `${stamp}_${romTag}_vayu.tar`;
      runRecoveryConsoleLog([
        `Creating Nandroid Backup -> /sdcard/TWRP/BACKUPS/vayu/${bName}`,
        'Backing up boot_a (64 MB)...',
        'Backing up super (System/Vendor/Product ~4120 MB)...',
        'Computing MD5 & SHA256 checksums...',
        `Saved ${bName} successfully!`
      ], () => {
        if (!Array.isArray(GameState.backups)) GameState.backups = [];
        GameState.backups.unshift({
          id: `bak_${Date.now()}`,
          name: bName,
          date: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
          rom: GameState.rom || 'stock',
          kernel: GameState.kernel,
          kernelVersion: GameState.kernelVersion,
          ksuWorking: GameState.ksuWorking,
          magiskInstalled: GameState.magiskInstalled,
          modules: Array.from(GameState.modules),
          size: '4.9 ГБ'
        });
        GameState.backups = GameState.backups.slice(0, 5);
        saveGameState();
        UI.btnRecRebootSystem.style.display = 'block';
      });
    });
  }

  // Mount subpage action
  const btnToggleMtp = document.getElementById('btn-toggle-mtp');
  if (btnToggleMtp) {
    btnToggleMtp.addEventListener('click', () => {
      sounds.click();
      sounds.vibrate(30);
      showToast('MTP активен', 'Раздел /sdcard примонтирован для передачи файлов по USB.', 'success');
    });
  }

  // Advanced: ADB Sideload listener
  const btnAdvSideload = document.getElementById('btn-adv-sideload');
  if (btnAdvSideload) {
    btnAdvSideload.addEventListener('click', () => {
      sounds.click();
      GameState.adbSideloadActive = true;
      openRecoverySubpage('console');
      const titleEl = document.getElementById('rec-console-title');
      if (titleEl) titleEl.textContent = 'ADB Sideload Daemon';
      UI.recLogConsole.textContent =
        'Starting ADB sideload feature...\n' +
        'Listening on USB gadget (vayu)...\n\n' +
        'Откройте «ПК» сверху и выполните:\n' +
        '  adb sideload <имя_файла.zip>\n';
      UI.btnRecRebootSystem.style.display = 'none';
      updatePcStatusUI();
    });
  }

  // Advanced: Interactive Recovery Terminal CLI
  const runRecoveryCli = (cmd) => {
    cmd = cmd.trim();
    if (!cmd) return;
    UI.recLogConsole.textContent += `\n~ # ${cmd}\n`;
    const low = cmd.toLowerCase();
    if (low === 'help') {
      UI.recLogConsole.textContent += 'Commands: ls, df -h, uname -a, getprop ro.product.device, twrp wipe cache, cat /tmp/recovery.log, clear\n';
    } else if (low === 'clear') {
      UI.recLogConsole.textContent = '';
    } else if (low.startsWith('ls')) {
      const files = Array.from(new Set(['TWRP', 'Download', 'recovery.log', ...GameState.phoneStorage]));
      UI.recLogConsole.textContent += files.join('  ') + '\n';
    } else if (low.startsWith('df')) {
      UI.recLogConsole.textContent += '/dev/block/sda32   225G   54G   171G  24% /data\n/dev/block/dm-0    4.2G  3.8G   400M  90% /system_root\n';
    } else if (low.startsWith('uname')) {
      UI.recLogConsole.textContent += `Linux localhost ${GameState.kernelVersion} #1 SMP PREEMPT aarch64\n`;
    } else if (low.includes('getprop')) {
      UI.recLogConsole.textContent += `vayu (Poco X3 Pro) • unlocked=${GameState.bootloaderUnlocked}\n`;
    } else if (low.includes('wipe cache')) {
      UI.recLogConsole.textContent += 'Wiping /cache & Dalvik... Done.\n';
    } else if (low.includes('recovery.log')) {
      UI.recLogConsole.textContent += (GameState.recoveryLog || '(Recovery log empty)') + '\n';
    } else {
      UI.recLogConsole.textContent += `sh: ${cmd}: executed (exit 0)\n`;
    }
    UI.recLogConsole.scrollTop = UI.recLogConsole.scrollHeight;
  };

  const recTermInput = document.getElementById('rec-term-input');
  const recTermSend = document.getElementById('rec-term-send');
  if (recTermInput && recTermSend) {
    recTermSend.addEventListener('click', () => {
      runRecoveryCli(recTermInput.value);
      recTermInput.value = '';
    });
    recTermInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        runRecoveryCli(recTermInput.value);
        recTermInput.value = '';
      }
    });
  }

  const btnAdvTerm = document.getElementById('btn-adv-terminal');
  if (btnAdvTerm) {
    btnAdvTerm.addEventListener('click', () => {
      sounds.click();
      openRecoverySubpage('console');
      const titleEl = document.getElementById('rec-console-title');
      if (titleEl) titleEl.textContent = 'Recovery Terminal CLI (sh)';
      const rowEl = document.getElementById('rec-term-input-row');
      if (rowEl) rowEl.style.display = 'flex';
      UI.recLogConsole.textContent =
        `Recovery Terminal CLI (BusyBox sh)\nuid=0(root) gid=0(root) context=u:r:recovery:s0\n` +
        `Type 'help' or enter shell command below:\n`;
      UI.btnRecRebootSystem.style.display = 'none';
    });
  }

  const btnAdvPerm = document.getElementById('btn-adv-fix-permissions');
  if (btnAdvPerm) {
    btnAdvPerm.addEventListener('click', () => {
      sounds.click();
      openRecoverySubpage('console');
      runRecoveryConsoleLog([
        'Fixing SELinux file contexts on /data and /system...',
        'Restoring permissions on /system/bin/sh...',
        'Contexts restored successfully!'
      ], () => {
        UI.btnRecRebootSystem.style.display = 'none';
      });
    });
  }

  const btnAdvLog = document.getElementById('btn-adv-copy-log');
  if (btnAdvLog) {
    btnAdvLog.addEventListener('click', () => {
      sounds.click();
      sounds.vibrate(25);
      if (!GameState.recoveryLog) {
        GameState.recoveryLog = `[I] Recovery: ${GameState.recoveryType} initialized on vayu\n[I] Bootloader unlocked: ${GameState.bootloaderUnlocked}\n[I] ROM: ${GameState.rom || 'none'} | Kernel: ${GameState.kernelVersion}\n`;
      }
      GameState.phoneStorage.add('recovery.log');
      saveGameState();
      showToast('Лог сохранён', 'Файл /sdcard/recovery.log записан (откройте в MT Manager).', 'info');
    });
  }

  // Wipe subpage
  UI.btnShowFormatData.addEventListener('click', () => {
    sounds.click();
    UI.formatDataDialog.style.display = 'block';
  });

  UI.btnConfirmFormatData.addEventListener('click', () => {
    const val = UI.formatYesInput.value.trim().toLowerCase();
    if (val === 'yes') {
      sounds.swipeTone();
      UI.formatDataDialog.style.display = 'none';
      UI.formatYesInput.value = '';
      openRecoverySubpage('console');
      runRecoveryConsoleLog([
        'Formatting /data and /storage...',
        'Formatting /data using ext4 / f2fs...',
        'Formatting cache partition...',
        'Removing encryption keys and dm-verity...',
        'Updating partition details...',
        'Format Data completed successfully! Ready for clean boot.'
      ], () => {
        GameState.romCleanInstalled = true;
        checkQuest('wipe');
        saveGameState();
        UI.btnRecRebootSystem.style.display = 'block';
      });
    } else {
      sounds.errorTone();
      showToast('Format Data', 'Для подтверждения сброса введите слово "yes".', 'warning');
    }
  });

  UI.btnDalvikWipe.addEventListener('click', () => {
    sounds.click();
    openRecoverySubpage('console');
    runRecoveryConsoleLog([
      'Wiping Dalvik / ART Cache...',
      'Wiping Cache partition...',
      'Done. Cache cleaned in 1.1s'
    ], () => {
      UI.btnRecRebootSystem.style.display = 'block';
    });
  });

  UI.btnRecRebootSystem.addEventListener('click', () => {
    sounds.click();
    bootDevice();
  });

  initRecoverySwipeSlider();
}

function renderRecoveryFiles() {
  UI.recFileTree.innerHTML = '';
  const files = Array.from(new Set([...GameState.phoneStorage, ...GameState.pcDownloads]));

  if (files.length === 0) {
    UI.recFileTree.innerHTML = '<div style="padding:16px; color:#888; font-size:12px;">(Папка /sdcard пуста! Скачайте прошивки или ядра на 4PDA или передайте через adb push)</div>';
    return;
  }

  files.forEach(filename => {
    if (filename.endsWith('.zip') || filename.endsWith('.img') || filename.endsWith('.apk')) {
      const row = document.createElement('div');
      row.className = 'rec-file-row';
      let badgeType = 'zip';
      if (filename.endsWith('.img')) badgeType = 'img';
      if (filename.endsWith('.apk')) badgeType = 'apk';
      if (filename.endsWith('.tgz')) badgeType = 'tgz';

      row.innerHTML = `<span class="dl-badge ${badgeType}">${badgeType.toUpperCase()}</span> <b style="margin-left:8px;">${filename}</b>`;
      row.addEventListener('click', () => {
        sounds.click();
        currentRecFile = filename;
        UI.confirmTargetName.textContent = filename;
        UI.confirmFileTitle.textContent = `Install ${filename}`;
        resetRecoverySlider();
        openRecoverySubpage('confirm');
      });
      UI.recFileTree.appendChild(row);
    }
  });
}

function initRecoverySwipeSlider() {
  const handle = UI.recSliderHandle;
  const track = handle.parentElement;
  let startX = 0;
  let currentX = 0;

  const onStart = (e) => {
    isDraggingSlider = true;
    startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    handle.style.transition = 'none';
  };

  const onMove = (e) => {
    if (!isDraggingSlider) return;
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const maxDrag = track.clientWidth - handle.clientWidth - 8;
    currentX = Math.max(0, Math.min(clientX - startX, maxDrag));
    handle.style.transform = `translateX(${currentX}px)`;

    if (currentX >= maxDrag - 12) {
      isDraggingSlider = false;
      handle.style.transform = `translateX(${maxDrag}px)`;
      sounds.swipeTone();
      sounds.vibrate(70);
      executeRecoveryFlash(currentRecFile);
    }
  };

  const onEnd = () => {
    if (!isDraggingSlider) return;
    isDraggingSlider = false;
    handle.style.transition = 'transform 0.2s ease';
    handle.style.transform = 'translateX(0px)';
  };

  handle.addEventListener('mousedown', onStart);
  handle.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('mouseup', onEnd);
  window.addEventListener('touchend', onEnd);
}

function resetRecoverySlider() {
  UI.recSliderHandle.style.transition = 'none';
  UI.recSliderHandle.style.transform = 'translateX(0px)';
}

function executeRecoveryFlash(filename) {
  openRecoverySubpage('console');
  UI.btnRecRebootSystem.style.display = 'none';

  let logs = [];

  // KERNEL FLASHING WITH KERNELSU!
  if (filename.includes('NGK_KernelSU')) {
    logs = [
      `Installing zip file '/sdcard/${filename}'`,
      'NoGravityKernel Installer v5.2',
      '- Unpacking boot image and dtb...',
      '- Detecting Linux kernel 4.14.336-vayu...',
      '- Injecting KernelSU v0.9.5 syscall hooks into kernel space...',
      '- Patching SELinux policy in memory...',
      '- Repacking boot.img with KernelSU driver...',
      '- Flashing boot partition...',
      'Done! KernelSU Native Root is now active in Kernel!'
    ];
    GameState.kernel = 'ngk_ksu';
    GameState.kernelVersion = 'Linux 4.14.336-NGK-KernelSU #52 SMP';
    GameState.ksuWorking = true;
    checkQuest('ksu_kernel');
  } else if (filename.includes('StormBreaker')) {
    logs = [
      `Installing zip file '/sdcard/${filename}'`,
      'StormBreaker Kernel v9 Installer (Overclock Edition)',
      '- Applying CPU overclock: Prime Core 3.2 GHz unlocked!',
      '- GPU Adreno 640 overclocked to 825 MHz',
      '- Injecting KernelSU v0.9.5 kernel hook...',
      '- Locking display refresh rate to 120Hz native...',
      '- Flashing new boot partition...',
      'Done! Maximum gaming power unleashed.'
    ];
    GameState.kernel = 'stormbreaker';
    GameState.kernelVersion = 'Linux 4.14.336-StormBreaker-OC-3.2GHz #9';
    GameState.ksuWorking = true;
    GameState.displayRefreshRate = 120;
    checkQuest('ksu_kernel');
  } else if (filename.includes('KernelSU_Manager')) {
    logs = [
      `Installing '/sdcard/${filename}'`,
      '- Installing KernelSU Manager application to /system/priv-app...',
      'Done! KernelSU Manager is ready.'
    ];
    GameState.ksuWorking = true;
    checkQuest('ksu_root');
  } else if (filename === 'Magisk_v27.0.zip') {
    logs = [
      `Installing zip file '/sdcard/${filename}'`,
      'Magisk v27.0 Installer',
      '- Patching ramdisk in boot.img...',
      '- Installing Magisk su binaries...',
      'Done! Magisk Superuser installed.'
    ];
    GameState.magiskInstalled = true;
  } else if (filename.includes('PlayIntegrityFix')) {
    logs = [
      `Installing module '/sdcard/${filename}'`,
      'Play Integrity Fix v16 by chiteroman',
      '- Spoofing Pixel 8 Pro fingerprint...',
      '- Overriding KeyStore attestation...',
      'Done! MEETS_DEVICE_INTEGRITY passed.'
    ];
    GameState.modules.add('PlayIntegrityFix');
    checkQuest('modules');
    checkQuest('bank');
  } else if (filename.includes('Shamiko')) {
    logs = [
      `Installing module '/sdcard/${filename}'`,
      'Shamiko v1.0.1 by LSPosed Developers',
      '- Enabling Zygisk root hiding daemon...',
      '- DenyList is now invisible to detection engines.',
      'Done!'
    ];
    GameState.modules.add('Shamiko');
    checkQuest('modules');
    checkQuest('bank');
  } else if (filename.includes('ViPER4Android')) {
    logs = [
      `Installing module '/sdcard/${filename}'`,
      'ViPER4Android FX Sound Engine',
      '- Injecting audio_effects.xml configuration...',
      '- Installing V4A DSP driver...',
      'Done! Studio sound quality active.'
    ];
    GameState.modules.add('ViPER4Android');
    checkQuest('modules');
  } else if (filename.includes('LSPosed')) {
    logs = [
      `Installing module '/sdcard/${filename}'`,
      'LSPosed Framework (Zygisk Release)',
      '- Hooking zygote process startup...',
      'Done! Xposed module injection is ready.'
    ];
    GameState.modules.add('LSPosed');
    checkQuest('modules');
  } else if (filename.includes('Game_120FPS')) {
    logs = [
      `Installing module '/sdcard/${filename}'`,
      '120 FPS Game Unlocker',
      '- Spoofing device model to ASUS ROG Phone 8 Pro...',
      '- Unlocking ultra frame rate in PUBG and Call of Duty...',
      'Done!'
    ];
    GameState.modules.add('Game120FPS');
    checkQuest('modules');
    checkQuest('fps120');
  }

  // ROM FLASHING
  else if (filename.startsWith('PixelOS')) {
    logs = [
      `Installing ROM '/sdcard/${filename}'`,
      'Target: PixelOS Android 14 (vayu)',
      '- Flashing system, vendor & product partitions...',
      '- Installing Google Apps & Monet Engine...',
      'Script succeeded: result was [1.000000]'
    ];
    GameState.rom = 'pixel';
    GameState.romCleanInstalled = false; // requires format data!
    checkQuest('flash_rom');
  } else if (filename.startsWith('LineageOS')) {
    logs = [
      `Installing ROM '/sdcard/${filename}'`,
      'Target: LineageOS 21.0 (AOSP 14)',
      '- Flashing payload.bin partitions...',
      '- Installing LineageOS Trust subsystem...',
      'Installation complete!'
    ];
    GameState.rom = 'lineage';
    GameState.romCleanInstalled = false;
    checkQuest('flash_rom');
  } else if (filename.startsWith('crDroid')) {
    logs = [
      `Installing ROM '/sdcard/${filename}'`,
      'Target: crDroid v10.5 Gaming Edition',
      '- Applying gaming thermal governor...',
      '- Unlocking 120Hz display refresh rate...',
      'Done! Maximum FPS unlocked.'
    ];
    GameState.rom = 'crdroid';
    GameState.romCleanInstalled = false;
    checkQuest('flash_rom');
  } else if (filename.startsWith('EvolutionX')) {
    logs = [
      `Installing ROM '/sdcard/${filename}'`,
      'Target: Evolution X 8.5 (The Customizer)',
      '- Flashing Evolution Themer & System UI...',
      '- Injecting custom status bar styles and lockscreens...',
      'Installation succeeded!'
    ];
    GameState.rom = 'evolution';
    GameState.romCleanInstalled = false;
    checkQuest('flash_rom');
  } else if (filename.startsWith('Kali_NetHunter')) {
    logs = [
      `Installing ROM '/sdcard/${filename}'`,
      'Target: Kali NetHunter Android 14 (PenTest Edition)',
      '- Unpacking Kali chroot environment...',
      '- Installing Metasploit, Nmap, Wireshark and Aircrack-ng...',
      '- Configuring USB OTG WiFi monitor mode drivers...',
      'Done! Mobile PenTesting station ready.'
    ];
    GameState.rom = 'kali';
    GameState.romCleanInstalled = false;
    checkQuest('flash_rom');
  } else {
    logs = [
      `Installing file '/sdcard/${filename}'`,
      'Processing archive...',
      'Flashing partitions...',
      'Success.'
    ];
  }

  runRecoveryConsoleLog(logs, () => {
    if ((filename.includes('PlayIntegrityFix') || filename.includes('Shamiko') || filename.includes('ViPER4Android') || filename.includes('LSPosed') || filename.includes('Game_120FPS'))
      && !GameState.ksuWorking && !GameState.magiskInstalled) {
      UI.recLogConsole.textContent += '\n[!] WARNING: Root (KernelSU / Magisk) не обнаружен. Модуль активируется только после прошивки Root!\n';
    }
    if (GameState.ksuWorking && GameState.magiskInstalled) {
      UI.recLogConsole.textContent += '\n[!] ROOT CONFLICT: Активны одновременно KernelSU и Magisk! Возможны сбои Play Integrity.\n';
    }
    GameState.recoveryLog = UI.recLogConsole.textContent;
    saveGameState();
    UI.btnRecRebootSystem.style.display = 'block';
  });
}

function runRecoveryConsoleLog(lines, callback) {
  const titleEl = document.getElementById('rec-console-title');
  const progWrap = document.getElementById('rec-prog-wrap');
  const progFill = document.getElementById('rec-prog-fill');
  const termRow = document.getElementById('rec-term-input-row');
  if (titleEl) titleEl.textContent = 'Executing Update Script';
  if (termRow) termRow.style.display = 'none';
  if (progWrap && progFill) {
    progWrap.style.display = 'block';
    progFill.style.width = '0%';
  }

  UI.recLogConsole.textContent = '';
  let i = 0;
  function step() {
    if (i < lines.length) {
      UI.recLogConsole.textContent += lines[i] + '\n';
      UI.recLogConsole.scrollTop = UI.recLogConsole.scrollHeight;
      GameState.cpuTemp = Math.min(51.5, GameState.cpuTemp + 0.55);
      i++;
      if (progFill) progFill.style.width = `${Math.round((i / lines.length) * 100)}%`;
      setTimeout(step, 125);
    } else {
      GameState.recoveryLog = UI.recLogConsole.textContent;
      if (callback) callback();
    }
  }
  step();
}

// --- AUTHENTIC OS VISUAL ENGINE ---
const OS_THEME = {
  stock: 'hyperos',
  pixel: 'pixel',
  lineage: 'lineage',
  crdroid: 'crdroid',
  evolution: 'evolution',
  kali: 'kali'
};

const APP_META = {
  settings: { name: 'Настройки', sub: 'Параметры системы' },
  forum: { name: '4PDA Форум', sub: 'Темы и заказы клиентов' },
  fkm: { name: 'FKM Разгон', sub: 'Ядро и частоты CPU/GPU' },
  mtmanager: { name: 'MT Manager', sub: 'Файлы и build.prop' },
  pubg: { name: 'PUBG Arena', sub: 'Игровой тест 120 FPS' },
  termux: { name: 'Termux', sub: 'Локальный shell' },
  bank: { name: 'СберБанк', sub: 'Проверка Play Integrity' },
  antutu: { name: 'AnTuTu v10', sub: 'Бенчмарк производительности' },
  kernelsu: { name: 'KernelSU', sub: 'Ядерный менеджер root' },
  magisk: { name: 'Magisk', sub: 'Менеджер root и Zygisk' },
  viper: { name: 'ViPER4Android', sub: 'Студийный DSP эквалайзер' },
  lsposed: { name: 'LSPosed', sub: 'Xposed хуки Zygote' },
  'crdroid-mods': { name: 'crDroid Hub', sub: 'Твики Game Space' },
  'kali-tools': { name: 'NetHunter', sub: 'Kali Linux chroot' }
};

function updateOsUI() {
  const os = GameState.rom || 'stock';
  const osEl = UI.screens.OS;
  const theme = OS_THEME[os] || 'hyperos';

  osEl.className = 'screen-view active';
  osEl.dataset.os = theme;
  UI.osAppWindow.dataset.os = theme;
  if (theme !== 'hyperos') osEl.classList.add('theme-' + theme);

  // Badges in statusbar
  UI.osKsuBadge.classList.toggle('visible', GameState.ksuWorking);
  UI.osMagiskBadge.classList.toggle('visible', GameState.magiskInstalled && !GameState.ksuWorking);
  UI.osFpsBadge.textContent = `${GameState.displayRefreshRate}Hz`;
  UI.osFpsBadge.style.display = GameState.fpsOverlay ? '' : 'none';

  const sbWifi = document.getElementById('os-sb-wifi');
  const sbCell = document.getElementById('os-sb-cellular');
  if (sbWifi) sbWifi.style.display = GameState.netWifi ? 'flex' : 'none';
  if (sbCell) sbCell.style.display = GameState.netSim ? 'flex' : 'none';

  const hudDot = UI.hudUsbDot;
  if (hudDot) hudDot.classList.toggle('connected', GameState.usbConnected);

  renderOsWidgets(os);
  renderOsAppsGrid(os);
  renderQuickSettingsTiles();
  renderNotificationsList();
}

function renderOsWidgets(os) {
  const widget = UI.osHeroWidget;
  const now = new Date();
  const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const dateStr = now.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
  const dateLong = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  // 1. PIXELOS 14: At a Glance + Material You Clock + Search Bar
  if (os === 'pixel') {
    UI.pixelSearchBar.style.display = 'flex';
    widget.innerHTML = `
      <div class="px-glance-wrap">
        <div class="px-glance-date" style="text-transform:capitalize;">${dateStr}</div>
        <div class="px-glance-weather">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f5c451" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
          <span>−2°C • Облачно</span>
        </div>
        <div class="px-clock-split">
          <span id="dyn-clock-time">${timeStr}</span>
          <small>PixelOS</small>
        </div>
      </div>
    `;
    return;
  }

  UI.pixelSearchBar.style.display = 'none';

  // 2. CRDROID 10.5: Clean Clock + Compact Game Space Pills
  if (os === 'crdroid') {
    widget.innerHTML = `
      <div class="cr-widget-wrap">
        <div class="cr-clock" id="dyn-clock-time">${timeStr}</div>
        <div class="cr-sub-row" style="text-transform:capitalize;">${dateLong} • crDroid 10.5</div>
        <div class="cr-pill-stats">
          <span class="cr-stat-pill">Экран <b>${GameState.displayRefreshRate}Hz</b></span>
          <span class="cr-stat-pill">CPU <b>${GameState.cpuFreq.toFixed(2)}GHz</b></span>
          <span class="cr-stat-pill">GPU <b>${GameState.gpuFreq}MHz</b></span>
          <span class="cr-stat-pill"><b>${GameState.cpuTemp.toFixed(0)}°C</b></span>
        </div>
      </div>
    `;
    return;
  }

  // 3. KALI NETHUNTER: Official Kali Blue Status Card
  if (os === 'kali') {
    widget.innerHTML = `
      <div class="kali-dash-widget">
        <div class="kali-dash-top">
          <span class="kali-dash-title">Kali NetHunter</span>
          <span class="kali-dash-time" id="dyn-clock-time">${timeStr}</span>
        </div>
        <div class="kali-dash-lines">
          <div><span class="k-dot">●</span> chroot: <b>kali-arm64</b> (/data/local/nhsystem)</div>
          <div><span class="k-dot">●</span> wlan0: ${GameState.netWifi ? 'connected (WPA3)' : 'down'} • SELinux: ${GameState.selinuxMode}</div>
          <div class="k-dim">${GameState.kernelVersion}</div>
        </div>
      </div>
    `;
    return;
  }

  // 4. EVOLUTION X 8.5: Sleek centered Evolver clock
  if (os === 'evolution') {
    widget.innerHTML = `
      <div class="ev-widget-wrap">
        <div class="ev-clock" id="dyn-clock-time">${timeStr}</div>
        <div class="ev-date" style="text-transform:capitalize;">${dateLong} • 21°C</div>
        <div class="ev-pill-chip">Evolution X 8.5 • ${GameState.displayRefreshRate} Hz</div>
      </div>
    `;
    return;
  }

  // 5. LINEAGEOS 21: cClock + Trust badge
  if (os === 'lineage') {
    widget.innerHTML = `
      <div class="ln-widget-wrap">
        <div class="ln-widget-line" id="dyn-clock-time">${timeStr}</div>
        <div class="ln-weekday" style="text-transform:capitalize;">${dateLong} • 21°C</div>
        <div class="ln-trust-chip">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Trust: SELinux ${GameState.selinuxMode === 'enforcing' ? 'Enforcing' : 'Permissive'}
        </div>
      </div>
    `;
    return;
  }

  // 6. XIAOMI HYPEROS (Default): Left light clock + Right weather/fitness card
  widget.innerHTML = `
    <div class="hx-clock-wrap">
      <div>
        <div class="hx-clock-line"><span id="dyn-clock-h">${hours}</span>:<span id="dyn-clock-m">${mins}</span></div>
        <div class="hx-date-line" style="text-transform:capitalize;">${dateStr}</div>
        <div class="hx-steps-pill">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>
          <span>6 420 шагов</span>
        </div>
      </div>
      <div class="hx-weather-box">
        <div class="hx-temp">18°</div>
        <div class="hx-weather-sub">Ясно • HyperOS</div>
      </div>
    </div>
  `;
}

function renderOsAppsGrid(os) {
  const grid = UI.osAppGrid;
  grid.innerHTML = '';

  // Unified clean 24x24 vector icons (auto-monochromed cleanly on PixelOS via CSS)
  const appVectors = {
    settings: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    forum: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M9 10h6M9 14h4"/></svg>`,
    fkm: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15a7 7 0 1 0-7-7"/><path d="M12 14l4-4"/><rect x="4" y="16" width="16" height="4" rx="2"/><circle cx="12" cy="14" r="1.5"/></svg>`,
    mtmanager: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="8" height="16" rx="1.8"/><rect x="13" y="4" width="8" height="16" rx="1.8"/><path d="M6 9h2M6 13h2M16 9h2M16 13h2"/></svg>`,
    pubg: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2"/></svg>`,
    termux: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 8 10 12 5 16"/><line x1="12" y1="16" x2="19" y2="16"/></svg>`,
    bank: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.4 2.4 5-5"/></svg>`,
    antutu: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2.5 3.5 5.5 6 5.5 10a5.5 5.5 0 1 1-11 0c0-2 .8-3.8 2-5.2.5 1.8 1.5 2.7 2.5 2.7.5-2 .5-4.5 1-7.5z"/></svg>`,
    kernelsu: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
    magisk: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16M6 18l2-9 4 4 4-4 2 9"/><circle cx="12" cy="5" r="1.5"/></svg>`,
    viper: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><line x1="5" y1="20" x2="5" y2="14"/><line x1="5" y1="10" x2="5" y2="4"/><circle cx="5" cy="12" r="2"/><line x1="12" y1="20" x2="12" y2="11"/><line x1="12" y1="7" x2="12" y2="4"/><circle cx="12" cy="9" r="2"/><line x1="19" y1="20" x2="19" y2="16"/><line x1="19" y1="12" x2="19" y2="4"/><circle cx="19" cy="14" r="2"/></svg>`,
    lsposed: `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 3h3v3M16 8l5-5M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/><circle cx="11.5" cy="12.5" r="3"/></svg>`,
    'crdroid-mods': `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    'kali-tools': `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a9 9 0 0 0-9 9c0 3.7 2.2 6.8 5.4 8.2L12 22l3.6-2.8A9 9 0 0 0 12 2z"/><circle cx="9.5" cy="11" r="1"/><circle cx="14.5" cy="11" r="1"/><path d="M9 15h6"/></svg>`
  };

  const apps = [
    { id: 'settings', name: 'Настройки', bg: 'linear-gradient(145deg, #64748b, #475569)' },
    { id: 'forum', name: '4PDA Форум', bg: 'linear-gradient(145deg, #0284c7, #0369a1)' },
    { id: 'fkm', name: 'FKM Разгон', bg: 'linear-gradient(145deg, #f97316, #c2410c)' },
    { id: 'mtmanager', name: 'MT Manager', bg: 'linear-gradient(145deg, #2563eb, #1d4ed8)' },
    { id: 'pubg', name: 'PUBG Arena', bg: 'linear-gradient(145deg, #d97706, #92400e)' },
    { id: 'termux', name: 'Termux', bg: 'linear-gradient(145deg, #27272a, #18181b)' },
    { id: 'bank', name: 'СберБанк', bg: 'linear-gradient(145deg, #22c55e, #15803d)' },
    { id: 'antutu', name: 'AnTuTu', bg: 'linear-gradient(145deg, #ef4444, #b91c1c)' }
  ];

  if (GameState.ksuWorking) {
    apps.splice(2, 0, { id: 'kernelsu', name: 'KernelSU', bg: 'linear-gradient(145deg, #16a34a, #166534)' });
  }

  if (GameState.magiskInstalled && !GameState.ksuWorking) {
    apps.splice(2, 0, { id: 'magisk', name: 'Magisk', bg: 'linear-gradient(145deg, #0ea5e9, #0369a1)' });
  }

  if (GameState.modules.has('ViPER4Android')) {
    apps.push({ id: 'viper', name: 'ViPER4Android', bg: 'linear-gradient(145deg, #7c3aed, #5b21b6)' });
  }

  if (GameState.modules.has('LSPosed')) {
    apps.push({ id: 'lsposed', name: 'LSPosed', bg: 'linear-gradient(145deg, #9333ea, #6b21a8)' });
  }

  if (os === 'crdroid') {
    apps.push({ id: 'crdroid-mods', name: 'crDroid Hub', bg: 'linear-gradient(145deg, #e11d48, #9f1239)' });
  }

  if (os === 'kali') {
    apps.push({ id: 'kali-tools', name: 'NetHunter', bg: 'linear-gradient(145deg, #367bf0, #1e40af)' });
  }

  apps.forEach(app => {
    const tile = document.createElement('div');
    tile.className = 'app-tile';
    const bg = (os === 'kali') ? '#131d31' : app.bg;
    const vector = appVectors[app.id] || `<span style="font-weight:700; font-size:15px; color:#fff;">${app.name.substring(0, 2)}</span>`;

    tile.innerHTML = `
      <div class="app-icon-squircle" style="background:${bg}">${vector}</div>
      <span class="app-label">${app.name}</span>
    `;
    tile.addEventListener('click', () => {
      sounds.click();
      openFullscreenApp(app.id);
    });
    grid.appendChild(tile);
  });
}

// --- QUICK SETTINGS SHADE, LOCKSCREEN & RECENTS ---
function bindQuickSettings() {
  const sb = document.getElementById('os-statusbar');
  const shade = document.getElementById('os-qs-shade');
  const closeBtn = document.getElementById('qs-btn-close');
  const handleClose = document.getElementById('qs-handle-close');
  const powerBtn = document.getElementById('qs-btn-power');
  const settingsBtn = document.getElementById('qs-btn-settings');
  const clearBtn = document.getElementById('qs-clear-notifs');
  const bSlider = document.getElementById('qs-brightness-slider');

  if (sb) {
    sb.addEventListener('click', () => {
      sounds.click();
      openQuickSettings();
    });
  }
  if (closeBtn) closeBtn.onclick = () => { sounds.click(); closeQuickSettings(); };
  if (handleClose) handleClose.onclick = () => { sounds.click(); closeQuickSettings(); };
  if (shade) {
    shade.addEventListener('click', (e) => {
      if (e.target === shade) closeQuickSettings();
    });
  }
  if (powerBtn) {
    powerBtn.onclick = () => {
      sounds.click();
      closeQuickSettings();
      openPowerMenu();
    };
  }
  if (settingsBtn) {
    settingsBtn.onclick = () => {
      sounds.click();
      closeQuickSettings();
      openFullscreenApp('settings');
    };
  }
  if (clearBtn) {
    clearBtn.onclick = () => {
      sounds.click();
      GameState.notifications = [];
      renderNotificationsList();
      saveGameState();
    };
  }
  if (bSlider) {
    bSlider.addEventListener('input', (e) => {
      GameState.brightness = parseInt(e.target.value, 10);
      const pcEl = document.getElementById('phone-container');
      if (pcEl) pcEl.style.filter = `brightness(${GameState.brightness / 100})`;
      saveGameState();
    });
  }
}

function openQuickSettings() {
  const shade = document.getElementById('os-qs-shade');
  if (!shade) return;
  renderQuickSettingsTiles();
  renderNotificationsList();
  shade.classList.add('active');
}

function closeQuickSettings() {
  const shade = document.getElementById('os-qs-shade');
  if (shade) shade.classList.remove('active');
}

function renderQuickSettingsTiles() {
  const grid = document.getElementById('qs-tiles-grid');
  if (!grid) return;

  const tiles = [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      sub: GameState.netWifi ? '4PDA_5GHz' : 'Отключено',
      active: !!GameState.netWifi,
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.5a11 11 0 0 1 14 0"/><path d="M8.5 16a6 6 0 0 1 7 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>`
    },
    {
      id: 'sim',
      label: '5G Данные',
      sub: GameState.netSim ? 'Tele2 5G' : 'Выкл.',
      active: !!GameState.netSim,
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20M7 20v-6M12 20V8M17 20V4"/></svg>`
    },
    {
      id: 'hz',
      label: `${GameState.displayRefreshRate} Гц`,
      sub: GameState.displayRefreshRate === 120 ? 'Плавность' : 'Эконом 60Гц',
      active: GameState.displayRefreshRate === 120,
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 12l4-4"/></svg>`
    },
    {
      id: 'perf',
      label: 'Режим',
      sub: GameState.perfProfile === 'performance' ? 'Turbo' : (GameState.perfProfile === 'powersave' ? 'Эко' : 'Баланс'),
      active: GameState.perfProfile === 'performance',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
    },
    {
      id: 'usb',
      label: 'USB к ПК',
      sub: GameState.usbConnected ? 'Подключён' : 'Отключён',
      active: !!GameState.usbConnected,
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V7M9 10l3-3 3 3"/><circle cx="12" cy="5" r="2"/></svg>`
    },
    {
      id: 'pc',
      label: 'ПК & 4PDA',
      sub: 'Терминал / ZIP',
      active: false,
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`
    }
  ];

  grid.innerHTML = tiles.map(t => `
    <button class="qs-tile ${t.active ? 'active' : ''}" data-qstile="${t.id}">
      <span class="qs-tile-ic">${t.icon}</span>
      <span class="qs-tile-txt"><b>${t.label}</b><span>${t.sub}</span></span>
    </button>
  `).join('');

  grid.querySelectorAll('[data-qstile]').forEach(btn => {
    btn.onclick = () => {
      sounds.click();
      sounds.vibrate(20);
      const id = btn.dataset.qstile;
      if (id === 'wifi') GameState.netWifi = !GameState.netWifi;
      else if (id === 'sim') GameState.netSim = !GameState.netSim;
      else if (id === 'hz') GameState.displayRefreshRate = GameState.displayRefreshRate === 120 ? 60 : 120;
      else if (id === 'perf') {
        const modes = ['balanced', 'performance', 'powersave'];
        GameState.perfProfile = modes[(modes.indexOf(GameState.perfProfile) + 1) % modes.length];
        if (GameState.perfProfile === 'performance') GameState.displayRefreshRate = 120;
        if (GameState.perfProfile === 'powersave') GameState.displayRefreshRate = 60;
      } else if (id === 'usb') {
        GameState.usbConnected = !GameState.usbConnected;
        updateMiFlashDevice();
      } else if (id === 'pc') {
        closeQuickSettings();
        UI.pcOverlay.classList.add('active');
        updatePcStatusUI();
        return;
      }
      saveGameState();
      updateOsUI();
    };
  });
}

function renderNotificationsList() {
  const list = document.getElementById('qs-notif-list');
  const lsPreview = document.getElementById('ls-notif-preview');
  const notifs = GameState.notifications || [];

  if (list) {
    list.innerHTML = notifs.length
      ? notifs.map(n => `
          <div class="qs-notif-item">
            <b>${n.title} <small style="font-weight:400; color:#64748b; float:right;">${n.time || ''}</small></b>
            <span>${n.msg}</span>
          </div>
        `).join('')
      : '<div style="text-align:center; color:#64748b; font-size:12px; padding:16px 0;">Нет уведомлений</div>';
  }

  if (lsPreview) {
    lsPreview.innerHTML = notifs.slice(0, 2).map(n => `
      <div class="ls-notif-pill">
        <b>${n.title}</b>
        <small>${n.msg}</small>
      </div>
    `).join('');
  }
}

function bindLockscreen() {
  const ls = document.getElementById('os-lockscreen');
  const btn = document.getElementById('ls-unlock-btn');
  if (!ls) return;

  const unlock = () => {
    sounds.click();
    sounds.vibrate(25);
    GameState.isLocked = false;
    ls.classList.remove('active');
    saveGameState();
  };

  if (btn) btn.addEventListener('click', unlock);

  let touchStartY = 0;
  ls.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
  ls.addEventListener('touchend', (e) => {
    if (touchStartY - e.changedTouches[0].clientY > 45) unlock();
  });
}

function bindRecentsView() {
  const recView = document.getElementById('os-recents-view');
  const clearBtn = document.getElementById('btn-recents-clear');
  const closeBtn = document.getElementById('btn-recents-close');

  if (clearBtn) {
    clearBtn.onclick = () => {
      sounds.click();
      GameState.recentApps = [];
      closeFullscreenApp(true);
      closeRecentsView();
      saveGameState();
      showToast('Память очищена', 'Все фоновые приложения закрыты.', 'info');
    };
  }
  if (closeBtn) closeBtn.onclick = () => { sounds.click(); closeRecentsView(); };
  if (recView) {
    recView.addEventListener('click', (e) => {
      if (e.target === recView) closeRecentsView();
    });
  }
}

function openRecentsView() {
  const recView = document.getElementById('os-recents-view');
  const cards = document.getElementById('recents-cards');
  if (!recView || !cards) return;

  const items = GameState.recentApps || [];
  if (items.length === 0) {
    cards.innerHTML = '<div style="text-align:center; color:#94a3b8; margin-top:40px; font-size:13px;">Нет недавних приложений</div>';
  } else {
    cards.innerHTML = items.map(id => {
      const meta = APP_META[id] || { name: id, sub: 'Открытое приложение' };
      return `
        <div class="recent-card" data-reopen="${id}">
          <div class="recent-card-meta">
            <b>${meta.name}</b>
            <span>${meta.sub}</span>
          </div>
          <button class="recent-card-close" data-reclose="${id}" title="Закрыть">✕</button>
        </div>
      `;
    }).join('');

    cards.querySelectorAll('.recent-card').forEach(card => {
      card.onclick = (e) => {
        if (e.target.closest('[data-reclose]')) return;
        sounds.click();
        closeRecentsView();
        openFullscreenApp(card.dataset.reopen);
      };
    });
    cards.querySelectorAll('[data-reclose]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        sounds.click();
        const target = btn.dataset.reclose;
        GameState.recentApps = GameState.recentApps.filter(x => x !== target);
        saveGameState();
        openRecentsView();
      };
    });
  }

  recView.classList.add('active');
}

function closeRecentsView() {
  const recView = document.getElementById('os-recents-view');
  if (recView) recView.classList.remove('active');
}

function bindOsNavigation() {
  document.querySelectorAll('.dock-icon[data-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.click();
      const target = btn.dataset.open;
      if (target === 'phone-app') {
        showDialog({
          title: 'Телефон • *#*#4636#*#*',
          msg: `Модель: ${GameState.model}\nСерийник: ${GameState.serial}\nСеть: 5G NR / LTE (Tele2)\nЗагрузчик: ${GameState.bootloaderUnlocked ? 'Разблокирован' : 'Заблокирован'}`,
          confirmText: 'Закрыть'
        });
      } else {
        openFullscreenApp(target);
      }
    });
  });

  UI.appWindowBack.addEventListener('click', () => closeFullscreenApp(false));
  UI.appWindowClose.addEventListener('click', () => closeFullscreenApp(true));
  const appRecMini = document.getElementById('app-window-recents');
  if (appRecMini) {
    appRecMini.addEventListener('click', () => {
      sounds.click();
      openRecentsView();
    });
  }

  document.getElementById('os-key-back').addEventListener('click', () => { sounds.click(); closeFullscreenApp(false); });
  document.getElementById('os-key-home').addEventListener('click', () => { sounds.click(); closeFullscreenApp(true); closeRecentsView(); });
  document.getElementById('os-key-recents').addEventListener('click', () => {
    sounds.click();
    sounds.vibrate(20);
    openRecentsView();
  });

  const gestureBar = document.getElementById('os-gesture-bar');
  if (gestureBar) {
    let gStartY = 0;
    gestureBar.addEventListener('touchstart', (e) => { gStartY = e.touches[0].clientY; }, { passive: true });
    gestureBar.addEventListener('touchend', (e) => {
      if (gStartY - e.changedTouches[0].clientY > 24) {
        sounds.click();
        openRecentsView();
      } else {
        sounds.click();
        closeFullscreenApp(true);
      }
    });
    gestureBar.addEventListener('click', () => {
      sounds.click();
      if (UI.osAppWindow.classList.contains('active')) closeFullscreenApp(true);
      else openRecentsView();
    });
  }
}

let currentAppBackHandler = null;
let activePubgAnimationId = null;

function closeFullscreenApp(force = false) {
  if (activePubgAnimationId) {
    cancelAnimationFrame(activePubgAnimationId);
    activePubgAnimationId = null;
  }
  if (!force && currentAppBackHandler) {
    const handler = currentAppBackHandler;
    currentAppBackHandler = null;
    handler();
    return;
  }
  GameState.activeAppId = null;
  currentAppBackHandler = null;
  UI.osAppWindow.classList.remove('active');
  UI.osAppWindow.classList.remove('settings-open');
  document.getElementById('phone-container').classList.remove('app-open');
}

function openFullscreenApp(appId) {
  currentAppBackHandler = null;
  GameState.activeAppId = appId;
  GameState.recentApps = [appId, ...(GameState.recentApps || []).filter(x => x !== appId)].slice(0, 8);
  saveGameState();

  UI.osAppWindow.classList.add('active');
  document.getElementById('phone-container').classList.add('app-open');
  const body = UI.appWindowContent;
  body.innerHTML = '';
  body.onclick = null;
  body.oninput = null;
  UI.osAppWindow.classList.toggle('settings-open', appId === 'settings');

  if (appId === 'kernelsu') {
    UI.appWindowTitle.textContent = 'KernelSU Manager v0.9.5';
    renderKernelSUApp(body);
  } else if (appId === 'magisk') {
    UI.appWindowTitle.textContent = 'Magisk Manager v27.0';
    renderMagiskApp(body);
  } else if (appId === 'settings') {
    UI.appWindowTitle.textContent = 'Настройки устройства';
    renderSettingsApp(body);
  } else if (appId === 'forum') {
    UI.appWindowTitle.textContent = '4PDA Форум & Биржа заказов';
    renderForumApp(body);
  } else if (appId === 'fkm') {
    UI.appWindowTitle.textContent = 'Franco Kernel Manager (FKM OC)';
    renderFkmApp(body);
  } else if (appId === 'mtmanager') {
    UI.appWindowTitle.textContent = 'MT Manager (build.prop Editor)';
    renderMtManagerApp(body);
  } else if (appId === 'termux') {
    UI.appWindowTitle.textContent = 'Termux (Bash Shell)';
    renderTermuxApp(body);
  } else if (appId === 'bank') {
    UI.appWindowTitle.textContent = 'СберБанк Онлайн';
    renderBankApp(body);
  } else if (appId === 'pubg') {
    UI.appWindowTitle.textContent = 'PUBG Mobile 120 FPS Arena';
    renderPubgApp(body);
  } else if (appId === 'viper') {
    UI.appWindowTitle.textContent = 'ViPER4Android FX Audio Engine';
    renderViperApp(body);
  } else if (appId === 'lsposed') {
    UI.appWindowTitle.textContent = 'LSPosed Framework (Zygisk)';
    renderLsposedApp(body);
  } else if (appId === 'antutu') {
    UI.appWindowTitle.textContent = 'AnTuTu Benchmark v10';
    renderAntutuApp(body);
  } else if (appId === 'crdroid-mods') {
    UI.appWindowTitle.textContent = 'crDroid Gaming Settings';
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="background:#1e2538; padding:14px; border-radius:10px;">
          <b>Game Turbo 120 Гц</b>
          <p style="color:#22c55e; font-size:12px; margin-top:4px;">Частота обновления дисплея зафиксирована на 120 Hz</p>
        </div>
        <div style="background:#1e2538; padding:14px; border-radius:10px;">
          <b>Профиль CPU Overclock</b>
          <p style="color:#ff9900; font-size:12px; margin-top:4px;">${GameState.kernel === 'stormbreaker' ? 'Частота 3.2 GHz (StormBreaker Extreme)' : 'Частота 2.96 GHz (Standard)'}</p>
        </div>
      </div>
    `;
  } else if (appId === 'kali-tools') {
    UI.appWindowTitle.textContent = 'Kali NetHunter Suite';
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="background:#0f172a; padding:14px; border-radius:10px; border:1px solid #0f766e;">
          <b>NetHunter chroot</b>
          <p style="color:#00f2fe; font-size:12px; margin-top:4px;">Запустите Termux и введите 'nethunter' или 'nh' для входа в root chroot!</p>
        </div>
        <div style="background:#0f172a; padding:14px; border-radius:10px;">
          <b>Беспроводные адаптеры</b>
          <p style="color:#94a3b8; font-size:12px;">Драйверы Atheros / RTL8812AU загружены в ядро.</p>
        </div>
      </div>
    `;
  }
}

// --- APP: KERNELSU MANAGER ---
function renderKernelSUApp(container) {
  let activeTab = 'status';

  const renderInner = () => {
    container.innerHTML = `
      <div class="ksu-card">
        <div class="ksu-header-badge">
          <div class="ksu-icon-big"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg></div>
          <div>
            <b style="font-size:16px;">KernelSU</b>
            <div><span class="ksu-status-tag ${GameState.ksuWorking ? '' : 'not-installed'}">${GameState.ksuWorking ? 'Работает (LKM Kernel Mode)' : 'Не установлено'}</span></div>
          </div>
        </div>
        <div style="margin-top:12px; font-size:11.5px; color:#cbd5e1; line-height:1.6;">
          <b>Ядро:</b> ${GameState.kernelVersion}<br>
          <b>Версия KSU:</b> v0.9.5 (11872)<br>
          <b>Режим безопасности:</b> Kernel Hooked Syscalls
        </div>
      </div>

      <div class="ksu-tabs-row">
        <button class="ksu-tab-pill ${activeTab === 'status' ? 'active' : ''}" id="ksu-tab-btn-status">Главная</button>
        <button class="ksu-tab-pill ${activeTab === 'su' ? 'active' : ''}" id="ksu-tab-btn-su">Суперпользователь</button>
        <button class="ksu-tab-pill ${activeTab === 'modules' ? 'active' : ''}" id="ksu-tab-btn-modules">Модули</button>
      </div>

      <div id="ksu-tab-content"></div>
    `;

    document.getElementById('ksu-tab-btn-status').onclick = () => { activeTab = 'status'; renderInner(); };
    document.getElementById('ksu-tab-btn-su').onclick = () => { activeTab = 'su'; renderInner(); };
    document.getElementById('ksu-tab-btn-modules').onclick = () => { activeTab = 'modules'; renderInner(); };

    const content = document.getElementById('ksu-tab-content');
    if (activeTab === 'status') {
      content.innerHTML = `
        <div style="background:#1e293b; padding:14px; border-radius:10px; font-size:12px; line-height:1.6;">
          <b>Особенности KernelSU:</b><br>
          • Root работает полностью внутри пространства ядра (Kernel Space).<br>
          • Приложения без root-доступа даже не могут обнаружить бинарник <code>su</code>!<br>
          • <b>Unmount модулей:</b> Вы можете полностью скрыть root от банковских приложений в 1 клик.
        </div>
      `;
    } else if (activeTab === 'su') {
      content.innerHTML = `
        <div style="margin-bottom:8px; font-size:11.5px; color:#888;">Приложения с правами Superuser и изоляция:</div>
        <div class="ksu-app-item">
          <div>
            <b>Termux (com.termux)</b>
            <div style="font-size:10px; color:#aaa;">UID: 10148 • Доступ к sh/su</div>
          </div>
          <input type="checkbox" id="chk-su-termux" ${GameState.ksuSuperuserApps.has('termux') ? 'checked' : ''} style="width:20px; height:20px; cursor:pointer;">
        </div>

        <div class="ksu-app-item">
          <div>
            <b>СберБанк (ru.sberbankmobile)</b>
            <div style="font-size:10px; color:#22c55e;">Изолировать root (Unmount)</div>
          </div>
          <input type="checkbox" id="chk-unmount-bank" ${GameState.ksuUnmountRoot.has('bank') ? 'checked' : ''} style="width:20px; height:20px; cursor:pointer;">
        </div>

        <div class="ksu-app-item">
          <div>
            <b>PUBG Mobile (com.tencent.ig)</b>
            <div style="font-size:10px; color:#22c55e;">Изолировать root от античита</div>
          </div>
          <input type="checkbox" id="chk-unmount-pubg" ${GameState.ksuUnmountRoot.has('pubg') ? 'checked' : ''} style="width:20px; height:20px; cursor:pointer;">
        </div>
      `;

      document.getElementById('chk-su-termux').onchange = (e) => {
        sounds.click();
        if (e.target.checked) GameState.ksuSuperuserApps.add('termux');
        else GameState.ksuSuperuserApps.delete('termux');
        checkQuest('ksu_root');
      };
      document.getElementById('chk-unmount-bank').onchange = (e) => {
        sounds.click();
        if (e.target.checked) GameState.ksuUnmountRoot.add('bank');
        else GameState.ksuUnmountRoot.delete('bank');
        checkQuest('bank');
      };
      document.getElementById('chk-unmount-pubg').onchange = (e) => {
        sounds.click();
        if (e.target.checked) GameState.ksuUnmountRoot.add('pubg');
        else GameState.ksuUnmountRoot.delete('pubg');
      };
    } else if (activeTab === 'modules') {
      const activeList = Array.from(GameState.modules);
      if (activeList.length === 0) {
        content.innerHTML = '<div style="color:#888; font-size:12px; padding:12px;">(Модули не установлены. Прошейте PlayIntegrityFix или Shamiko в рекавери!)</div>';
      } else {
        content.innerHTML = activeList.map(m => `
          <div class="ksu-app-item">
            <div>
              <b>${m}</b>
              <div style="font-size:10px; color:#22c55e;">Модуль активен</div>
            </div>
            <span style="color:#22c55e; font-size:12px; font-weight:bold;">Вкл</span>
          </div>
        `).join('');
      }
    }
  };

  renderInner();
}

// --- APP: MAGISK MANAGER ---
function renderMagiskApp(container) {
  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <div style="background:#1b2336; border:1px solid #2d3b5c; border-radius:12px; padding:18px; text-align:center;">
        <div style="display:flex;justify-content:center;"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8.5 14c1.5 1.6 5.5 1.6 7 0"/><circle cx="9" cy="10" r="1" fill="#38bdf8"/><circle cx="15" cy="10" r="1" fill="#38bdf8"/></svg></div>
        <b style="font-size:16px; display:block; margin-top:6px;">Magisk v27.0</b>
        <span style="color:#00e676; font-size:12px;">Установлен (Ramdisk Patch)</span>
      </div>

      <div style="background:#1b2336; border-radius:12px; padding:14px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <b>Zygisk</b>
          <div style="font-size:11px; color:#888;">Запуск модулей в системном процессе Zygote</div>
        </div>
        <input type="checkbox" id="chk-zygisk" ${GameState.magiskZygisk ? 'checked' : ''} style="width:20px; height:20px; cursor:pointer;">
      </div>

      <div style="background:#1b2336; border-radius:12px; padding:14px;">
        <b>Установленные модули:</b>
        <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">
          ${Array.from(GameState.modules).map(m => `
            <div style="background:#243048; padding:10px; border-radius:8px; font-size:12px; display:flex; justify-content:space-between;">
              <span>${m}</span>
              <span style="color:#00e676; font-weight:bold;">Активен</span>
            </div>
          `).join('') || '<div style="color:#888; font-size:12px;">(Нет активных модулей)</div>'}
        </div>
      </div>
    </div>
  `;

  document.getElementById('chk-zygisk').addEventListener('change', (e) => {
    sounds.click();
    GameState.magiskZygisk = e.target.checked;
    sounds.vibrate(30);
    saveGameState();
    showToast('Magisk', GameState.magiskZygisk ? 'Zygisk включён (активируется после перезагрузки).' : 'Zygisk выключен.', 'info');
  });
}

// --- APP: VIPER4ANDROID FX ---
function renderViperApp(container) {
  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px;">
      <div style="background:#192233; padding:14px; border-radius:12px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <b style="font-size:15px; color:#6366f1;">Master Power</b>
          <div style="font-size:11px; color:#aaa;">Главный звуковой процессор V4A</div>
        </div>
        <input type="checkbox" checked style="width:22px; height:22px;">
      </div>

      <div class="viper-slider-row">
        <div>
          <b>ViPER Bass (Усиление низких)</b>
          <div style="font-size:10px; color:#888;">Natural Bass / 60 Hz</div>
        </div>
        <input type="range" min="0" max="100" value="85">
      </div>

      <div class="viper-slider-row">
        <div>
          <b>ViPER Clarity (Кристальный звук)</b>
          <div style="font-size:10px; color:#888;">Ozone+ High-definition</div>
        </div>
        <input type="range" min="0" max="100" value="70">
      </div>

      <div style="background:#192233; padding:14px; border-radius:12px;">
        <b>10-полосный эквалайзер:</b>
        <div style="display:flex; justify-content:space-around; align-items:flex-end; height:100px; margin-top:12px;">
          <div style="width:12px; height:60px; background:#6366f1; border-radius:4px;"></div>
          <div style="width:12px; height:80px; background:#6366f1; border-radius:4px;"></div>
          <div style="width:12px; height:45px; background:#6366f1; border-radius:4px;"></div>
          <div style="width:12px; height:55px; background:#6366f1; border-radius:4px;"></div>
          <div style="width:12px; height:75px; background:#6366f1; border-radius:4px;"></div>
          <div style="width:12px; height:90px; background:#6366f1; border-radius:4px;"></div>
          <div style="width:12px; height:65px; background:#6366f1; border-radius:4px;"></div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:9px; color:#888; margin-top:6px;">
          <span>31Hz</span><span>125Hz</span><span>500Hz</span><span>2kHz</span><span>8kHz</span><span>16kHz</span>
        </div>
      </div>
    </div>
  `;
}

// --- APP: LSPOSED FRAMEWORK ---
function renderLsposedApp(container) {
  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px;">
      <div style="background:#1e1b4b; border:1px solid #4338ca; padding:16px; border-radius:12px; text-align:center;">
        <div style="display:flex;justify-content:center;"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="12" x2="4" y2="8"/><line x1="8" y1="16" x2="8" y2="4"/><line x1="12" y1="14" x2="12" y2="6"/><line x1="16" y1="18" x2="16" y2="3"/><line x1="20" y1="13" x2="20" y2="7"/></svg></div>
        <b style="font-size:16px; display:block; margin-top:4px;">LSPosed v1.9.2</b>
        <span style="color:#22c55e; font-size:12px;">Zygote Hooking Active</span>
      </div>

      <div style="background:#1e293b; padding:14px; border-radius:12px;">
        <b>Активированные Xposed модули:</b>
        <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">
          <div style="background:#0f172a; padding:10px; border-radius:8px; display:flex; justify-content:space-between;">
            <div>
              <b>Core Patch</b>
              <div style="font-size:10px; color:#aaa;">Отключение проверки подписи APK</div>
            </div>
            <span style="color:#22c55e; font-weight:bold;">Вкл</span>
          </div>
          <div style="background:#0f172a; padding:10px; border-radius:8px; display:flex; justify-content:space-between;">
            <div>
              <b>Disable-Flag-Secure</b>
              <div style="font-size:10px; color:#aaa;">Скриншоты в банковских приложениях</div>
            </div>
            <span style="color:#22c55e; font-weight:bold;">Вкл</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// --- APP: PLAYABLE PUBG MOBILE 120 FPS MINI-GAME ---
function renderPubgApp(container) {
  if (activePubgAnimationId) {
    cancelAnimationFrame(activePubgAnimationId);
    activePubgAnimationId = null;
  }

  const is120 = GameState.displayRefreshRate === 120 && (GameState.cpuFreq >= 2.96 || GameState.rom === 'crdroid' || GameState.kernel === 'stormbreaker');
  const maxFps = is120 ? 120 : 60;

  container.innerHTML = `
    <div class="pubg-game-wrapper">
      <div class="pubg-hud-bar">
        <div>HP: <b id="pubg-hp-val" style="color:#00e676;">100%</b></div>
        <div>Очки: <b id="pubg-score-val" style="color:#f59e0b;">0</b></div>
        <div><span id="pubg-fps-indicator" style="color:#38bdf8; font-weight:bold;">${maxFps} FPS</span></div>
        <div><span id="pubg-temp-val" style="color:#ef4444;">${GameState.cpuTemp.toFixed(1)}°C</span></div>
      </div>

      <div class="pubg-canvas-frame">
        <canvas id="pubg-canvas" width="340" height="240"></canvas>
        <div id="pubg-game-over-overlay" style="display:none; position:absolute; inset:0; background:rgba(0,0,0,0.85); flex-direction:column; align-items:center; justify-content:center; gap:12px; z-index:10;">
          <div style="font-size:24px; font-weight:900; color:#ef4444;">ВЫ ПОГИБЛИ</div>
          <div style="font-size:13px; color:#cbd5e1;">Итоговый счет: <b id="final-pubg-score" style="color:#f59e0b;">0</b></div>
          <button id="btn-pubg-restart" class="rec-big-btn success" style="width:auto; padding:8px 24px;">Возродиться в зоне</button>
        </div>
      </div>

      <div class="pubg-controls">
        <div class="pubg-dpad">
          <div></div>
          <button class="dpad-btn" id="dpad-up">▲</button>
          <div></div>
          <button class="dpad-btn" id="dpad-left">◀</button>
          <button class="dpad-btn" id="dpad-down">▼</button>
          <button class="dpad-btn" id="dpad-right">▶</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:4px; font-size:10px; color:#64748b; text-align:center;">
          <div>Управление: D-Pad / Тап</div>
          <div>Разгон CPU: <b>${GameState.cpuFreq} GHz</b></div>
          <div>Частота: <b>${is120 ? '120 FPS Extreme' : '60 FPS Normal'}</b></div>
        </div>

        <button class="pubg-fire-btn" id="btn-pubg-fire">
          ОГОНЬ
        </button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('pubg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let player = {
    x: 170,
    y: 120,
    radius: 12,
    hp: 100,
    speed: GameState.cpuFreq >= 3.2 ? 3.5 : 2.5,
    angle: 0
  };

  let bullets = [];
  let enemies = [];
  let particles = [];
  let score = 0;
  let isGameOver = false;

  let lastTime = performance.now();
  let frameCount = 0;
  let lastFpsUpdate = performance.now();
  let currentFps = maxFps;

  const keys = { up: false, down: false, left: false, right: false };

  function setupDpadBtn(id, dir) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = (e) => { e.preventDefault(); keys[dir] = true; };
    const end = (e) => { e.preventDefault(); keys[dir] = false; };
    el.addEventListener('mousedown', start);
    el.addEventListener('mouseup', end);
    el.addEventListener('touchstart', start, { passive: false });
    el.addEventListener('touchend', end);
  }
  setupDpadBtn('dpad-up', 'up');
  setupDpadBtn('dpad-down', 'down');
  setupDpadBtn('dpad-left', 'left');
  setupDpadBtn('dpad-right', 'right');

  function fireBullet() {
    if (isGameOver) return;
    sounds.beep(750, 0.04, 'square', 0.08);
    sounds.vibrate(15);

    let targetX = player.x + Math.cos(player.angle) * 100;
    let targetY = player.y + Math.sin(player.angle) * 100;
    if (enemies.length > 0) {
      let nearest = enemies[0];
      let minDist = 9999;
      enemies.forEach(e => {
        let d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < minDist) { minDist = d; nearest = e; }
      });
      targetX = nearest.x;
      targetY = nearest.y;
    }

    const angle = Math.atan2(targetY - player.y, targetX - player.x);
    player.angle = angle;
    const bSpeed = GameState.cpuFreq >= 3.2 ? 9 : 6.5;
    bullets.push({
      x: player.x + Math.cos(angle) * (player.radius + 4),
      y: player.y + Math.sin(angle) * (player.radius + 4),
      vx: Math.cos(angle) * bSpeed,
      vy: Math.sin(angle) * bSpeed,
      radius: 3.5
    });

    if (GameState.cpuFreq >= 3.2) {
      bullets.push({
        x: player.x + Math.cos(angle + 0.15) * (player.radius + 4),
        y: player.y + Math.sin(angle + 0.15) * (player.radius + 4),
        vx: Math.cos(angle + 0.15) * bSpeed,
        vy: Math.sin(angle + 0.15) * bSpeed,
        radius: 3
      });
    }
  }

  const fireBtn = document.getElementById('btn-pubg-fire');
  fireBtn.addEventListener('click', (e) => { e.preventDefault(); fireBullet(); });
  fireBtn.addEventListener('touchstart', (e) => { e.preventDefault(); fireBullet(); }, { passive: false });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const clickY = (e.clientY - rect.top) * (canvas.height / rect.height);
    player.angle = Math.atan2(clickY - player.y, clickX - player.x);
    fireBullet();
  });

  let spawnTimer = 0;
  function spawnEnemy() {
    const edge = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (edge === 0) { x = Math.random() * canvas.width; y = -10; }
    else if (edge === 1) { x = canvas.width + 10; y = Math.random() * canvas.height; }
    else if (edge === 2) { x = Math.random() * canvas.width; y = canvas.height + 10; }
    else { x = -10; y = Math.random() * canvas.height; }

    enemies.push({
      x: x,
      y: y,
      hp: 2,
      maxHp: 2,
      speed: 1.0 + Math.random() * 0.8,
      radius: 11
    });
  }

  function addParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 3;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1.0,
        color: color
      });
    }
  }

  function loop(timestamp) {
    if (!document.getElementById('pubg-canvas')) return;

    const delta = timestamp - lastTime;
    lastTime = timestamp;
    frameCount++;

    if (timestamp - lastFpsUpdate >= 400) {
      const measured = Math.round((frameCount * 1000) / (timestamp - lastFpsUpdate));
      currentFps = Math.min(measured, maxFps);
      frameCount = 0;
      lastFpsUpdate = timestamp;
      const fpsEl = document.getElementById('pubg-fps-indicator');
      if (fpsEl) {
        fpsEl.textContent = `${currentFps} FPS`;
        fpsEl.style.color = currentFps >= 110 ? '#00e676' : (currentFps >= 55 ? '#38bdf8' : '#f59e0b');
      }
    }

    if (!isGameOver) {
      if (keys.up && player.y > player.radius) player.y -= player.speed;
      if (keys.down && player.y < canvas.height - player.radius) player.y += player.speed;
      if (keys.left && player.x > player.radius) player.x -= player.speed;
      if (keys.right && player.x < canvas.width - player.radius) player.x += player.speed;

      spawnTimer += delta;
      if (spawnTimer >= (GameState.cpuFreq >= 3.2 ? 900 : 1300)) {
        spawnTimer = 0;
        spawnEnemy();
      }

      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) {
          bullets.splice(i, 1);
          continue;
        }

        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (Math.hypot(b.x - e.x, b.y - e.y) < b.radius + e.radius) {
            e.hp--;
            addParticles(b.x, b.y, '#f59e0b');
            bullets.splice(i, 1);
            if (e.hp <= 0) {
              addParticles(e.x, e.y, '#ef4444');
              enemies.splice(j, 1);
              score += 100;
              sounds.beep(220, 0.08, 'triangle', 0.1);
              const scoreEl = document.getElementById('pubg-score-val');
              if (scoreEl) scoreEl.textContent = score;
              if (score >= 500) checkQuest('fps120');
            }
            break;
          }
        }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const angle = Math.atan2(player.y - e.y, player.x - e.x);
        e.x += Math.cos(angle) * e.speed;
        e.y += Math.sin(angle) * e.speed;

        if (Math.hypot(player.x - e.x, player.y - e.y) < player.radius + e.radius) {
          player.hp -= 15;
          sounds.beep(140, 0.12, 'sawtooth', 0.15);
          sounds.vibrate(40);
          addParticles(player.x, player.y, '#ff3366');
          enemies.splice(i, 1);
          const hpEl = document.getElementById('pubg-hp-val');
          if (hpEl) {
            hpEl.textContent = `${Math.max(0, player.hp)}%`;
            hpEl.style.color = player.hp > 50 ? '#00e676' : (player.hp > 25 ? '#f59e0b' : '#ef4444');
          }

          if (player.hp <= 0) {
            isGameOver = true;
            sounds.errorTone();
            document.getElementById('pubg-game-over-overlay').style.display = 'flex';
            document.getElementById('final-pubg-score').textContent = score;
          }
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(30, 45, 70, 0.4)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1.0;

    ctx.fillStyle = GameState.cpuFreq >= 3.2 ? '#00f2fe' : '#fbbf24';
    ctx.shadowBlur = 8;
    ctx.shadowColor = ctx.fillStyle;
    bullets.forEach(b => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    enemies.forEach(e => {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fee2e2';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#000';
      ctx.fillRect(e.x - 3, e.y - 2, 2, 2);
      ctx.fillRect(e.x + 1, e.y - 2, 2, 2);
    });

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, -3, 16, 6);

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();

    activePubgAnimationId = requestAnimationFrame(loop);
  }

  activePubgAnimationId = requestAnimationFrame(loop);

  document.getElementById('btn-pubg-restart').onclick = () => {
    sounds.click();
    player.hp = 100;
    player.x = 170;
    player.y = 120;
    bullets = [];
    enemies = [];
    particles = [];
    score = 0;
    isGameOver = false;
    document.getElementById('pubg-game-over-overlay').style.display = 'none';
    document.getElementById('pubg-hp-val').textContent = '100%';
    document.getElementById('pubg-score-val').textContent = '0';
  };
}

// --- APP: FRANCO KERNEL MANAGER (FKM OC) ---
function renderFkmApp(container) {
  function render() {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="background:#151c2a; border:1px solid #233147; border-radius:14px; padding:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b>Qualcomm Snapdragon 860</b>
            <span style="font-size:10px; color:#00e676; font-weight:800; background:rgba(0,230,118,0.15); padding:2px 8px; border-radius:10px;">8 CORES ONLINE</span>
          </div>

          <div class="fkm-core-grid">
            <div class="fkm-core-card">
              <div class="fkm-core-label">Core 0-1</div>
              <div class="fkm-core-mhz">1.8 GHz</div>
            </div>
            <div class="fkm-core-card">
              <div class="fkm-core-label">Core 2-3</div>
              <div class="fkm-core-mhz">1.8 GHz</div>
            </div>
            <div class="fkm-core-card">
              <div class="fkm-core-label">Core 4-6</div>
              <div class="fkm-core-mhz">2.42 GHz</div>
            </div>
            <div class="fkm-core-card" style="border-color:#38bdf8;">
              <div class="fkm-core-label" style="color:#38bdf8;">Prime 7</div>
              <div class="fkm-core-mhz" style="color:#00f2fe;">${GameState.cpuFreq.toFixed(2)} GHz</div>
            </div>
          </div>

          <div style="font-size:11px; color:#94a3b8; display:flex; justify-content:space-between; margin-top:6px;">
            <span>Текущее ядро: <b style="color:#fff;">${GameState.kernelVersion}</b></span>
            <span>GPU: <b style="color:#00e676;">${GameState.gpuFreq} MHz</b></span>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-header">Максимальная частота CPU Prime Core</div>
          <div style="padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
            <div class="settings-tile-grid">
              <div class="settings-tile ${GameState.cpuFreq === 1.8 ? 'active' : ''}" data-freq="1.8">
                <div class="settings-tile-title">1.80 GHz</div>
                <div class="settings-tile-sub">Эко</div>
              </div>
              <div class="settings-tile ${GameState.cpuFreq === 2.42 ? 'active' : ''}" data-freq="2.42">
                <div class="settings-tile-title">2.42 GHz</div>
                <div class="settings-tile-sub">Штат</div>
              </div>
              <div class="settings-tile ${GameState.cpuFreq === 2.96 ? 'active' : ''}" data-freq="2.96">
                <div class="settings-tile-title">2.96 GHz</div>
                <div class="settings-tile-sub">Stock Max</div>
              </div>
            </div>
            <div class="settings-tile ${GameState.cpuFreq === 3.20 ? 'active' : ''}" data-freq="3.2" style="border-color:#ef4444; background:rgba(239,68,68,0.1);">
              <div class="settings-tile-title" style="color:#ef4444;">3.20 GHz Extreme OC (StormBreaker)</div>
              <div class="settings-tile-sub">Максимальный оверклок для 120 FPS в PUBG и рекорда AnTuTu</div>
            </div>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-header">Частота Adreno 640 & Говернор</div>
          <div style="padding:12px 14px; display:flex; flex-direction:column; gap:10px;">
            <div>
              <div style="font-size:11px; color:#888; margin-bottom:6px;">Частота GPU:</div>
              <div style="display:flex; gap:8px;">
                <button class="fkm-gov-chip ${GameState.gpuFreq === 675 ? 'active' : ''}" data-gpufreq="675">675 MHz (Default)</button>
                <button class="fkm-gov-chip ${GameState.gpuFreq === 750 ? 'active' : ''}" data-gpufreq="750">750 MHz (Turbo)</button>
                <button class="fkm-gov-chip ${GameState.gpuFreq === 825 ? 'active' : ''}" data-gpufreq="825">825 MHz (Max OC)</button>
              </div>
            </div>

            <div>
              <div style="font-size:11px; color:#888; margin-bottom:6px;">CPU Governor (Планировщик):</div>
              <div style="display:flex; gap:8px;">
                <button class="fkm-gov-chip ${GameState.cpuGovernor === 'schedutil' ? 'active' : ''}" data-gov="schedutil">schedutil</button>
                <button class="fkm-gov-chip ${GameState.cpuGovernor === 'performance' ? 'active' : ''}" data-gov="performance">performance</button>
                <button class="fkm-gov-chip ${GameState.cpuGovernor === 'powersave' ? 'active' : ''}" data-gov="powersave">powersave</button>
              </div>
            </div>
          </div>
        </div>

        <button id="btn-apply-fkm" class="rec-big-btn success" style="margin-top:6px;">
          Применить настройки ядра
        </button>
      </div>
    `;

    container.querySelectorAll('[data-freq]').forEach(tile => {
      tile.onclick = () => {
        sounds.click();
        GameState.cpuFreq = parseFloat(tile.dataset.freq);
        render();
      };
    });

    container.querySelectorAll('[data-gpufreq]').forEach(btn => {
      btn.onclick = () => {
        sounds.click();
        GameState.gpuFreq = parseInt(btn.dataset.gpufreq);
        render();
      };
    });

    container.querySelectorAll('[data-gov]').forEach(btn => {
      btn.onclick = () => {
        sounds.click();
        GameState.cpuGovernor = btn.dataset.gov;
        render();
      };
    });

    document.getElementById('btn-apply-fkm').onclick = () => {
      sounds.bootChime();
      sounds.vibrate(60);
      let temp = 32.0 + (GameState.cpuFreq - 1.8) * 6.8 + (GameState.gpuFreq - 675) * 0.03;
      if (GameState.cpuGovernor === 'performance') temp += 4.2;
      if (GameState.cpuGovernor === 'powersave') temp -= 3.5;
      if (GameState.kernel === 'ngk_ksu') temp -= 2.2;
      if (GameState.kernel === 'stormbreaker') temp -= 1.5;
      GameState.cpuTemp = Math.max(28.0, Math.min(54.5, temp));
      saveGameState();
      updateOsUI();

      const throttleWarn = GameState.cpuTemp >= 46 && GameState.kernel === 'stock'
        ? ' Внимание: без кастомного ядра возможен троттлинг!'
        : '';
      showToast(
        'FKM: Частоты применены',
        `CPU ${GameState.cpuFreq.toFixed(2)} GHz • GPU ${GameState.gpuFreq} MHz • ${GameState.cpuGovernor} (${GameState.cpuTemp.toFixed(1)}°C).${throttleWarn}`,
        GameState.cpuTemp >= 47 && GameState.kernel === 'stock' ? 'warning' : 'success'
      );
      if (GameState.cpuFreq >= 3.20) {
        checkQuest('fps120');
      }
    };
  }

  render();
}

// --- PROCEDURAL 4PDA CLIENT ORDERS GENERATOR ---
const CLIENT_ORDER_TEMPLATES = [
  {
    key: 'pixel_bank',
    title: 'Pixel для повседневки и банков',
    client: 'Дмитрий_MSK',
    desc: 'Нужен чистый PixelOS 14 + ядро NoGravity + работающий СберБанк (Unmount / PlayIntegrity).',
    rewardRep: 55,
    check: () => GameState.rom === 'pixel' && GameState.kernel === 'ngk_ksu' && (GameState.ksuUnmountRoot.has('bank') || GameState.modules.has('PlayIntegrityFix'))
  },
  {
    key: 'crdroid_pubg',
    title: 'Максимум FPS для киберспорта',
    client: 'Artyom_GG',
    desc: 'Прошить crDroid 10.5 + StormBreaker Kernel + 120 Гц и разогнать CPU до 3.20 GHz.',
    rewardRep: 70,
    check: () => GameState.rom === 'crdroid' && GameState.kernel === 'stormbreaker' && GameState.displayRefreshRate === 120 && GameState.cpuFreq >= 3.2
  },
  {
    key: 'kali_pentest',
    title: 'Карманная станция NetHunter',
    client: 'NullByte_0x',
    desc: 'Установить Kali NetHunter + KernelSU + выдать root для Termux.',
    rewardRep: 65,
    check: () => GameState.rom === 'kali' && GameState.ksuWorking && GameState.ksuSuperuserApps.has('termux')
  },
  {
    key: 'lineage_privacy',
    title: 'Приватный AOSP без слежки',
    client: 'LibreUser',
    desc: 'Установить LineageOS 21 + SELinux Enforcing + частный DNS.',
    rewardRep: 50,
    check: () => GameState.rom === 'lineage' && GameState.selinuxMode === 'enforcing' && !!GameState.privateDns
  },
  {
    key: 'evolution_audio',
    title: 'Кастом под музыку и интерфейс',
    client: 'Audiophile_77',
    desc: 'Прошить Evolution X 8.5 + Root + модуль ViPER4Android FX + OrangeFox Recovery.',
    rewardRep: 65,
    check: () => GameState.rom === 'evolution' && GameState.modules.has('ViPER4Android') && GameState.recoveryType === 'orangefox' && (GameState.ksuWorking || GameState.magiskInstalled)
  },
  {
    key: 'lsposed_tweak',
    title: 'Антидетект + Xposed среда',
    client: 'Modder_Pro',
    desc: 'Активировать LSPosed Framework + PlayIntegrityFix на любой кастомной ОС.',
    rewardRep: 60,
    check: () => GameState.rom !== 'stock' && GameState.modules.has('LSPosed') && GameState.modules.has('PlayIntegrityFix') && (GameState.ksuWorking || GameState.magiskInstalled)
  }
];

function rollNewClientOrder() {
  const idx = Math.floor(Math.random() * CLIENT_ORDER_TEMPLATES.length);
  const tpl = CLIENT_ORDER_TEMPLATES[idx];
  GameState.activeClientOrder = {
    id: `dyn_${Date.now()}`,
    key: tpl.key,
    title: tpl.title,
    client: tpl.client,
    desc: tpl.desc,
    rewardRep: tpl.rewardRep
  };
  saveGameState();
}

// --- APP: 4PDA FORUM & CLIENT ORDERS ---
function renderForumApp(container) {
  let activeTab = 'threads';

  function render() {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div class="forum-tabs">
          <button class="forum-tab ${activeTab === 'threads' ? 'active' : ''}" data-ftab="threads">
            <span>Темы & FAQ</span>
          </button>
          <button class="forum-tab ${activeTab === 'orders' ? 'active' : ''}" data-ftab="orders">
            <span>Биржа заказов</span>
          </button>
          <button class="forum-tab ${activeTab === 'profile' ? 'active' : ''}" data-ftab="profile">
            <span>Профиль [ +${GameState.modderReputation} ]</span>
          </button>
        </div>

        <div id="forum-content"></div>
      </div>
    `;

    container.querySelectorAll('[data-ftab]').forEach(tab => {
      tab.onclick = () => {
        sounds.click();
        activeTab = tab.dataset.ftab;
        render();
      };
    });

    const body = document.getElementById('forum-content');

    if (activeTab === 'threads') {
      renderThreads(body);
    } else if (activeTab === 'orders') {
      renderOrders(body);
    } else {
      renderProfile(body);
    }
  }

  function renderThreads(body) {
    body.innerHTML = `
      <div class="forum-thread-card">
        <div class="forum-user-badge">
          <div class="forum-user-avatar-mini">N</div>
          <span>Noob_Poco_2026</span>
          <span class="forum-rep-pill">[ - | +2 ]</span>
          <span style="color:#64748b; font-size:10px; margin-left:auto;">5 мин назад • #482</span>
        </div>
        <div style="font-weight:700; color:#fff; font-size:13px;">
          SOS! Окирпичил Poco X3 Pro после прошивки PixelOS! Висит Qualcomm CrashDump!
        </div>
        <div class="pda-quote">
          <div class="pda-quote-title">Цитата (Noob_Poco_2026):</div>
          <div class="pda-quote-body">
            Мужики, накатил архив поверх стока, не сделал Format Data и словил черный экран с дампом. Что делать, плату в утиль или реболл?!
          </div>
        </div>
        ${GameState.solvedForumThreads.has('thread1') ? `
          <div style="background:#064e3b; border:1px solid #059669; padding:8px 12px; border-radius:6px; color:#34d399; font-size:11px;">
            ✓ Вы ответили: «Переведи в Fastboot, открой TWRP и сделай Format Data yes». Автор поднял репутацию (+25)!
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:6px; margin-top:4px;">
            <button class="forum-reply-option" id="btn-ans-1a">
              [Совет] «Зажми Power + Vol- для входа в Fastboot, прошей TWRP и сделай Format Data с вводом 'yes' для снятия шифрования»
            </button>
            <button class="forum-reply-option" id="btn-ans-1b">
              [Флуд] «Выбрось в помойку и не трогай прошивки, если читать шапку темы не умеешь»
            </button>
          </div>
        `}
      </div>

      <div class="forum-thread-card">
        <div class="forum-user-badge">
          <div class="forum-user-avatar-mini">C</div>
          <span>Cybersport_Dimon</span>
          <span class="forum-rep-pill">[ - | +84 ]</span>
          <span style="color:#64748b; font-size:10px; margin-left:auto;">12 мин назад • #483</span>
        </div>
        <div style="font-weight:700; color:#fff; font-size:13px;">
          Какое ядро шить для стабильных 120 FPS в PUBG без троттлинга?
        </div>
        <div class="pda-quote">
          <div class="pda-quote-title">Цитата (Cybersport_Dimon):</div>
          <div class="pda-quote-body">
            Стоковое ядро HyperOS сбрасывает частоты до 1.5 ГГц при нагреве, в катках фпс падает до 45. Какое кастомное ядро держит частоту?
          </div>
        </div>
        ${GameState.solvedForumThreads.has('thread2') ? `
          <div style="background:#064e3b; border:1px solid #059669; padding:8px 12px; border-radius:6px; color:#34d399; font-size:11px;">
            ✓ Вы ответили: «Шей StormBreaker Kernel с разгоном до 3.2 ГГц и GPU 825 МГц». Модератор закрепил пост в шапке темы (+30 Репутации)!
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:6px; margin-top:4px;">
            <button class="forum-reply-option" id="btn-ans-2a">
              [Совет] «Прошей StormBreaker Kernel через TWRP: разгон до 3.20 GHz Prime и Adreno 825 MHz держат стабильные 120 FPS»
            </button>
            <button class="forum-reply-option" id="btn-ans-2b">
              [Флуд] «Положи телефон в морозилку во время катки»
            </button>
          </div>
        `}
      </div>

      <div class="forum-thread-card">
        <div class="forum-user-badge">
          <div class="forum-user-avatar-mini">A</div>
          <span>Alexey_Banker</span>
          <span class="forum-rep-pill">[ - | +42 ]</span>
          <span style="color:#64748b; font-size:10px; margin-left:auto;">28 мин назад • #484</span>
        </div>
        <div style="font-weight:700; color:#fff; font-size:13px;">
          СберБанк видит Magisk даже со Shamiko! Как пройти Play Integrity?
        </div>
        <div class="pda-quote">
          <div class="pda-quote-title">Цитата (Alexey_Banker):</div>
          <div class="pda-quote-body">
            Google обновил DroidGuard, Magisk Hide палится через системные вызовы. Как заставить Сбер работать с рутом?
          </div>
        </div>
        ${GameState.solvedForumThreads.has('thread3') ? `
          <div style="background:#064e3b; border:1px solid #059669; padding:8px 12px; border-radius:6px; color:#34d399; font-size:11px;">
            ✓ Вы ответили: «Переходи на KernelSU и активируй Unmount Root для Сбера». Решение признано лучшим в ветке (+35 Репутации)!
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:6px; margin-top:4px;">
            <button class="forum-reply-option" id="btn-ans-3a">
              [Совет] «Переходи на KernelSU: ядерный рут изолируется из mount namespace приложения через функцию Unmount, Сбер видит чистую систему»
            </button>
            <button class="forum-reply-option" id="btn-ans-3b">
              [Флуд] «Удали СберБанк и пользуйся браузером»
            </button>
          </div>
        `}
      </div>
    `;

    const ans1a = document.getElementById('btn-ans-1a');
    if (ans1a) ans1a.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(50);
      GameState.modderReputation += 25;
      GameState.solvedForumThreads.add('thread1');
      saveGameState();
      showToast('4PDA: +25 Репутации', 'Noob_Poco_2026: «Сделал Format Data и телефон воскрес! Спасибо!»', 'success');
      render();
    };

    const ans2a = document.getElementById('btn-ans-2a');
    if (ans2a) ans2a.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(50);
      GameState.modderReputation += 30;
      GameState.solvedForumThreads.add('thread2');
      saveGameState();
      showToast('4PDA: +30 Репутации', 'Куратор закрепил ваш ответ в шапке темы!', 'success');
      render();
    };

    const ans3a = document.getElementById('btn-ans-3a');
    if (ans3a) ans3a.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(50);
      GameState.modderReputation += 35;
      GameState.solvedForumThreads.add('thread3');
      saveGameState();
      showToast('4PDA: +35 Репутации', 'Решение отмечено как лучшее в ветке!', 'success');
      render();
    };
  }

  function renderOrders(body) {
    if (!GameState.activeClientOrder) rollNewClientOrder();
    const dyn = GameState.activeClientOrder;
    const dynTpl = CLIENT_ORDER_TEMPLATES.find(t => t.key === dyn?.key);
    const dynReady = dynTpl ? dynTpl.check() : false;

    body.innerHTML = `
      <div class="forum-thread-card" style="border-left-color:#22c55e;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b style="color:#4ade80;">Актуальный тикет: ${dyn.title}</b>
          <span style="color:#4ade80; font-size:11px; font-weight:800;">+${dyn.rewardRep} Rep</span>
        </div>
        <div style="font-size:11.5px; color:#cbd5e1;">
          Клиент: <b>${dyn.client}</b> • ${dyn.desc}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px; gap:8px;">
          <span style="font-size:11px; color:${dynReady ? '#4ade80' : '#f59e0b'};">
            ${dynReady ? '✓ Сборка готова к сдаче' : 'В работе...'}
          </span>
          <div style="display:flex; gap:6px;">
            <button class="rec-big-btn" id="btn-reroll-order" style="width:auto; padding:6px 10px; margin:0; font-size:11px;">Другой</button>
            <button class="rec-big-btn success" id="btn-submit-dyn-order" style="width:auto; padding:6px 12px; margin:0; font-size:11px;" ${dynReady ? '' : 'disabled'}>Сдать</button>
          </div>
        </div>
      </div>

      <div style="font-size:11.5px; color:#94a3b8; margin:10px 0 6px;">
        Стартовые заказы 4PDA:
      </div>

      <div class="forum-thread-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b style="color:#60a5fa;">Заказ #1: Прошить чистый PixelOS 14</b>
          <span style="color:#00e676; font-size:11px; font-weight:800;">+40 Rep</span>
        </div>
        <div style="font-size:11px; color:#cbd5e1;">
          Клиент: Иван • Требование: Установить PixelOS 14 через TWRP или OrangeFox.
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
          <span style="font-size:11px; color:${GameState.rom === 'pixel' ? '#00e676' : '#f59e0b'};">
            Статус: ${GameState.rom === 'pixel' ? '✓ PixelOS установлена' : 'Текущая: ' + GameState.rom}
          </span>
          <button class="rec-big-btn success" id="btn-submit-order-1" style="width:auto; padding:6px 14px; margin:0;" ${GameState.rom === 'pixel' && !GameState.solvedOrders.has('order1') ? '' : 'disabled'}>
            ${GameState.solvedOrders.has('order1') ? '✓ Сдан' : 'Сдать заказ'}
          </button>
        </div>
      </div>

      <div class="forum-thread-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b style="color:#60a5fa;">Заказ #2: KernelSU & 120 FPS для геймера</b>
          <span style="color:#00e676; font-size:11px; font-weight:800;">+50 Rep</span>
        </div>
        <div style="font-size:11px; color:#cbd5e1;">
          Клиент: Максим • Требование: Прошить ядро с KernelSU и включить 120 Гц.
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
          <span style="font-size:11px; color:${GameState.ksuWorking && GameState.displayRefreshRate === 120 ? '#00e676' : '#f59e0b'};">
            Статус: ${GameState.ksuWorking && GameState.displayRefreshRate === 120 ? '✓ Ядро KSU + 120Hz готовы' : 'Не выполнено'}
          </span>
          <button class="rec-big-btn success" id="btn-submit-order-2" style="width:auto; padding:6px 14px; margin:0;" ${GameState.ksuWorking && GameState.displayRefreshRate === 120 && !GameState.solvedOrders.has('order2') ? '' : 'disabled'}>
            ${GameState.solvedOrders.has('order2') ? '✓ Сдан' : 'Сдать заказ'}
          </button>
        </div>
      </div>

      <div class="forum-thread-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b style="color:#60a5fa;">Заказ #3: Настройка СберБанка (Play Integrity)</b>
          <span style="color:#00e676; font-size:11px; font-weight:800;">+35 Rep</span>
        </div>
        <div style="font-size:11px; color:#cbd5e1;">
          Клиент: Артем • Требование: Изолировать рут от банка в KernelSU Manager.
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
          <span style="font-size:11px; color:${GameState.ksuUnmountRoot.has('bank') ? '#00e676' : '#f59e0b'};">
            Статус: ${GameState.ksuUnmountRoot.has('bank') ? '✓ Root отмонтирован' : 'Не выполнено'}
          </span>
          <button class="rec-big-btn success" id="btn-submit-order-3" style="width:auto; padding:6px 14px; margin:0;" ${GameState.ksuUnmountRoot.has('bank') && !GameState.solvedOrders.has('order3') ? '' : 'disabled'}>
            ${GameState.solvedOrders.has('order3') ? '✓ Сдан' : 'Сдать заказ'}
          </button>
        </div>
      </div>
    `;

    const rerollBtn = document.getElementById('btn-reroll-order');
    if (rerollBtn) rerollBtn.onclick = () => {
      sounds.click();
      rollNewClientOrder();
      render();
    };

    const dynBtn = document.getElementById('btn-submit-dyn-order');
    if (dynBtn) dynBtn.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(60);
      GameState.modderReputation += dyn.rewardRep;
      GameState.completedClientOrders = (GameState.completedClientOrders || 0) + 1;
      showToast('Тикет сдан!', `Клиент ${dyn.client} принял сборку (+${dyn.rewardRep} Rep).`, 'success');
      rollNewClientOrder();
      render();
    };

    const sub1 = document.getElementById('btn-submit-order-1');
    if (sub1) sub1.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(60);
      GameState.solvedOrders.add('order1');
      GameState.modderReputation += 40;
      saveGameState();
      showToast('Заказ #1 сдан', 'Клиент доволен плавностью PixelOS 14 (+40 Rep).', 'success');
      render();
    };

    const sub2 = document.getElementById('btn-submit-order-2');
    if (sub2) sub2.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(60);
      GameState.solvedOrders.add('order2');
      GameState.modderReputation += 50;
      saveGameState();
      showToast('Заказ #2 сдан', 'Ядро с KernelSU и 120 Гц работают отлично (+50 Rep).', 'success');
      render();
    };

    const sub3 = document.getElementById('btn-submit-order-3');
    if (sub3) sub3.onclick = () => {
      sounds.bootChime();
      sounds.vibrate(60);
      GameState.solvedOrders.add('order3');
      GameState.modderReputation += 35;
      saveGameState();
      showToast('Заказ #3 сдан', 'СберБанк работает без предупреждений (+35 Rep).', 'success');
      render();
    };
  }

  function renderProfile(body) {
    let rank = 'Новичок 4PDA';
    if (GameState.modderReputation >= 50) rank = 'Форумчанин';
    if (GameState.modderReputation >= 120) rank = 'Актив темы vayu';
    if (GameState.modderReputation >= 220) rank = 'Куратор темы Poco X3 Pro';
    if (GameState.modderReputation >= 350) rank = 'Почётный разработчик';
    if (GameState.modderReputation >= 500) rank = 'Легенда 4PDA';
    GameState.modderRank = rank;

    body.innerHTML = `
      <div style="text-align:center; padding:20px; background:#151c2a; border-radius:14px; border:1px solid #233147;">
        <div class="fp-avatar" style="width:56px; height:56px; font-size:24px; margin:0 auto;">4P</div>
        <div style="font-size:18px; font-weight:900; color:#fff; margin-top:10px;">Zyaster</div>
        <div style="font-size:13px; color:#38bdf8; font-weight:700; margin-top:2px;">${rank}</div>
        
        <div style="display:flex; justify-content:center; gap:24px; margin-top:16px;">
          <div>
            <div style="font-size:24px; font-weight:900; color:#00e676;">+${GameState.modderReputation}</div>
            <div style="font-size:11px; color:#888;">Репутация</div>
          </div>
          <div>
            <div style="font-size:24px; font-weight:900; color:#f59e0b;">${GameState.solvedOrders.size + (GameState.completedClientOrders || 0)}</div>
            <div style="font-size:11px; color:#888;">Всего заказов</div>
          </div>
        </div>
      </div>
    `;
  }

  render();
}

// --- APP: MT MANAGER (ROOT EXPLORER & BUILD.PROP EDITOR) ---
function renderMtManagerApp(container) {
  let currentDir = '/system';
  let isEditingBuildProp = false;
  let viewingLogFile = null;

  function render() {
    if (isEditingBuildProp) {
      renderBuildPropEditor();
      return;
    }
    if (viewingLogFile !== null) {
      container.innerHTML = `
        <div style="display:flex; flex-direction:column; height:100%; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b style="color:#4ade80; font-size:13px;">Просмотр /sdcard/${viewingLogFile}</b>
            <button id="btn-mt-log-back" style="background:#1e293b; border:none; color:#fff; padding:4px 10px; border-radius:4px; cursor:pointer; font-size:11px;">Назад</button>
          </div>
          <pre style="flex:1; background:#000; color:#4ade80; font-family:var(--font-mono); font-size:10.5px; padding:10px; border-radius:8px; overflow:auto; white-space:pre-wrap; margin:0;">${GameState.recoveryLog || '(Лог пока пуст — прошейте ZIP или нажмите Copy Log в Recovery)'}</pre>
        </div>
      `;
      document.getElementById('btn-mt-log-back').onclick = () => {
        sounds.click();
        viewingLogFile = null;
        render();
      };
      return;
    }

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; height:100%;">
        <div style="display:flex; align-items:center; gap:8px; background:#0d131f; padding:8px 12px; border-radius:8px; border:1px solid #1e293b; font-family:var(--font-mono); font-size:12px; color:#38bdf8; margin-bottom:10px;">
          <span style="display:flex;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span>
          <span style="flex:1;">${currentDir}</span>
          ${currentDir !== '/' ? `<button id="btn-mt-up" style="background:#1e293b; color:#fff; border:none; padding:4px 10px; border-radius:4px; font-size:11px; cursor:pointer;">▲ Вверх</button>` : ''}
        </div>

        <div style="flex:1; background:#090d14; border:1px solid #1a2333; border-radius:10px; overflow-y:auto;">
          ${renderFileList()}
        </div>

        <div style="font-size:11px; color:#64748b; margin-top:8px;">
          Нажмите на <b>build.prop</b> для редактирования системных свойств модели и разгона.
        </div>
      </div>
    `;

    const btnUp = document.getElementById('btn-mt-up');
    if (btnUp) btnUp.onclick = () => {
      sounds.click();
      const parts = currentDir.split('/').filter(Boolean);
      parts.pop();
      currentDir = '/' + parts.join('/');
      if (currentDir === '') currentDir = '/';
      render();
    };

    container.querySelectorAll('.mt-file-row').forEach(row => {
      row.onclick = () => {
        sounds.click();
        const type = row.dataset.type;
        const name = row.dataset.name;
        if (type === 'dir') {
          currentDir = currentDir === '/' ? `/${name}` : `${currentDir}/${name}`;
          render();
        } else if (name === 'build.prop') {
          isEditingBuildProp = true;
          render();
        } else if (name === 'recovery.log') {
          viewingLogFile = name;
          render();
        } else {
          showToast('MT Manager', `Файл [${name}] (${formatFileSize(name)}) — готов к прошивке в Recovery.`, 'info');
        }
      };
    });
  }

  function renderFileList() {
    let items = [];
    if (currentDir === '/') {
      items = [
        { name: 'sdcard', type: 'dir' },
        { name: 'system', type: 'dir' },
        { name: 'data', type: 'dir' },
        { name: 'vendor', type: 'dir' }
      ];
    } else if (currentDir === '/system') {
      items = [
        { name: 'bin', type: 'dir' },
        { name: 'etc', type: 'dir' },
        { name: 'lib64', type: 'dir' },
        { name: 'build.prop', type: 'file', sub: 'Редактор свойств системы' }
      ];
    } else if (currentDir === '/sdcard') {
      items = [
        { name: 'Download', type: 'dir' },
        { name: 'TWRP', type: 'dir' },
        { name: 'Android', type: 'dir' },
        ...Array.from(GameState.phoneStorage).map(fn => ({
          name: fn,
          type: 'file',
          sub: fn === 'recovery.log' ? 'Журнал прошивки TWRP/OFox' : `Пакет (${formatFileSize(fn)})`
        }))
      ];
      if (!GameState.phoneStorage.has('recovery.log')) {
        items.push({ name: 'recovery.log', type: 'file', sub: 'Журнал рекавери' });
      }
    } else {
      items = [
        { name: 'app', type: 'dir' },
        { name: 'adb', type: 'dir' }
      ];
    }

    return items.map(item => `
      <div class="mt-file-row" data-type="${item.type}" data-name="${item.name}">
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="display:flex;color:#5b6b82;">${item.type === 'dir' ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'}</span>
          <div>
            <div style="font-weight:700; color:${item.name === 'build.prop' ? '#00f2fe' : '#fff'}; font-size:12px;">${item.name}</div>
            ${item.sub ? `<div style="font-size:10px; color:#888;">${item.sub}</div>` : ''}
          </div>
        </div>
        <span style="color:#475569; font-size:12px;">›</span>
      </div>
    `).join('');
  }

  function renderBuildPropEditor() {
    const textContent = Object.keys(GameState.buildProp)
      .map(k => `${k}=${GameState.buildProp[k]}`)
      .join('\n');

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; height:100%; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b style="color:#00f2fe; font-size:13px;">Редактор /system/build.prop</b>
          <button id="btn-mt-cancel" style="background:transparent; border:none; color:#888; cursor:pointer;">Отмена</button>
        </div>

        <textarea id="mt-editor-input" class="mt-editor-box">${textContent}</textarea>

        <button id="btn-mt-save" class="rec-big-btn success">
          Сохранить изменения и обновить свойства
        </button>
      </div>
    `;

    document.getElementById('btn-mt-cancel').onclick = () => {
      sounds.click();
      isEditingBuildProp = false;
      render();
    };

    document.getElementById('btn-mt-save').onclick = () => {
      sounds.bootChime();
      sounds.vibrate(60);
      const val = document.getElementById('mt-editor-input').value;
      const lines = val.split('\n');
      lines.forEach(line => {
        const parts = line.split('=');
        if (parts.length >= 2) {
          const k = parts[0].trim();
          const v = parts.slice(1).join('=').trim();
          GameState.buildProp[k] = v;
          if (k === 'ro.product.model') {
            GameState.model = v;
          }
        }
      });
      saveGameState();
      showToast('build.prop сохранён', `Модель устройства: ${GameState.model}`, 'success');
      isEditingBuildProp = false;
      render();
    };
  }

  render();
}

// --- APP: SETTINGS (Full-Fledged Android 14 System Settings) ---
function renderSettingsApp(container) {
  let currentView = 'main';
  let searchQuery = '';
  let easterEggTapCount = 0;
  let eggTapCount = 0;

  const win = container.closest('.os-app-window');
  const romKey = GameState.rom || 'stock';
  const rom = {
    stock: {
      name: 'Xiaomi HyperOS', ver: '1.0.4.0 (Global)', build: 'UQ1A.240205.002.A1',
      security: '1 ноября 2026', badge: 'Global',
      desc: 'Фирменная система Xiaomi: плавный интерфейс, экосистема Mi и HyperOS.'
    },
    pixel: {
      name: 'PixelOS 14', ver: 'Android 14 QPR3', build: 'AP2A.240605.024',
      security: '5 ноября 2026', badge: 'Pixel Edition',
      desc: 'Чистый Android с Material You, монетизацией Google и Pixel-фишками.'
    },
    lineage: {
      name: 'LineageOS 21', ver: '21.0 (AOSP 14)', build: 'lineage_vayu-userdebug 14',
      security: '1 ноября 2026', badge: 'Official',
      desc: 'Открытый Android без лишнего: Trust, Privacy Guard и максимум автономности.'
    },
    crdroid: {
      name: 'crDroid 10.5', ver: 'Android 14', build: 'crDroid-vayu-10.5',
      security: '10 ноября 2026', badge: 'Gaming',
      desc: 'Кастом для геймеров: разгон CPU/GPU, фиксация 120 Гц и анти-троттлинг.'
    },
    evolution: {
      name: 'Evolution X 8.5', ver: 'Android 14', build: 'evolution_vayu-8.5',
      security: '5 ноября 2026', badge: 'Evolver',
      desc: 'Кастомизация каждого элемента: темы, анимации, часы и панель быстрых настроек.'
    },
    kali: {
      name: 'Kali NetHunter', ver: '2024.2 (Android 14)', build: 'nethunter-vayu-2024.2',
      security: '1 ноября 2026', badge: 'Root',
      desc: 'Пентест-платформа: chroot, мониторинг Wi-Fi, Nmap и Metasploit.'
    }
  }[romKey] || null;
  const info = rom || {
    name: 'Android', ver: '14', build: 'UQ1A.240205.002.A1',
    security: '1 ноября 2026', badge: 'AOSP',
    desc: 'Система на базе Android 14.'
  };

  const theme = OS_THEME[romKey] || 'hyperos';
  if (win) {
    win.classList.add('settings-open');
    win.dataset.os = theme;
  }

  if (GameState.netWifi === undefined) GameState.netWifi = true;
  if (GameState.netSim === undefined) GameState.netSim = true;
  if (GameState.netHotspot === undefined) GameState.netHotspot = false;
  if (GameState.fpsOverlay === undefined) GameState.fpsOverlay = true;

  // ---------- inline icon set ----------
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I = {
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
    display: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    battery: svg('<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/><rect x="5" y="10" width="8" height="4" fill="currentColor" stroke="none"/>'),
    wifi: svg('<path d="M5 12.5a11 11 0 0 1 14 0"/><path d="M2 9a16 16 0 0 1 20 0"/><path d="M8.5 16a6 6 0 0 1 7 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>'),
    shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
    code: svg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>'),
    power: svg('<path d="M18.4 6.6a9 9 0 1 1-12.8 0"/><path d="M12 2v10"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
    bluetooth: svg('<path d="M7 7l10 10-5 4V3l5 4L7 17"/>'),
    hotspot: svg('<circle cx="12" cy="12" r="2"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4M3.5 3.5a12 12 0 0 0 0 17M20.5 3.5a12 12 0 0 1 0 17"/>'),
    sound: svg('<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    storage: svg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
    apps: svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
    bell: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
    sim: svg('<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><rect x="8" y="12" width="8" height="7" rx="1"/>'),
    moon: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    palette: svg('<circle cx="12" cy="12" r="9"/><circle cx="8" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="7" r="1.2" fill="currentColor"/><circle cx="17" cy="13" r="1.2" fill="currentColor"/><circle cx="10" cy="16" r="1.2" fill="currentColor"/>'),
    dpi: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><rect x="9" y="9" width="6" height="6" rx="1"/>'),
    speed: svg('<path d="M4 18a9 9 0 1 1 16 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.5"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'),
    lock: svg('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    usb: svg('<path d="M12 20V8"/><path d="M12 8l-3-3M12 8l3-3"/><rect x="9" y="20" width="6" height="2" rx="1"/><circle cx="12" cy="5" r="2"/>'),
    refresh: svg('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>'),
    trash: svg('<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>'),
    key: svg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>'),
    badge: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>'),
    finger: svg('<path d="M12 11a3 3 0 0 1 3 3c0 3-1 5-1 6"/><path d="M8.5 21c.5-1.5 1-3.5 1-7a2.5 2.5 0 0 1 5 0"/><path d="M6 18c.5-2 1-4 1-7a5 5 0 0 1 10 0"/><path d="M4.5 12a7.5 7.5 0 0 1 15 0"/>'),
    update: svg('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>'),
    gestures: svg('<path d="M8 13V6a1.5 1.5 0 0 1 3 0v6"/><path d="M11 12V5a1.5 1.5 0 0 1 3 0v7"/><path d="M14 12V7a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5.2-3L4 15a1.6 1.6 0 0 1 2.7-1.7L8 15"/>'),
    buttons: svg('<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="8" cy="12" r="1.5" fill="currentColor"/><circle cx="16" cy="12" r="1.5" fill="currentColor"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    terminal: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>'),
    gamepad: svg('<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 12h4M9 10v4"/><circle cx="16" cy="11" r="1" fill="currentColor"/><circle cx="18" cy="13" r="1" fill="currentColor"/>'),
    pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
    eye: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    crosshair: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'),
    download: svg('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>'),
    plane: svg('<path d="M2 12l20-9-7 20-4-7-9-4z"/>'),
    heart: svg('<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1z"/>'),
    chevron: svg('<path d="M9 6l6 6-6 6"/>')
  };

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ---------- markup helpers ----------
  function row(o) {
    const r = o || {};
    const right = (r.toggle !== undefined)
      ? `<span class="st-switch ${r.toggle ? 'on' : ''}"><i></i></span>`
      : `${r.value ? `<span class="st-value">${r.value}</span>` : ''}${r.chev === false ? '' : '<span class="st-chev">›</span>'}`;
    const attrs = [
      r.nav ? `data-nav="${r.nav}"` : '',
      r.action ? `data-action="${r.action}"` : '',
      r.ico ? `style="--ic:${r.ico}"` : ''
    ].filter(Boolean).join(' ');
    return `<div class="st-row${r.danger ? ' danger' : ''}" ${attrs}>
      <span class="st-ic">${I[r.icon] || I.info}</span>
      <span class="st-txt">
        <span class="st-title">${r.title || ''}</span>
        ${r.sub ? `<span class="st-sub">${r.sub}</span>` : ''}
      </span>
      <span class="st-right">${right}</span>
    </div>`;
  }

  function section(title, body, cls) {
    return `<div class="st-section ${cls || ''}">${title ? `<div class="st-section-title">${title}</div>` : ''}<div class="st-card">${body}</div></div>`;
  }

  function tiles(list) {
    return `<div class="st-tiles">${list.map(t =>
      `<div class="st-tile ${t.active ? 'active' : ''}" ${t.attr || ''}>
        <div class="st-tile-title">${t.title}</div>
        <div class="st-tile-sub">${t.sub || ''}</div>
      </div>`).join('')}</div>`;
  }

  function hero(icon, title, desc, extra) {
    return `<div class="st-hero">
      <div class="st-hero-ic">${I[icon] || I.info}</div>
      <div class="st-hero-title">${title}</div>
      <div class="st-hero-desc">${desc}</div>
      ${extra || ''}
    </div>`;
  }

  function searchBox(placeholder) {
    return `<div class="st-search">
      <span class="st-search-ic">${I.search}</span>
      <input id="st-search" type="text" placeholder="${placeholder}" value="${esc(searchQuery)}" autocomplete="off" spellcheck="false">
    </div>`;
  }

  function wrap(inner) {
    container.innerHTML = `<div class="st" data-os="${theme}"><div class="st-shell">${inner}</div></div>`;
  }

  function setTitle(t) {
    UI.appWindowTitle.textContent = t;
  }

  // ---------- dynamic values ----------
  function hzNow() { return GameState.displayRefreshRate; }
  function perfName() {
    if (GameState.perfProfile === 'performance') return 'Game Turbo';
    if (GameState.perfProfile === 'powersave') return 'Экономия';
    return 'Сбалансированный';
  }
  function rootName() {
    if (GameState.ksuWorking) return 'KernelSU активен';
    if (GameState.magiskInstalled) return 'Magisk установлен';
    return 'Root не установлен';
  }
  function integrityName() {
    return GameState.ksuUnmountRoot.has('bank') ? 'STRONG' : 'BASIC';
  }

  const MAIN_TITLE = {
    hyperos: 'Настройки',
    pixel: 'Настройки',
    lineage: 'Настройки',
    crdroid: 'crDroid Settings',
    evolution: 'Настройки',
    kali: 'settings --list'
  }[theme] || 'Настройки';

  // ---------- searchable index ----------
  const SEARCH_ITEMS = [
    { title: 'О телефоне', sub: 'Модель, процессор, память, ядро, сборка', view: 'about', icon: 'info' },
    { title: 'Частота обновления экрана', sub: '60 / 90 / 120 Гц, Peak Refresh Rate', view: 'display', icon: 'display' },
    { title: 'Тёмная тема (Dark Mode)', sub: 'AMOLED Black и оформление системы', view: 'display', icon: 'moon' },
    { title: 'Плотность экрана (DPI)', sub: 'Масштаб элементов интерфейса, 392 / 440 dpi', view: 'display', icon: 'dpi' },
    { title: 'Батарея и производительность', sub: 'Game Turbo, энергосбережение, температура', view: 'battery', icon: 'battery' },
    { title: 'Быстрая зарядка 33W', sub: 'Контроллер Mi Turbo Charge', view: 'battery', icon: 'heart' },
    { title: 'Wi-Fi и интернет', sub: 'Подключение 5 ГГц, мобильная сеть', view: 'network', icon: 'wifi' },
    { title: 'Частный DNS (AdGuard)', sub: 'Блокировка рекламы через DNS', view: 'network', icon: 'globe' },
    { title: 'Безопасность и Play Integrity', sub: 'SafetyNet, MEETS_STRONG, аттестация', view: 'security', icon: 'shield' },
    { title: 'KernelSU и Magisk', sub: 'Root на уровне ядра, скрытие от банков', view: 'security', icon: 'key' },
    { title: 'Отладка по USB', sub: 'ADB, связь с ПК, демон adbd', view: 'developer', icon: 'usb' },
    { title: 'Разблокировка загрузчика', sub: 'OEM Unlock и Fastboot', view: 'developer', icon: 'lock' },
    { title: 'Перезагрузка в Recovery', sub: 'TWRP / OrangeFox, очистка Dalvik', view: 'system', icon: 'refresh' },
    { title: 'Перезагрузка в Fastboot', sub: 'Bootloader Poco X3 Pro', view: 'system', icon: 'power' },
    { title: 'Сброс до заводских', sub: 'Format Data и очистка разделов', view: 'system', icon: 'trash' }
  ];

  // ---------- main rows ----------
  const rNetwork = row({ icon: 'wifi', title: 'Сеть и интернет', sub: `Wi-Fi 4PDA_Modder_5GHz • Private DNS`, nav: 'network', ico: '#3b82f6' });
  const rDisplay = row({ icon: 'display', title: 'Экран и яркость', sub: `${hzNow()} Гц • ${GameState.darkMode ? 'тёмная тема' : 'светлая тема'} • DPI ${GameState.dpiScale}`, nav: 'display', ico: '#6366f1' });
  const rBattery = row({ icon: 'battery', title: 'Батарея и питание', sub: `${GameState.battery}% • ${perfName()} • 31.8°C`, nav: 'battery', ico: '#22c55e' });
  const rSecurity = row({ icon: 'shield', title: 'Безопасность и Root', sub: `Play Integrity ${integrityName()} • ${rootName()}`, nav: 'security', ico: '#a855f7' });
  const rDeveloper = row({ icon: 'code', title: 'Для разработчиков', sub: GameState.developerUnlocked ? (GameState.usbDebugging ? 'Отладка по USB включена' : 'Отладка по USB выключена') : 'Заблокировано — 7 тапов по сборке', nav: 'developer', ico: '#f59e0b', value: GameState.developerUnlocked ? '' : 'LOCK' });
  const rSystem = row({ icon: 'power', title: 'Перезагрузка и сброс', sub: 'Recovery • Fastboot • Format Data', nav: 'system', ico: '#ef4444' });
  const rAbout = row({ icon: 'info', title: 'О телефоне', sub: `Poco X3 Pro • ${info.name}`, nav: 'about', ico: '#64748b' });
  const rApps = row({ icon: 'apps', title: 'Приложения', sub: 'Установленные приложения и разрешения', nav: 'security', ico: '#0ea5e9' });
  const rNotifications = row({ icon: 'bell', title: 'Уведомления', sub: 'Каналы, история и беззвучный режим', nav: 'display', ico: '#f97316' });
  const rStorage = row({ icon: 'storage', title: 'Хранилище', sub: '54,2 ГБ из 256 ГБ занято', nav: 'about', ico: '#14b8a6' });
  const rSound = row({ icon: 'sound', title: 'Звук и вибрация', sub: 'Медиа, звонок, будильник', nav: 'display', ico: '#ec4899' });
  const rBluetooth = row({ icon: 'bluetooth', title: 'Bluetooth', sub: 'Наушники Xiaomi Buds 4 Pro', nav: 'network', ico: '#3b82f6' });
  const rHotspot = row({ icon: 'hotspot', title: 'Точка доступа', sub: 'Poco_Hotspot • выключена', nav: 'network', ico: '#0ea5e9' });
  const rSim = row({ icon: 'sim', title: 'Мобильная сеть', sub: 'Tele2 4G+ • VoLTE активен', nav: 'network', ico: '#22c55e' });
  const rDark = row({ icon: 'moon', title: 'Тёмная тема', sub: 'AMOLED Black', action: 'toggle-dark', toggle: GameState.darkMode, ico: '#8b5cf6' });
  const rLocation = row({ icon: 'pin', title: 'Местоположение', sub: 'Доступ к геоданным приложений', nav: 'security', ico: '#10b981' });
  const rPrivacy = row({ icon: 'eye', title: 'Конфиденциальность', sub: 'Privacy Guard, разрешения, реклама', nav: 'security', ico: '#8b5cf6' });
  const rTrust = row({ icon: 'badge', title: 'Lineage Trust', sub: `SELinux ${GameState.selinuxMode} • подпись сборки`, nav: 'security', ico: '#4dd0c4' });
  const rUpdates = row({ icon: 'download', title: 'Обновления системы', sub: 'LineageOS 21 • проверено сегодня', nav: 'about', ico: '#4dd0c4' });
  const rButtons = row({ icon: 'buttons', title: 'Кнопки и жесты', sub: 'Навигация, быстрые действия, подсветка', nav: 'display', ico: '#4dd0c4' });
  const rStatusBar = row({ icon: 'clock', title: 'Строка состояния', sub: 'Часы, значки, батарея, сеть', nav: 'display', ico: '#ff2d55' });
  const rQuick = row({ icon: 'apps', title: 'Панель быстрых настроек', sub: 'Плитки, яркость, ряды', nav: 'display', ico: '#ff2d55' });
  const rLockScreen = row({ icon: 'lock', title: 'Экран блокировки', sub: 'Часы, уведомления, разблокировка', nav: 'display', ico: '#ff2d55' });
  const rGestures = row({ icon: 'gestures', title: 'Жесты', sub: 'Навигация, свайпы, двойной тап', nav: 'display', ico: '#ff2d55' });
  const rThemes = row({ icon: 'palette', title: 'Темы и оформление', sub: 'Material You, акцент, иконки', nav: 'display', ico: '#c9a7ff' });
  const rAnim = row({ icon: 'speed', title: 'Анимации', sub: 'Скорость окон и переходов', nav: 'display', ico: '#c9a7ff' });
  const rEvolver = row({ icon: 'spark', title: 'The Evolver', sub: 'Кастомизация статус-бара и интерфейса', nav: 'display', ico: '#c9a7ff' });
  const rKaliNet = row({ icon: 'crosshair', title: 'wlan0 / wlan0mon', sub: 'Monitor mode, injection, MAC spoof', nav: 'network', ico: '#39ff88', value: 'UP' });
  const rKaliTools = row({ icon: 'terminal', title: 'Nmap · Metasploit · Aircrack', sub: '/usr/bin · chroot arm64', nav: 'security', ico: '#39ff88', value: 'READY' });
  const rKaliChroot = row({ icon: 'key', title: 'Kali chroot', sub: '/data/local/nhsystem · arm64', nav: 'security', ico: '#39ff88', value: 'MOUNTED' });

  function mainHyperOS() {
    return {
      top: `<div class="hx-account">
        <div class="hx-avatar">Z</div>
        <div>
          <div class="hx-account-name">Zyaster</div>
          <div class="hx-account-sub">Mi Account • 4PDA Modder</div>
        </div>
        <span class="hx-account-badge">Синхр.</span>
      </div>`,
      body: `<div class="hx-device" data-nav="about">
        <div class="hx-device-icon">POCO</div>
        <div style="flex:1; min-width:0;">
          <div class="hx-device-title">Poco X3 Pro</div>
          <div class="hx-device-sub">256 ГБ • Занято 54,2 ГБ • ${info.name}</div>
          <div class="hx-device-bar"><i style="width:21%"></i></div>
        </div>
        <span class="hx-device-arrow">›</span>
      </div>
      ${section('Сеть и подключения', rNetwork + rBluetooth + rHotspot)}
      ${section('Экран и звук', rDisplay + rSound + rDark)}
      ${section('Моддинг и безопасность', rSecurity + rDeveloper)}
      ${section('Система', rBattery + rSystem + rAbout)}`
    };
  }

  function mainPixel() {
    return {
      top: `<div class="px-head">
        <div class="px-title">Настройки</div>
        <div class="px-sub">Poco X3 Pro • ${info.name}</div>
      </div>`,
      body: `${section('Сеть и интернет', rNetwork + rSim)}
      ${section('Подключённые устройства', rBluetooth + rHotspot)}
      ${section('Приложения', rApps + rNotifications)}
      ${section('Батарея', rBattery)}
      ${section('Хранилище', rStorage)}
      ${section('Звук и вибрация', rSound)}
      ${section('Экран', rDisplay)}
      ${section('Безопасность и конфиденциальность', rSecurity + rLocation + rPrivacy)}
      ${section('Система', rDeveloper + rSystem + rAbout)}`
    };
  }

  function mainLineage() {
    return {
      top: `<div class="px-head">
        <div class="px-title" style="font-size:24px;">Настройки</div>
        <div class="px-sub">LineageOS 21 • ${GameState.model}</div>
      </div>
      <div class="ln-trust">
        <span class="ln-trust-ic">${I.badge}</span>
        <div>
          <div class="ln-trust-title">Trust: система в порядке</div>
          <div class="ln-trust-sub">SELinux ${GameState.selinuxMode} • загрузчик ${GameState.bootloaderUnlocked ? 'разблокирован' : 'заблокирован'} • Privacy Guard активен</div>
        </div>
      </div>`,
      body: `${section('Сеть и интернет', rNetwork + rSim + rBluetooth)}
      ${section('Приложения', rApps + rNotifications)}
      ${section('Батарея и хранилище', rBattery + rStorage)}
      ${section('Звук и экран', rSound + rDisplay)}
      ${section('LineageOS', rTrust + rUpdates + rButtons)}
      ${section('Безопасность', rSecurity + rPrivacy)}
      ${section('Система', rDeveloper + rSystem + rAbout)}`
    };
  }

  function mainCrDroid() {
    return {
      top: `<div class="cr-hero">
        <div class="cr-hero-top">
          <div class="cr-hero-name">crDroid Settings</div>
          <div class="cr-hero-ver">v10.5</div>
        </div>
        <div class="cr-hero-stats">
          <div><b>${hzNow()}</b><span>FPS LOCK</span></div>
          <div><b>${GameState.kernel === 'stormbreaker' ? '3.20' : '2.96'}</b><span>GHz CPU</span></div>
          <div><b>${GameState.kernel === 'stormbreaker' ? '825' : '675'}</b><span>MHz GPU</span></div>
          <div><b>38°</b><span>TEMP</span></div>
        </div>
      </div>`,
      body: `${section('crDroid Settings', rStatusBar + rQuick + rLockScreen + rButtons + rGestures)}
      ${section('Сеть', rNetwork + rSim)}
      ${section('Экран', rDisplay + rSound)}
      ${section('Батарея', rBattery)}
      ${section('Безопасность', rSecurity + rDeveloper)}
      ${section('Система', rSystem + rAbout)}`
    };
  }

  function mainEvolution() {
    return {
      top: `<div class="ev-hero">
        <div class="ev-hero-name">The Evolver</div>
        <div class="ev-hero-sub">Evolution X 8.5 • ${GameState.model}</div>
        <div class="ev-hero-row">
          <span class="ev-pill">Nebula</span>
          <span class="ev-pill">Material You</span>
          <span class="ev-pill">${hzNow()} Hz</span>
        </div>
      </div>`,
      body: `${section('Evolver', rThemes + rStatusBar + rQuick + rLockScreen + rGestures + rAnim)}
      ${section('Сеть и устройства', rNetwork + rSim + rBluetooth)}
      ${section('Экран и звук', rDisplay + rSound)}
      ${section('Батарея и хранилище', rBattery + rStorage)}
      ${section('Безопасность', rSecurity + rDeveloper)}
      ${section('Система', rSystem + rAbout)}`
    };
  }

  function mainKali() {
    return {
      top: `<div class="kali-hero">
        <span class="k-prompt">root@kali-vayu:~#</span> settings --system<br>
        <span class="k-ok">[+]</span> chroot /data/local/nhsystem : mounted<br>
        <span class="k-ok">[+]</span> wlan0mon : monitor mode active<br>
        <span class="k-warn">[!]</span> kernel ${GameState.kernelVersion}
      </div>`,
      body: `${section('СЕТЬ', rKaliNet + rNetwork + rSim)}
      ${section('ЭКРАН', rDisplay + rSound)}
      ${section('БЕЗОПАСНОСТЬ', rKaliChroot + rSecurity + rKaliTools)}
      ${section('СИСТЕМА', rBattery + rSystem + rAbout)}
      ${section('РАЗРАБОТКА', rDeveloper)}`
    };
  }

  function renderMainView() {
    let main;
    if (theme === 'hyperos') main = mainHyperOS();
    else if (theme === 'pixel') main = mainPixel();
    else if (theme === 'lineage') main = mainLineage();
    else if (theme === 'crdroid') main = mainCrDroid();
    else if (theme === 'evolution') main = mainEvolution();
    else if (theme === 'kali') main = mainKali();
    else main = mainHyperOS();

    const placeholder = theme === 'kali' ? 'grep -i "..."' : 'Поиск настроек';
    setTitle(MAIN_TITLE);
    container.innerHTML = `<div class="st" data-os="${theme}"><div class="st-shell">
      <div id="st-search-zone">${main.top}${searchBox(placeholder)}</div>
      <div id="st-results" style="display:none;"></div>
      <div id="st-main">${main.body}</div>
    </div></div>`;
    applySearch();
  }

  function applySearch() {
    const box = container.querySelector('#st-results');
    const main = container.querySelector('#st-main');
    if (!box || !main) return;
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      box.style.display = 'none';
      main.style.display = 'block';
      return;
    }
    const matches = SEARCH_ITEMS.filter(it =>
      it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q));
    box.style.display = 'block';
    main.style.display = 'none';
    if (!matches.length) {
      box.innerHTML = `<div class="st-empty"><div class="st-empty-ic">${I.search}</div>По запросу «${esc(searchQuery)}» ничего не найдено</div>`;
      return;
    }
    box.innerHTML = section(`Результаты поиска (${matches.length})`, matches.map(it =>
      row({ icon: it.icon, title: it.title, sub: it.sub, nav: it.view, ico: theme === 'hyperos' ? '#3482ff' : '' })
    ).join(''));
  }

  // ---------- subpage: about ----------
  function renderAboutView() {
    setTitle('О телефоне');
    const devHint = GameState.developerUnlocked
      ? '<span id="st-build-hint" style="display:block;margin-top:2px;color:var(--st-accent)">Режим разработчика активирован</span>'
      : '<span id="st-build-hint" style="display:block;margin-top:2px;color:var(--st-accent)">Нажмите 7 раз, чтобы включить режим разработчика</span>';

    wrap(`
      ${hero('info', info.name, info.desc)}
      ${section('Устройство',
        row({ icon: 'info', title: 'Модель устройства', sub: 'POCO X3 Pro (vayu / bhima)', value: 'Xiaomi', chev: false })
        + row({ icon: 'display', title: 'Версия Android', sub: '14 (UpsideDownCake) • 3 тапа для пасхалки', action: 'android-egg', value: '14' })
        + row({ icon: 'speed', title: 'Процессор', sub: GameState.kernel === 'stormbreaker' ? 'Snapdragon 860 @ 3.20 GHz (OC)' : 'Snapdragon 860 @ 2.96 GHz', chev: false })
        + row({ icon: 'gamepad', title: 'Графика', sub: GameState.kernel === 'stormbreaker' ? 'Adreno 640 @ 825 MHz (Vulkan 1.3)' : 'Adreno 640 @ 675 MHz', chev: false })
        + row({ icon: 'storage', title: 'Память', sub: '8 ГБ LPDDR4X + 3 ГБ RAM+ • 256 ГБ UFS 3.1', chev: false })
      )}
      ${section('Сборка и безопасность',
        row({ icon: 'code', title: 'Номер сборки', sub: `${info.build}${devHint}`, action: 'build-tap', chev: false })
        + row({ icon: 'terminal', title: 'Ядро Linux', sub: GameState.kernelVersion, value: GameState.ksuWorking ? 'KSU' : '', chev: false })
        + row({ icon: 'lock', title: 'Загрузчик', sub: GameState.bootloaderUnlocked ? 'Разблокирован • кастомы разрешены' : 'Заблокирован', action: 'boot-state', value: GameState.bootloaderUnlocked ? 'UNLOCKED' : 'LOCKED' })
        + row({ icon: 'shield', title: 'SELinux', sub: GameState.selinuxMode === 'enforcing' ? 'Enforcing (строгий)' : 'Permissive (мягкий)', action: 'toggle-selinux', value: GameState.selinuxMode.toUpperCase() })
      )}
      ${section('Версия системы',
        row({ icon: 'badge', title: info.name, sub: `${info.ver} • патч ${info.security}`, value: info.badge, chev: false })
      )}
    `);
  }

  // ---------- subpage: display ----------
  function renderDisplayView() {
    setTitle('Экран и графика');
    wrap(`
      ${hero('display', 'Экран и графика', 'Частота, тема, цветовой охват и масштаб интерфейса.')}
      ${section('Частота обновления', tiles([
        { title: '60 Hz', sub: 'Экономия', active: hzNow() === 60, attr: 'data-hz="60"' },
        { title: '90 Hz', sub: 'Баланс', active: hzNow() === 90, attr: 'data-hz="90"' },
        { title: '120 Hz', sub: 'Плавность', active: hzNow() === 120, attr: 'data-hz="120"' }
      ]))}
      ${section('Оформление',
        rDark
        + row({ icon: 'speed', title: 'Принудительные 120 Гц', sub: 'Peak refresh rate для игр и видео', action: 'toggle-peak', toggle: GameState.forcePeakRefreshRate, ico: '#f59e0b' })
        + row({ icon: 'palette', title: 'Цветовой охват', sub: GameState.displayColorMode === 'dci_p3' ? 'DCI-P3 (насыщенный)' : 'sRGB (натуральный)', action: 'toggle-color', value: GameState.displayColorMode.toUpperCase(), ico: '#ec4899' })
        + row({ icon: 'dpi', title: 'Плотность экрана', sub: `Масштаб интерфейса: ${GameState.dpiScale} dp`, action: 'toggle-dpi', value: `${GameState.dpiScale} dp`, ico: '#14b8a6' })
      )}
      ${section('Отрисовка',
        row({ icon: 'gamepad', title: '4x MSAA', sub: 'Сглаживание в 3D-играх (OpenGL ES 3.2)', action: 'toggle-msaa', toggle: GameState.forceMsaa, ico: '#8b5cf6' })
      )}
    `);
  }

  // ---------- subpage: battery ----------
  function renderBatteryView() {
    setTitle('Батарея и питание');
    const pct = Math.max(0, Math.min(100, Math.round(GameState.battery)));
    const currentStr = GameState.usbConnected ? '+480 mA (USB)' : (GameState.perfProfile === 'performance' ? '-620 mA' : '-310 mA');
    const gauge = `<div class="st-gauge">
      <div class="st-gauge-num">${pct}%</div>
      <div class="st-gauge-label">${GameState.usbConnected ? `USB Charging • ${(GameState.batteryVoltage / 1000).toFixed(2)}V (${currentStr})` : `≈ ${Math.max(1, Math.round(pct * 0.21))} ч работы (${currentStr})`}</div>
      <div class="st-gauge-meta">
        <span>Здоровье: <b style="color:#21c46a">98%</b></span>
        <span>Нагрев CPU: <b style="color:${GameState.cpuTemp >= 46 ? '#f87171' : '#35d0ff'}">${GameState.cpuTemp.toFixed(1)}°C</b></span>
        <span>${GameState.thermalThrottled ? '<b style="color:#f87171">ТРОТТЛИНГ</b>' : '<b>5 160 мАч</b>'}</span>
      </div>
    </div>`;
    wrap(`
      ${hero('battery', 'Батарея и питание', 'Профиль производительности и расход заряда.')}
      ${section('', gauge)}
      ${section('Режим производительности', tiles([
        { title: 'Эко', sub: '60 Гц', active: GameState.perfProfile === 'powersave', attr: 'data-perf="powersave"' },
        { title: 'Баланс', sub: 'Адаптивный', active: GameState.perfProfile === 'balanced', attr: 'data-perf="balanced"' },
        { title: 'Turbo', sub: 'Макс. FPS', active: GameState.perfProfile === 'performance', attr: 'data-perf="performance"' }
      ]))}
      ${section('Расход заряда',
        row({ icon: 'display', title: 'Экран (5 ч 42 мин)', sub: 'Яркость 80%, 120 Гц', value: '42%', chev: false })
        + row({ icon: 'gamepad', title: 'Игры и тесты', sub: 'PUBG Mobile, AnTuTu', value: '34%', chev: false })
        + row({ icon: 'terminal', title: 'Система и ядро', sub: 'Фоновые процессы Linux', value: '16%', chev: false })
      )}
    `);
  }

  // ---------- subpage: network ----------
  function renderNetworkView() {
    setTitle('Сеть и интернет');
    wrap(`
      ${hero('wifi', 'Сеть и интернет', 'Wi-Fi, мобильная сеть, DNS и точка доступа.')}
      ${section('Беспроводные сети',
        row({ icon: 'wifi', title: 'Wi-Fi', sub: '4PDA_Modder_5GHz • 866 Мбит/с • WPA3', action: 'net-wifi', toggle: GameState.netWifi, ico: '#3b82f6' })
        + row({ icon: 'sim', title: 'Мобильная сеть (SIM 1)', sub: 'Tele2 4G+ • VoLTE • передача данных', action: 'net-sim', toggle: GameState.netSim, ico: '#22c55e' })
        + row({ icon: 'hotspot', title: 'Точка доступа', sub: 'Poco_Hotspot • 2,4 / 5 ГГц', action: 'net-hotspot', toggle: GameState.netHotspot, ico: '#0ea5e9' })
      )}
      ${section('DNS и подключения',
        row({ icon: 'globe', title: 'Частный DNS', sub: `Сервер: ${GameState.privateDns}`, action: 'toggle-dns', value: 'АКТИВЕН', ico: '#8b5cf6' })
        + row({ icon: 'bluetooth', title: 'Bluetooth', sub: 'Xiaomi Buds 4 Pro • подключены', nav: 'network', chev: false, value: 'ON', ico: '#6366f1' })
      )}
      ${section('Диагностика',
        row({ icon: 'speed', title: 'Тест скорости', sub: 'Загрузка 480 Мбит/с • отдача 96 Мбит/с', action: 'speedtest', ico: '#f59e0b' })
      )}
    `);
  }

  // ---------- subpage: security ----------
  function renderSecurityView() {
    setTitle('Безопасность и Root');
    const pi = getPlayIntegrityVerdicts();
    const integrityTag = pi.strong ? 'STRONG' : pi.device ? 'DEVICE' : pi.basic ? 'BASIC' : 'FAILED';
    const trustBlock = theme === 'lineage'
      ? `<div class="ln-trust"><span class="ln-trust-ic">${I.badge}</span><div><div class="ln-trust-title">Trust: SELinux ${GameState.selinuxMode}</div><div class="ln-trust-sub">Privacy Guard активен • подпись сборки проверена</div></div></div>`
      : '';
    const kaliBlock = theme === 'kali'
      ? `<div class="kali-hero"><span class="k-prompt">root@kali-vayu:~#</span> su -c "id"<br><span class="k-ok">[+]</span> uid=0(root) gid=0(root) groups=0(root)<br><span class="k-ok">[+]</span> nethunter chroot: MOUNTED<br><span class="k-warn">[!]</span> SELinux: ${GameState.selinuxMode}</div>`
      : '';
    wrap(`
      ${hero('shield', 'Безопасность и Root', 'Аттестация Play Integrity, root-подсистема и шифрование.')}
      ${trustBlock}${kaliBlock}
      ${section('Аттестация устройства',
        row({ icon: 'badge', title: 'Google Play Protect', sub: pi.device ? 'Устройство сертифицировано Google' : 'Не сертифицировано (Bootloader/Root)', value: pi.device ? 'CERTIFIED' : 'UNCERTIFIED', chev: false, ico: pi.device ? '#22c55e' : '#ef4444' })
        + row({ icon: 'shield', title: 'Play Integrity API', sub: `BASIC ${pi.basic ? 'да' : 'нет'} · DEVICE ${pi.device ? 'да' : 'нет'} · STRONG ${pi.strong ? 'да' : 'нет'}`, value: integrityTag, chev: false, ico: pi.device ? '#22c55e' : '#ef4444' })
      )}
      ${section('Root и Bootloader',
        row({ icon: 'key', title: 'KernelSU', sub: GameState.ksuWorking ? 'v0.9.5 • перехват в ядре Linux' : 'Не обнаружен в ядре', value: GameState.ksuWorking ? 'WORKING' : 'OFF', chev: false, ico: '#22c55e' })
        + row({ icon: 'lock', title: 'Magisk', sub: pi.rootConflict ? 'Конфликт с KernelSU!' : (GameState.magiskInstalled ? 'v27.0 • Zygisk активен' : 'Не установлен'), value: GameState.magiskInstalled ? (pi.rootConflict ? 'CONFLICT' : 'INSTALLED') : 'ABSENT', chev: false, ico: pi.rootConflict ? '#ef4444' : '#0ea5e9' })
        + row({ icon: 'finger', title: 'AVB / DM-Verity', sub: GameState.vbmetaDisabled ? 'vbmeta пропатчен (--disable-verity)' : 'File-Based Encryption (FBE v2)', value: GameState.vbmetaDisabled ? 'DISABLED' : 'ENFORCED', chev: false, ico: '#14b8a6' })
        + row({ icon: 'shield', title: 'SELinux', sub: GameState.selinuxMode === 'enforcing' ? 'Enforcing (строгий)' : 'Permissive (мягкий)', action: 'toggle-selinux', value: GameState.selinuxMode.toUpperCase(), ico: '#f59e0b' })
      )}
      ${section('Приватность',
        row({ icon: 'eye', title: 'Privacy Guard', sub: 'Контроль разрешений приложений', value: 'ON', chev: false, ico: '#8b5cf6' })
        + row({ icon: 'pin', title: 'Доступ к геоданным', sub: 'Только для карт и погоды', value: '3 прил.', chev: false, ico: '#10b981' })
      )}
    `);
  }

  // ---------- subpage: developer ----------
  function renderDeveloperView() {
    setTitle('Для разработчиков');
    if (!GameState.developerUnlocked) {
      wrap(`
        ${hero('lock', 'Меню разработчика заблокировано', 'Откройте «О телефоне» и нажмите 7 раз на строку «Номер сборки».', `<div style="margin-top:16px"><div class="st-row" data-nav="about" style="justify-content:center;border:none;background:transparent;"><span class="st-title" style="color:var(--st-accent)">Перейти в «О телефоне» →</span></div></div>`)}
      `);
      return;
    }
    wrap(`
      ${hero('code', 'Для разработчиков', 'Отладка, заводская разблокировка и параметры системы.')}
      ${section('Отладка и связь с ПК',
        row({ icon: 'usb', title: 'Отладка по USB', sub: 'Разрешить команды ADB с ПК', action: 'toggle-usb', toggle: GameState.usbDebugging, ico: '#3b82f6' })
        + row({ icon: 'lock', title: 'Заводская разблокировка (OEM)', sub: GameState.bootloaderUnlocked ? 'Загрузчик уже разблокирован' : 'Разрешить разблокировку загрузчика в Fastboot', action: 'toggle-oem-unlock', toggle: GameState.oemUnlocking || GameState.bootloaderUnlocked, ico: '#22c55e' })
        + row({ icon: 'refresh', title: 'Перезапустить adbd', sub: 'Сбросить сессию на порту 5555', action: 'adbd', ico: '#f59e0b' })
      )}
      ${section('Аппаратное ускорение',
        row({ icon: 'speed', title: 'Счётчик FPS', sub: 'Показывать частоту кадров поверх окон', action: 'toggle-fps', toggle: GameState.fpsOverlay, ico: '#ef4444' })
        + row({ icon: 'gamepad', title: '4x MSAA', sub: 'Принудительное сглаживание', action: 'toggle-msaa', toggle: GameState.forceMsaa, ico: '#8b5cf6' })
        + row({ icon: 'clock', title: 'Скорость анимаций', sub: 'Окна и переходы системы', action: 'cycle-anim', value: GameState.animationScale, ico: '#ec4899' })
      )}
    `);
  }

  // ---------- subpage: system ----------
  function renderSystemView() {
    setTitle('Перезагрузка и сброс');
    const recLabel = GameState.recoveryInstalled
      ? (GameState.recoveryType === 'orangefox' ? 'OrangeFox R11.1' : 'TWRP 3.7.0')
      : 'Stock Mi Recovery 5.0';
    wrap(`
      ${hero('power', 'Перезагрузка и сброс', 'Power menu, Recovery, Fastboot и очистка данных.')}
      ${section('Меню перезагрузки',
        row({ icon: 'refresh', title: 'Перезагрузка системы', sub: 'Обычный reboot', action: 'reboot-system', ico: '#0ea5e9' })
        + row({ icon: 'terminal', title: 'Recovery', sub: recLabel, action: 'reboot-recovery', ico: '#f97316' })
        + row({ icon: 'power', title: 'Fastboot / Bootloader', sub: 'Режим прошивки через ПК', action: 'reboot-bootloader', ico: '#6366f1' })
        + row({ icon: 'crosshair', title: 'EDL 9008', sub: 'Аварийное раскирпичивание', action: 'reboot-edl', value: 'EDL', ico: '#ef4444' })
      )}
      ${section('Очистка',
        row({ icon: 'refresh', title: 'Dalvik / ART кэш', sub: 'Устранить сбои после обновления', action: 'wipe-dalvik', ico: '#14b8a6' })
        + row({ icon: 'trash', title: 'Format Data', sub: 'Полное стирание /data и настроек', action: 'factory-reset', danger: true, value: 'RESET', ico: '#ef4444' })
      )}
    `);
  }

  // ---------- subpage: easter egg ----------
  function renderEasterEggView() {
    setTitle('Easter Egg');
    const egg = {
      hyperos: ['HyperOS', 'Mitu нашёл пасхалку', 'HyperOS прячет кролика Mitu — он уже починил этот Android.'],
      pixel: ['Android 14', 'Android 14', 'UpsideDownCake • Space Rocket Mission. Пасхалка Pixel найдена.'],
      lineage: ['Trust', 'LineageOS Trust', 'Никакой слежки: пасхалка осталась в открытом коде.'],
      crdroid: ['120 FPS', 'crDroid 120 FPS', 'Gaming-пасхалка: 120 кадров и ни одного троттлинга.'],
      evolution: ['Evolver', 'Evolver Nebula', 'Тема Nebula активна. Кастомизация дошла до космоса.'],
      kali: ['root', 'Kali NetHunter', 'root@kali-vayu:~# flag{egg_found} — доступ получен.']
    }[theme] || ['Android', 'Android 14', 'Пасхалка найдена.'];

    wrap(`
      ${hero('heart', egg[1], egg[2])}
      <div style="text-align:center;font-size:20px;font-weight:600;letter-spacing:1px;margin:4px 0 18px;opacity:.75;">${egg[0]}</div>
      ${section('', row({ icon: 'info', title: 'Секрет разблокирован', sub: 'Продолжайте моддить — но делайте бэкапы.', nav: 'about', chev: false, ico: '#f59e0b' }))}
    `);
  }

  // ---------- navigation / search ----------
  function updateBackHandler() {
    if (currentView !== 'main') {
      currentAppBackHandler = () => {
        sounds.click();
        currentView = 'main';
        render();
      };
    } else {
      currentAppBackHandler = null;
    }
  }

  function render() {
    updateBackHandler();
    if (currentView === 'about') renderAboutView();
    else if (currentView === 'display') renderDisplayView();
    else if (currentView === 'battery') renderBatteryView();
    else if (currentView === 'network') renderNetworkView();
    else if (currentView === 'security') renderSecurityView();
    else if (currentView === 'developer') renderDeveloperView();
    else if (currentView === 'system') renderSystemView();
    else if (currentView === 'easter_egg') renderEasterEggView();
    else renderMainView();
  }

  container.oninput = (e) => {
    if (e.target && e.target.id === 'st-search') {
      searchQuery = e.target.value;
      applySearch();
    }
  };

  container.onclick = (e) => {
    const el = e.target.closest('[data-nav],[data-action],[data-hz],[data-perf]');
    if (!el) return;

    if (el.dataset.nav) {
      sounds.click();
      searchQuery = '';
      currentView = el.dataset.nav;
      render();
      return;
    }

    if (el.dataset.hz) {
      sounds.click(); sounds.vibrate(20);
      GameState.displayRefreshRate = parseInt(el.dataset.hz, 10);
      UI.osFpsBadge.textContent = `${GameState.displayRefreshRate} Hz`;
      render();
      return;
    }

    if (el.dataset.perf) {
      sounds.click(); sounds.vibrate(25);
      GameState.perfProfile = el.dataset.perf;
      if (GameState.perfProfile === 'performance') GameState.displayRefreshRate = 120;
      if (GameState.perfProfile === 'powersave') GameState.displayRefreshRate = 60;
      UI.osFpsBadge.textContent = `${GameState.displayRefreshRate} Hz`;
      render();
      return;
    }

    const a = el.dataset.action;
    if (!a) return;
    sounds.click();

    switch (a) {
      case 'toggle-dark':
        sounds.vibrate(20);
        GameState.darkMode = !GameState.darkMode;
        render();
        break;
      case 'toggle-peak':
        sounds.vibrate(20);
        GameState.forcePeakRefreshRate = !GameState.forcePeakRefreshRate;
        if (GameState.forcePeakRefreshRate) GameState.displayRefreshRate = 120;
        UI.osFpsBadge.textContent = `${GameState.displayRefreshRate} Hz`;
        render();
        break;
      case 'toggle-color':
        sounds.vibrate(20);
        GameState.displayColorMode = GameState.displayColorMode === 'dci_p3' ? 'srgb' : 'dci_p3';
        render();
        break;
      case 'toggle-dpi':
        sounds.vibrate(20);
        GameState.dpiScale = GameState.dpiScale === 392 ? 440 : 392;
        render();
        break;
      case 'toggle-msaa':
        sounds.vibrate(20);
        GameState.forceMsaa = !GameState.forceMsaa;
        render();
        break;
      case 'toggle-usb':
        sounds.vibrate(20);
        GameState.usbDebugging = !GameState.usbDebugging;
        render();
        break;
      case 'toggle-oem-unlock':
        sounds.vibrate(30);
        if (GameState.bootloaderUnlocked) {
          showToast('OEM Unlock', 'Загрузчик уже разблокирован.', 'info');
        } else {
          GameState.oemUnlocking = !GameState.oemUnlocking;
          saveGameState();
          showToast('OEM Unlock', GameState.oemUnlocking ? 'Разблокировка загрузчика в Fastboot разрешена!' : 'Заводская блокировка OEM активна.', GameState.oemUnlocking ? 'success' : 'info');
          render();
        }
        break;
      case 'toggle-fps':
        sounds.vibrate(20);
        GameState.fpsOverlay = !GameState.fpsOverlay;
        UI.osFpsBadge.style.display = GameState.fpsOverlay ? '' : 'none';
        render();
        break;
      case 'cycle-anim': {
        const scales = ['0.5x', '1.0x', 'Без анимаций'];
        GameState.animationScale = scales[(scales.indexOf(GameState.animationScale) + 1) % scales.length];
        applyAnimationScale();
        saveGameState();
        render();
        break;
      }
      case 'toggle-dns':
        sounds.vibrate(20);
        GameState.privateDns = GameState.privateDns === 'dns.adguard.com' ? '1dot1dot1dot1.cloudflare-dns.com' : 'dns.adguard.com';
        render();
        break;
      case 'toggle-selinux':
        sounds.vibrate(25);
        GameState.selinuxMode = GameState.selinuxMode === 'enforcing' ? 'permissive' : 'enforcing';
        render();
        break;
      case 'net-wifi':
        GameState.netWifi = !GameState.netWifi; render(); break;
      case 'net-sim':
        GameState.netSim = !GameState.netSim; render(); break;
      case 'net-hotspot':
        GameState.netHotspot = !GameState.netHotspot; render(); break;
      case 'speedtest':
        sounds.vibrate(30);
        showToast('Speedtest', 'Загрузка 480 Мбит/с • Отдача 96 Мбит/с • Ping 6 мс.', 'info');
        break;
      case 'adbd':
        sounds.vibrate(40);
        showToast('ADB Daemon', 'adbd перезапущен на порту 5555.', 'info');
        break;
      case 'boot-state':
        showToast('Состояние загрузчика', GameState.bootloaderUnlocked ? 'Загрузчик разблокирован (unlocked).' : 'Загрузчик заблокирован. Разблокировка — через Fastboot.', 'info');
        break;
      case 'android-egg':
        sounds.vibrate(30);
        eggTapCount++;
        if (eggTapCount >= 3) {
          eggTapCount = 0;
          currentView = 'easter_egg';
          render();
        }
        break;
      case 'build-tap': {
        if (GameState.developerUnlocked) {
          showToast('Разработчик', 'Режим разработчика уже активирован.', 'info');
          break;
        }
        GameState.buildTapCount++;
        sounds.vibrate(35);
        const hint = document.getElementById('st-build-hint');
        const left = 7 - GameState.buildTapCount;
        if (left > 0) {
          if (hint) hint.textContent = `Осталось шагов: ${left}`;
        } else {
          GameState.developerUnlocked = true;
          saveGameState();
          sounds.bootChime();
          sounds.vibrate(150);
          if (hint) hint.textContent = 'Режим разработчика активирован!';
          showToast('Для разработчиков', 'Меню разработчика разблокировано.', 'success');
        }
        break;
      }
      case 'reboot-system':
        closeFullscreenApp(true);
        bootDevice();
        break;
      case 'reboot-recovery':
        closeFullscreenApp(true);
        bootToRecovery();
        break;
      case 'reboot-bootloader':
        closeFullscreenApp(true);
        bootToFastboot();
        break;
      case 'reboot-edl':
        closeFullscreenApp(true);
        setScreenState('CRASHDUMP');
        break;
      case 'wipe-dalvik':
        sounds.vibrate(30);
        showToast('Очистка', 'Dalvik / ART Cache очищен.', 'success');
        break;
      case 'factory-reset':
        sounds.errorTone();
        sounds.vibrate(60);
        showDialog({
          title: 'Сброс настроек (Format Data)',
          msg: 'Это сотрёт все данные пользователя (/data) и установленные модули. Продолжить?',
          confirmText: 'Стереть всё',
          cancelText: 'Отмена',
          danger: true,
          onConfirm: () => {
            GameState.phoneStorage.clear();
            GameState.modules.clear();
            GameState.romCleanInstalled = true;
            saveGameState();
            closeFullscreenApp(true);
            bootDevice();
          }
        });
        break;
    }
  };

  render();
}

function renderTermuxApp(container) {
  let isSuSession = false;
  container.innerHTML = `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div id="termux-output" style="flex:1; background:#000; color:#39ff14; font-family:monospace; font-size:11.5px; padding:12px; border-radius:8px; overflow-y:auto; white-space:pre-wrap; margin-bottom:10px; height:280px; line-height:1.4;">
Welcome to Termux on POCO X3 Pro (vayu)!
Type 'help' for available commands.
Type 'su' or 'ksu' to request root permissions.
      </div>
      <div style="display:flex; gap:8px;">
        <span id="termux-prompt" style="font-family:monospace; font-size:13px; color:#00f2fe; align-self:center;">$</span>
        <input type="text" id="termux-input" style="flex:1; background:#111; border:1px solid #333; color:#fff; font-family:monospace; font-size:12px; padding:8px 10px; border-radius:6px;" placeholder="help, neofetch, su, ls, free, uname" autocomplete="off">
        <button id="termux-btn-send" style="background:#238636; color:#fff; border:none; padding:8px 14px; border-radius:6px; font-weight:bold; cursor:pointer;">↵</button>
      </div>
      <div style="display:flex; gap:6px; margin-top:8px; overflow-x:auto;">
        <button class="q-btn" data-tcmd="help">help</button>
        <button class="q-btn" data-tcmd="neofetch">neofetch</button>
        <button class="q-btn" data-tcmd="su">su</button>
        <button class="q-btn" data-tcmd="ls /sdcard">ls /sdcard</button>
        <button class="q-btn" data-tcmd="free -m">free -m</button>
        <button class="q-btn" data-tcmd="ps">ps</button>
      </div>
    </div>
  `;

  const output = document.getElementById('termux-output');
  const input = document.getElementById('termux-input');
  const prompt = document.getElementById('termux-prompt');

  const exec = (cmd) => {
    cmd = cmd.trim();
    if (!cmd) return;
    output.textContent += `\n${prompt.textContent} ${cmd}\n`;
    sounds.click();

    const parts = cmd.split(' ');
    const main = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (main === 'clear') {
      output.textContent = '';
    } else if (main === 'help') {
      output.textContent += `Available shell commands:
  help       - Print this help message
  neofetch   - Display system info & ASCII art
  su / ksu   - Escalate to superuser (root)
  whoami     - Print current user ID
  id         - Print UID and GID info
  uname -a   - Print Linux kernel version
  ls [path]  - List directory contents
  cat [file] - Display file contents
  free -m    - Display RAM and swap memory
  df -h      - Display disk partition usage
  ps / top   - Display running processes
  getprop    - Get Android build properties
  setprop    - Set Android build property
  reboot     - Reboot system [recovery|bootloader]
  clear      - Clear terminal window\n`;
    } else if (main === 'su' || main === 'ksu') {
      if (GameState.ksuWorking) {
        if (!GameState.ksuSuperuserApps.has('termux')) {
          triggerSuDialog('KernelSU', () => {
            GameState.ksuSuperuserApps.add('termux');
            isSuSession = true;
            prompt.textContent = '#';
            prompt.style.color = '#ff3366';
            output.textContent += 'Superuser access granted via KernelSU!\n';
            sounds.bootChime();
            checkQuest('ksu_root');
          });
        } else {
          isSuSession = true;
          prompt.textContent = '#';
          prompt.style.color = '#ff3366';
          output.textContent += 'KernelSU: uid=0(root) active.\n';
        }
      } else if (GameState.magiskInstalled) {
        triggerSuDialog('Magisk', () => {
          isSuSession = true;
          prompt.textContent = '#';
          prompt.style.color = '#ff3366';
          output.textContent += 'Superuser access granted via Magisk su binary!\n';
          sounds.bootChime();
        });
      } else {
        sounds.errorTone();
        output.textContent += 'Permission denied: no root found. Flash KernelSU or Magisk in Recovery!\n';
      }
    } else if (main === 'whoami') {
      output.textContent += isSuSession ? 'root\n' : 'u0_a142\n';
    } else if (main === 'id') {
      output.textContent += isSuSession ? 'uid=0(root) gid=0(root) groups=0(root),context=u:r:kernel:s0\n' : 'uid=10148(u0_a148) gid=10148(u0_a148)\n';
    } else if (main === 'uname') {
      output.textContent += `Linux localhost ${GameState.kernelVersion} #1 SMP PREEMPT aarch64 Android\n`;
    } else if (main === 'free') {
      output.textContent += `              total        used        free      shared     buff/cache   available
Mem:           7842        3412        2140         128           2290        4150
Swap:          3072         410        2662\n`;
    } else if (main === 'df') {
      output.textContent += `Filesystem           Size     Used    Avail   Use%  Mounted on
/dev/block/dm-0      4.2G     3.8G     400M    90%  /system
/dev/block/dm-1      1.8G     1.6G     200M    88%  /vendor
/dev/block/sda32     225G      54G     171G    24%  /data
/data/media          225G      54G     171G    24%  /sdcard\n`;
    } else if (main === 'ps' || main === 'top') {
      output.textContent += `USER       PID  %CPU %MEM   VSZ   RSS TTY      STAT START   TIME COMMAND
root         1   0.0  0.1  2.1M  1.1M ?        Ss   12:00   0:02 init
root       412   1.2  0.4 12.4M  4.2M ?        S    12:00   0:15 /system/bin/surfaceflinger
system     890   4.2  8.2  1.8G  640M ?        Sl   12:01   1:42 system_server
u0_a142   2412   2.1  1.4  420M  110M pts/0    R+   12:10   0:05 /data/data/com.termux/files/usr/bin/bash\n`;
    } else if (main === 'ls') {
      const p = arg || '/sdcard';
      if (p.includes('sdcard')) {
        const files = Array.from(new Set([...GameState.phoneStorage, ...GameState.pcDownloads, 'Android', 'DCIM', 'Download', 'TWRP']));
        output.textContent += files.join('   ') + '\n';
      } else {
        output.textContent += 'bin   etc   lib64   build.prop   framework   app   xbin\n';
      }
    } else if (main === 'cat') {
      if (arg.includes('build.prop')) {
        output.textContent += Object.keys(GameState.buildProp).map(k => `${k}=${GameState.buildProp[k]}`).join('\n') + '\n';
      } else if (arg.includes('cpuinfo')) {
        output.textContent += `Processor\t: AArch64 Processor rev 14 (aarch64)
Hardware\t: Qualcomm Technologies, Inc SM8150 (Snapdragon 860)
Features\t: fp asimd evtstrm aes pmull sha1 sha2 crc32 atomics fphp\n`;
      } else {
        output.textContent += `cat: ${arg}: No such file or directory\n`;
      }
    } else if (main === 'neofetch') {
      output.textContent += `
       .-.          u0_a142@vayu
      /   \\         --------------------
     |     |        OS: Android 14 (${GameState.rom || 'Stock'})
     |     |        Host: ${GameState.model}
     |     |        Kernel: ${GameState.kernelVersion}
      \\   /         Uptime: 2 hours, 14 mins
       '-'          CPU: Snapdragon 860 @ ${GameState.cpuFreq}GHz (8 cores)
                    GPU: Adreno 640 @ ${GameState.gpuFreq}MHz
                    Memory: 3412MiB / 7842MiB
                    Root: ${GameState.ksuWorking ? 'KernelSU v0.9.5' : (GameState.magiskInstalled ? 'Magisk v27' : 'None')}\n`;
    } else if (main === 'reboot') {
      if (arg === 'recovery') {
        output.textContent += 'Rebooting into recovery...\n';
        setTimeout(bootToRecovery, 500);
      } else if (arg === 'bootloader' || arg === 'fastboot') {
        output.textContent += 'Rebooting into bootloader...\n';
        setTimeout(bootToFastboot, 500);
      } else {
        output.textContent += 'Rebooting system...\n';
        setTimeout(bootDevice, 500);
      }
    } else {
      output.textContent += `sh: command not found: ${main}. Type 'help' for command list.\n`;
    }

    output.scrollTop = output.scrollHeight;
    input.value = '';
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      exec(input.value);
    }
  });

  document.getElementById('termux-btn-send').addEventListener('click', () => {
    exec(input.value);
  });

  container.querySelectorAll('.q-btn').forEach(btn => {
    btn.onclick = () => {
      exec(btn.dataset.tcmd);
    };
  });
}

function triggerSuDialog(provider, onGranted) {
  UI.magiskSuPrompt.style.display = 'block';
  UI.suPromptTitle.textContent = `${provider} Superuser Request`;
  UI.suPromptDesc.textContent = `Приложение Termux запрашивает root через ${provider}!`;
  sounds.vibrate(60);
  let timeLeft = 10;
  const timer = setInterval(() => {
    timeLeft--;
    UI.suCountdown.textContent = `Таймаут: ${timeLeft}с`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      UI.magiskSuPrompt.style.display = 'none';
    }
  }, 1000);

  UI.suBtnGrant.onclick = () => {
    clearInterval(timer);
    UI.magiskSuPrompt.style.display = 'none';
    sounds.click();
    onGranted();
  };

  UI.suBtnDeny.onclick = () => {
    clearInterval(timer);
    UI.magiskSuPrompt.style.display = 'none';
    sounds.click();
  };
}

// --- APP: SBERBANK (REAL INTEGRITY CHECK) ---
function renderBankApp(container) {
  const pi = getPlayIntegrityVerdicts();

  container.innerHTML = `
    <div style="text-align:center; padding:20px 10px;">
      <div style="display:flex;justify-content:center;margin-bottom:10px;"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M5 10V6l7-3 7 3v4M5 10v9M19 10v9M3 19h18M9 19v-5h6v5"/></svg></div>
      <h3 style="font-size:18px;">СберБанк Онлайн</h3>
      <p style="font-size:12px; color:#888;">Проверка безопасности Google Play Integrity...</p>
      <div id="bank-result-box" style="margin-top:20px; padding:16px; border-radius:12px; text-align:left;">
        <div class="boot-spinner" style="margin:16px auto;"></div>
      </div>
    </div>
  `;

  setTimeout(() => {
    const box = document.getElementById('bank-result-box');
    if (!box) return;

    if (pi.device) {
      sounds.bootChime();
      box.style.background = '#064e3b';
      box.style.border = '1px solid #059669';
      box.innerHTML = `
        <b style="color:#34d399; font-size:14px;">Безопасность подтверждена</b>
        <p style="font-size:12px; margin-top:6px; color:#d1fae5;">
          • MEETS_BASIC_INTEGRITY: ${pi.basic}<br>
          • MEETS_DEVICE_INTEGRITY: ${pi.device}<br>
          • MEETS_STRONG_INTEGRITY: ${pi.strong}<br>
          • ${pi.hiddenByKsu ? 'KernelSU: Root изолирован (Unmount)!' : (pi.hasPif ? 'PlayIntegrityFix активен.' : 'Устройство не модифицировано.')}
        </p>
        <div style="margin-top:14px; background:rgba(0,0,0,0.3); padding:12px; border-radius:8px; text-align:center;">
          <span style="font-size:11px; color:#aaa;">Текущий баланс карты:</span>
          <div style="font-size:24px; font-weight:bold; color:#10b981;">1 337 228 ₽</div>
        </div>
      `;
      checkQuest('bank');
    } else {
      sounds.errorTone();
      box.style.background = '#450a0a';
      box.style.border = '1px solid #dc2626';
      box.innerHTML = `
        <b style="color:#f87171; font-size:14px;">${pi.rootConflict ? 'Ошибка: конфликт двух Root (KSU + Magisk)!' : 'Вход заблокирован: угроза безопасности'}</b>
        <p style="font-size:12px; margin-top:6px; color:#fecaca;">
          MEETS_BASIC_INTEGRITY: ${pi.basic}<br>
          MEETS_DEVICE_INTEGRITY: false<br>
          MEETS_STRONG_INTEGRITY: false<br><br>
          <b>Как исправить:</b><br>
          • В <b>KernelSU Manager</b> включите «Изолировать root» для СберБанка!<br>
          • Или установите модуль <code>PlayIntegrityFix.zip</code> в рекавери!
        </p>
      `;
    }
  }, 900);
}

// --- APP: ANTUTU BENCHMARK ---
function renderAntutuApp(container) {
  container.innerHTML = `
    <div style="text-align:center; padding:16px;">
      <div style="display:flex;justify-content:center;margin-bottom:8px;"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2.5 3.5 5.5 6 5.5 10a5.5 5.5 0 1 1-11 0c0-2 .8-3.8 2-5.2.5 1.8 1.5 2.7 2.5 2.7.5-2 .5-4.5 1-7.5z"/></svg></div>
      <h3 style="font-size:18px;">AnTuTu Benchmark v10</h3>
      <p style="font-size:12px; color:#888;">Тестирование производительности Snapdragon 860</p>

      <div style="margin:24px 0;">
        <div id="antutu-num" style="font-size:42px; font-weight:900; color:#ff9900;">
          ${GameState.antutuScore > 0 ? GameState.antutuScore.toLocaleString() : '--- ---'}
        </div>
        <span style="font-size:12px; color:#888;">Баллов в общем зачете</span>
      </div>

      <button id="btn-start-antutu" class="rec-big-btn" style="background:#dc2626; border-color:#ef4444; width:85%; margin:auto;">
        Запустить тестирование
      </button>

      <div id="antutu-spinner-box" style="display:none; margin-top:20px;">
        <div class="boot-spinner" style="margin:auto;"></div>
        <div id="antutu-sub-status" style="font-size:12px; color:#aaa; margin-top:10px;">Тестирование 3D Vulkan...</div>
      </div>
    </div>
  `;

  document.getElementById('btn-start-antutu').addEventListener('click', () => {
    sounds.click();
    document.getElementById('btn-start-antutu').style.display = 'none';
    const sBox = document.getElementById('antutu-spinner-box');
    sBox.style.display = 'block';

    const stages = ['Тест CPU Multi-Core...', '3D Vulkan Graphics...', 'Тест RAM & UFS 3.1...', 'UX & Частота кадров...'];
    let idx = 0;
    const sub = document.getElementById('antutu-sub-status');

    const intv = setInterval(() => {
      if (idx < stages.length) {
        sub.textContent = stages[idx];
        sounds.beep(420 + idx * 90, 0.05);
        idx++;
      } else {
        clearInterval(intv);
        sBox.style.display = 'none';
        document.getElementById('btn-start-antutu').style.display = 'inline-block';
        document.getElementById('btn-start-antutu').textContent = 'Повторить тест';

        let base = 560000;
        if (GameState.rom === 'pixel') base = 670000;
        if (GameState.rom === 'lineage') base = 730000;
        if (GameState.rom === 'evolution') base = 780000;
        if (GameState.rom === 'crdroid') base = 950000;

        if (GameState.kernel === 'ngk_ksu') base += 140000;
        if (GameState.kernel === 'stormbreaker') base += 250000;
        if (GameState.cpuFreq >= 3.2) base += 45000;
        GameState.cpuTemp = Math.min(53.0, GameState.cpuTemp + 6.5);
        GameState.thermalThrottled = GameState.cpuTemp >= 46.0 && GameState.thermalProfile === 'stock';
        if (GameState.thermalThrottled) base -= 75000;

        GameState.antutuScore = base + Math.floor(Math.random() * 8000);
        document.getElementById('antutu-num').textContent = GameState.antutuScore.toLocaleString();
        sounds.bootChime();
        sounds.vibrate(100);
        saveGameState();

        if (GameState.thermalThrottled) {
          showToast('Троттлинг!', `Нагрев ${GameState.cpuTemp.toFixed(1)}°C снизил результат AnTuTu на сток-термале.`, 'warning');
        }
        if (GameState.antutuScore > 1000000) {
          checkQuest('antutu_record');
          showToast('AnTuTu Рекорд!', `${GameState.antutuScore.toLocaleString()} баллов на разогнанном ядре!`, 'success');
        }
      }
    }, 650);
  });
}

// --- PC STATION & 4PDA OVERLAY ---
function updatePcStatusUI() {
  const chip = document.getElementById('pc-device-chip');
  const led = document.getElementById('pc-status-led');
  const strip = document.getElementById('term-hint-strip');

  const recShort = GameState.recoveryInstalled
    ? (GameState.recoveryType === 'orangefox' ? 'OrangeFox' : 'TWRP')
    : 'Stock Recovery';
  const lockStr = GameState.bootloaderUnlocked ? 'Unlocked' : 'Locked';

  if (chip) {
    chip.textContent = `${GameState.screenState} • ${recShort} • ${lockStr}`;
  }
  if (led) {
    led.classList.toggle('offline', !GameState.usbConnected);
  }

  let nextCmd = '';
  let hintText = '';
  if (!GameState.usbConnected) {
    hintText = 'USB кабель отключён. Включите USB в шторке быстрых настроек.';
  } else if (GameState.screenState === 'FASTBOOT') {
    if (!GameState.bootloaderUnlocked) {
      if (!GameState.oemUnlocking) {
        hintText = 'Fastboot: для разблокировки включите «OEM Unlock» в Настройках -> О телефоне (7 тапов) -> Для разработчиков!';
      } else {
        hintText = 'OEM Unlock активен! Выполните: fastboot oem unlock (сотрёт /data) или fastboot getvar all.';
        nextCmd = 'fastboot oem unlock';
      }
    } else if (!GameState.recoveryInstalled) {
      hintText = 'Загрузчик разблокирован! Прошейте TWRP или OrangeFox перед переходом в Recovery.';
      nextCmd = 'fastboot flash recovery twrp_3.7.0.img';
    } else {
      hintText = 'Кастомное рекавери прошито. Перезагрузитесь в Recovery для установки ZIP.';
      nextCmd = 'fastboot reboot recovery';
    }
  } else if (GameState.screenState === 'CRASHDUMP') {
    hintText = 'CrashDump! Зажмите [Power + Vol−] -> Fastboot -> выполните fastboot -w (или Wipe Format Data в TWRP).';
  } else if (GameState.screenState === 'OS') {
    if (!GameState.bootloaderUnlocked && !GameState.oemUnlocking) {
      hintText = 'В системе. Откройте Настройки -> О телефоне (7 тапов) -> Разработчику -> включите OEM Unlock, затем adb reboot bootloader.';
    } else if (!GameState.bootloaderUnlocked) {
      hintText = 'OEM Unlock включён! Переведите телефон в Fastboot ([Power + Vol−] или adb reboot bootloader).';
      nextCmd = 'adb reboot bootloader';
    } else if (!GameState.recoveryInstalled) {
      hintText = 'Загрузчик открыт, но стоит Stock Mi Recovery. Перейдите в Fastboot и прошейте TWRP/OrangeFox.';
      nextCmd = 'adb reboot bootloader';
    } else {
      hintText = 'ADB готов. Скачайте прошивку/ядро на 4PDA и передайте через adb push files (или adb logcat).';
      nextCmd = 'adb push files';
    }
  } else if (GameState.screenState === 'RECOVERY' && GameState.adbSideloadActive) {
    hintText = 'Режим ADB Sideload активен! Отправьте пакет с ПК командой: adb sideload <файл.zip>';
  } else {
    hintText = `Режим ${GameState.screenState}. Доступны команды ADB / Fastboot.`;
  }

  if (strip) strip.textContent = hintText;
  document.querySelectorAll('.q-btn[data-cmd]').forEach(btn => {
    btn.classList.toggle('suggested', !!nextCmd && btn.dataset.cmd === nextCmd);
  });
}

function bindPcHud() {
  UI.hudPcToggle.addEventListener('click', () => {
    sounds.click();
    updatePcStatusUI();
    UI.pcOverlay.classList.add('active');
  });

  UI.btnClosePc.addEventListener('click', () => {
    sounds.click();
    UI.pcOverlay.classList.remove('active');
  });

  const resetBtn = document.getElementById('btn-reset-save');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      sounds.click();
      UI.pcOverlay.classList.remove('active');
      showDialog({
        title: 'Сбросить прогресс игры?',
        msg: 'Телефон вернётся к заводской HyperOS 1.0, заблокированному загрузчику и стоковому Mi Recovery 5.0.',
        confirmText: 'Сбросить',
        cancelText: 'Отмена',
        danger: true,
        onConfirm: () => resetGameProgress()
      });
    });
  }

  UI.pcTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      sounds.click();
      UI.pcTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      Object.keys(UI.pcViews).forEach(k => {
        UI.pcViews[k].classList.toggle('active', k === target);
      });
    });
  });
}

// --- PC FASTBOOT / ADB CONSOLE ---
function bindPcTerminal() {
  const send = () => {
    const val = UI.pcInput.value.trim();
    if (!val) return;
    executePcCommand(val);
    UI.pcInput.value = '';
  };

  UI.pcSend.addEventListener('click', send);
  UI.pcInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send();
  });

  document.querySelectorAll('.q-btn[data-cmd]').forEach(b => {
    b.addEventListener('click', () => executePcCommand(b.dataset.cmd));
  });
}

function termLog(text, type = 'info') {
  const p = document.createElement('p');
  p.className = `t-line ${type}`;
  p.textContent = text;
  UI.pcLog.appendChild(p);
  UI.pcLog.scrollTop = UI.pcLog.scrollHeight;
}

function executePcCommand(cmd) {
  termLog(`C:\\platform-tools> ${cmd}`, 'cmd');
  sounds.click();

  if (!GameState.usbConnected) {
    sounds.errorTone();
    termLog('error: device not found (USB кабель не подключен к ПК!)', 'error');
    return;
  }

  const parts = cmd.trim().split(/\s+/);
  const tool = parts[0].toLowerCase();
  const sub = parts[1] ? parts[1].toLowerCase() : '';
  const arg = parts[2] ? parts[2].toLowerCase() : '';

  if (tool === 'help') {
    termLog('--- Команды Fastboot & ADB ---', 'info');
    termLog('fastboot devices - список устройств в Fastboot', 'info');
    termLog('fastboot getvar all - переменные загрузчика (slot, anti, unlocked, voltage)', 'info');
    termLog('fastboot oem device-info - статус безопасности загрузчика', 'info');
    termLog('fastboot oem unlock / flashing unlock - разблокировка (нужен OEM Unlock в ОС)', 'info');
    termLog('fastboot -w / erase userdata - сброс /data из Fastboot (лечит CrashDump)', 'info');
    termLog('fastboot flash recovery <img | vbmeta vbmeta.img> - прошивка раздела', 'info');
    termLog('fastboot flash boot <файл.img> - прошивка ядра (KernelSU)', 'info');
    termLog('fastboot reboot [recovery|bootloader] - перезагрузка', 'info');
    termLog('adb devices / adb logcat - статус и живой лог ядра/системы', 'info');
    termLog('adb shell <cmd> - выполнить команду внутри телефона (getprop, id, dumpsys)', 'info');
    termLog('adb sideload <файл.zip> - прямая прошивка ZIP в TWRP Sideload', 'info');
    termLog('adb push <файл> /sdcard/ - отправка скачанных файлов на телефон', 'info');
    termLog('cls / clear - очистить консоль', 'info');
    return;
  }

  if (tool === 'cls' || tool === 'clear') {
    UI.pcLog.innerHTML = '';
    return;
  }

  // FASTBOOT
  if (tool === 'fastboot') {
    if (GameState.screenState !== 'FASTBOOT') {
      sounds.errorTone();
      termLog('< waiting for any device > (Переведите телефон в Fastboot: Power + Vol− или adb reboot bootloader)', 'warning');
      return;
    }

    if (sub === 'devices') {
      termLog(`${GameState.serial}\tfastboot`, 'success');
    } else if (sub === 'getvar') {
      termLog(`(bootloader) version-bootloader: vayu-0.2.1-rel`, 'info');
      termLog(`(bootloader) product: vayu`, 'info');
      termLog(`(bootloader) current-slot: ${GameState.activeSlot || 'a'}`, 'info');
      termLog(`(bootloader) slot-count: 2`, 'info');
      termLog(`(bootloader) anti: 1`, 'info');
      termLog(`(bootloader) secure: yes`, 'info');
      termLog(`(bootloader) unlocked: ${GameState.bootloaderUnlocked ? 'yes' : 'no'}`, GameState.bootloaderUnlocked ? 'success' : 'warning');
      termLog(`(bootloader) battery-voltage: ${GameState.batteryVoltage || 4180}mV`, 'info');
      termLog(`(bootloader) partition-type:userdata: f2fs`, 'info');
      termLog(`(bootloader) max-download-size: 0x30000000`, 'info');
      termLog(`all: Done!`, 'success');
    } else if (sub === 'oem' && arg === 'device-info') {
      termLog(`(bootloader) Verity mode: ${GameState.vbmetaDisabled ? 'disabled' : 'enforcing'}`, 'info');
      termLog(`(bootloader) Device unlocked: ${GameState.bootloaderUnlocked}`, 'info');
      termLog(`(bootloader) Device critical unlocked: ${GameState.bootloaderUnlocked}`, 'info');
      termLog(`(bootloader) Charger screen enabled: true`, 'info');
      termLog(`OKAY [  0.008s]`, 'success');
    } else if ((sub === 'oem' || sub === 'flashing') && arg === 'unlock') {
      if (!GameState.oemUnlocking && !GameState.bootloaderUnlocked) {
        sounds.errorTone();
        termLog(`FAILED (remote: 'Flashing Unlock is not allowed')`, 'error');
        termLog(`Включите «Заводская разблокировка (OEM)» в Настройках -> О телефоне (7 тапов) -> Для разработчиков!`, 'warning');
        return;
      }
      if (GameState.bootloaderUnlocked) {
        termLog(`(bootloader) Device already unlocked.`, 'info');
        return;
      }
      sounds.bootChime();
      GameState.bootloaderUnlocked = true;
      GameState.romCleanInstalled = true;
      GameState.modules.clear();
      termLog('(bootloader) Verifying OEM unlock token...', 'info');
      termLog('(bootloader) Unlocking bootloader...', 'warning');
      termLog('Erasing \'userdata\' (security wipe)... OKAY [  2.814s]', 'warning');
      termLog('OKAY [  3.412s]', 'success');
      termLog('finished. Загрузчик разблокирован, /data очищен!', 'info');
      setScreenState('FASTBOOT');
      checkQuest('unlock');
    } else if (sub === '-w' || (sub === 'erase' && arg === 'userdata') || (sub === 'format' && arg === 'userdata')) {
      GameState.romCleanInstalled = true;
      GameState.modules.clear();
      saveGameState();
      termLog('Erasing \'userdata\'...', 'info');
      termLog('CreateProcess failed fallback -> formatting f2fs partition...', 'info');
      termLog('Erasing \'cache\'...', 'info');
      termLog('OKAY [  1.940s]', 'success');
    } else if (sub === 'flash') {
      if (!GameState.bootloaderUnlocked) {
        sounds.errorTone();
        termLog('FAILED (remote: Device is locked. Cannot flash unauthorized partitions!)', 'error');
        termLog('Сначала включите OEM Unlock в системе и выполните: fastboot oem unlock', 'warning');
        return;
      }
      if (arg === 'recovery') {
        const file = parts[3] || 'twrp_3.7.0.img';
        if (file.includes('orangefox')) {
          GameState.recoveryType = 'orangefox';
          termLog(`Sending 'recovery' (79872 KB)... OKAY [  1.810s]`, 'info');
          termLog(`Writing 'recovery' (OrangeFox R11.1)...`, 'info');
        } else {
          GameState.recoveryType = 'twrp';
          termLog(`Sending 'recovery' (65536 KB)... OKAY [  1.420s]`, 'info');
          termLog(`Writing 'recovery' (TWRP 3.7.0)...`, 'info');
        }
        termLog('OKAY [  0.640s]', 'success');
        GameState.recoveryInstalled = true;
        saveGameState();
        updatePcStatusUI();
        setScreenState('FASTBOOT');
        checkQuest('recovery');
      } else if (arg === 'vbmeta') {
        GameState.vbmetaDisabled = true;
        saveGameState();
        termLog(`Sending 'vbmeta' (8 KB)... OKAY [  0.012s]`, 'info');
        termLog(`Rewriting vbmeta struct (--disable-verity --disable-verification)...`, 'info');
        termLog('OKAY [  0.044s]', 'success');
      } else if (arg === 'boot') {
        termLog(`Sending 'boot_${GameState.activeSlot || 'a'}' (65536 KB)...`, 'info');
        termLog(`Writing 'boot_${GameState.activeSlot || 'a'}' with KernelSU patched kernel...`, 'info');
        termLog('OKAY [  1.120s]', 'success');
        GameState.kernel = 'ngk_ksu';
        GameState.kernelVersion = 'Linux 4.14.336-NGK-KernelSU';
        GameState.ksuWorking = true;
        saveGameState();
        checkQuest('ksu_kernel');
      } else {
        termLog(`fastboot flash: неизвестный раздел [${arg}]`, 'error');
      }
    } else if (sub === 'reboot') {
      if (arg === 'recovery') {
        termLog('Rebooting into recovery...', 'info');
        bootToRecovery();
      } else if (arg === 'bootloader') {
        termLog('Rebooting into bootloader...', 'info');
        bootToFastboot();
      } else {
        termLog('Rebooting into system...', 'info');
        bootDevice();
      }
    } else {
      termLog(`fastboot: неизвестная команда [${sub}]. Введите help.`, 'error');
    }
    updatePcStatusUI();
    return;
  }

  // ADB
  if (tool === 'adb') {
    if (GameState.screenState !== 'OS' && GameState.screenState !== 'RECOVERY') {
      sounds.errorTone();
      termLog('error: device offline (Телефон должен быть в OS или Рекавери)', 'warning');
      return;
    }

    if (GameState.screenState === 'OS' && !GameState.usbDebugging) {
      sounds.errorTone();
      termLog(`error: device unauthorized (${GameState.serial} unauthorized). Включите «Отладку по USB» в Настройках -> Для разработчиков!`, 'warning');
      return;
    }

    if (sub === 'devices') {
      const modeTag = GameState.screenState === 'RECOVERY' ? (GameState.adbSideloadActive ? 'sideload' : 'recovery') : 'device';
      termLog(`List of devices attached\n${GameState.serial}\t${modeTag}`, 'success');
    } else if (sub === 'sideload') {
      if (GameState.screenState !== 'RECOVERY' || !GameState.recoveryInstalled) {
        sounds.errorTone();
        termLog('adb: sideload connection failed: телефон должен быть в TWRP / OrangeFox (можно включить Advanced -> ADB Sideload)', 'error');
        return;
      }
      const target = parts[2] || Array.from(GameState.pcDownloads).find(f => f.endsWith('.zip')) || '';
      if (!target) {
        termLog('Использование: adb sideload <файл.zip> (сначала скачайте ZIP во вкладке 4PDA / Ядра / Модули)', 'warning');
        return;
      }
      termLog(`serving: '${target}' (~48%)...`, 'info');
      termLog(`Total xfer: 1.00x`, 'success');
      GameState.adbSideloadActive = false;
      executeRecoveryFlash(target);
    } else if (sub === 'logcat') {
      const pi = getPlayIntegrityVerdicts();
      termLog(`--------- beginning of main`, 'info');
      termLog(`11-30 23:14:01.104  412  412 I SurfaceFlinger: Refresh rate=${GameState.displayRefreshRate}Hz mode=${GameState.displayColorMode}`, 'info');
      termLog(`11-30 23:14:01.388  890  912 I thermal-engine: CPU=${GameState.cpuTemp.toFixed(1)}C throttled=${GameState.thermalThrottled} bat=${Math.round(GameState.battery)}%`, GameState.thermalThrottled ? 'warning' : 'info');
      termLog(`11-30 23:14:01.640  114  114 ${pi.rootConflict ? 'E' : 'I'} RootDaemon: ksu=${GameState.ksuWorking} magisk=${GameState.magiskInstalled} selinux=${GameState.selinuxMode}`, pi.rootConflict ? 'error' : 'info');
      termLog(`11-30 23:14:02.012 1840 1902 ${pi.device ? 'I' : 'W'} PlayIntegrity: BASIC=${pi.basic} DEVICE=${pi.device} STRONG=${pi.strong}`, pi.device ? 'success' : 'warning');
    } else if (sub === 'shell') {
      const shCmd = parts.slice(2).join(' ');
      if (!shCmd) {
        termLog(`vayu:/ ${GameState.ksuWorking || GameState.magiskInstalled ? '#' : '$'} (передайте команду: adb shell getprop / id / dumpsys battery / wm density 440)`, 'info');
      } else if (shCmd.startsWith('getprop')) {
        Object.keys(GameState.buildProp).forEach(k => termLog(`[${k}]: [${GameState.buildProp[k]}]`, 'info'));
        termLog(`[ro.boot.verifiedbootstate]: [${GameState.bootloaderUnlocked ? 'orange' : 'green'}]`, 'info');
      } else if (shCmd.startsWith('dumpsys battery')) {
        termLog(`  USB powered: ${GameState.usbConnected}`, 'info');
        termLog(`  level: ${Math.round(GameState.battery)}`, 'info');
        termLog(`  voltage: ${GameState.batteryVoltage || 4180}`, 'info');
        termLog(`  temperature: ${Math.round(GameState.cpuTemp * 10)}`, 'info');
      } else if (shCmd.startsWith('wm density')) {
        const val = parseInt(shCmd.split(/\s+/)[2], 10);
        if (val >= 280 && val <= 600) {
          GameState.dpiScale = val;
          saveGameState();
          termLog(`Override density: ${val} dpi`, 'success');
        } else {
          termLog(`Physical density: 395 | Override: ${GameState.dpiScale}`, 'info');
        }
      } else if (shCmd === 'uname -a' || shCmd === 'uname') {
        termLog(`Linux localhost ${GameState.kernelVersion} #1 SMP PREEMPT aarch64`, 'info');
      } else if (shCmd === 'id') {
        termLog(GameState.ksuWorking || GameState.magiskInstalled ? 'uid=0(root) gid=0(root) context=u:r:su:s0' : 'uid=2000(shell) gid=2000(shell)', 'info');
      } else {
        termLog(`shell: executed '${shCmd}' (exit 0)`, 'info');
      }
    } else if (sub === 'push') {
      const f = parts[2] || 'files';
      if (GameState.pcDownloads.size === 0) {
        termLog('В папке загрузок ПК пусто! Сначала скачайте нужные файлы на вкладке 4PDA / Ядра / Модули.', 'warning');
        return;
      }
      termLog(`Pushing ${f} to /sdcard/...`, 'info');
      GameState.pcDownloads.forEach(file => GameState.phoneStorage.add(file));
      saveGameState();
      termLog(`100% — передано файлов: ${GameState.pcDownloads.size} в /sdcard/`, 'success');
    } else if (sub === 'reboot') {
      if (arg === 'recovery') bootToRecovery();
      else if (arg === 'bootloader') bootToFastboot();
      else bootDevice();
    } else {
      termLog(`adb: команда [${sub}] не найдена.`, 'error');
    }
    updatePcStatusUI();
  }
}

// --- 4PDA FORUM DOWNLOADS (REALISTIC FILE SIZES & STREAM PROGRESS) ---
function bindForumDownloads() {
  document.querySelectorAll('.btn-download').forEach(btn => {
    const file = btn.dataset.file;
    const descEl = btn.parentElement?.querySelector('.dl-desc span');
    if (descEl && file && !descEl.textContent.includes('•')) {
      descEl.textContent += ` • ${formatFileSize(file)}`;
    }

    btn.addEventListener('click', () => {
      if (btn.dataset.downloading === '1' || GameState.pcDownloads.has(file)) return;
      sounds.click();
      const sizeMb = FILE_SIZES_MB[file] ?? 24;
      const totalMs = Math.min(1800, Math.max(450, sizeMb * 0.7));
      const startTime = Date.now();
      btn.dataset.downloading = '1';
      btn.disabled = true;

      const timer = setInterval(() => {
        const pct = Math.min(100, Math.round(((Date.now() - startTime) / totalMs) * 100));
        btn.textContent = `${pct}%`;
        if (pct >= 100) {
          clearInterval(timer);
          delete btn.dataset.downloading;
          btn.disabled = false;
          GameState.pcDownloads.add(file);
          GameState.phoneStorage.add(file);
          saveGameState();
          btn.textContent = '✓ Скачано';
          btn.classList.add('downloaded');
          termLog(`4PDA: Загружен [${file}] (${formatFileSize(file)}) -> /sdcard/`, 'info');
        }
      }, 90);
    });
  });
}

// --- MI FLASH TOOL ---
function bindMiFlash() {
  UI.btnMfRefresh.addEventListener('click', () => {
    sounds.click();
    updateMiFlashDevice();
  });

  UI.btnMfFlash.addEventListener('click', () => {
    sounds.click();
    if (!GameState.usbConnected || GameState.screenState !== 'FASTBOOT') {
      sounds.errorTone();
      termLog('Mi Flash Error: Устройство не найдено в Fastboot!', 'error');
      showToast('Mi Flash Tool', 'Переведите телефон в Fastboot Mode и подключите USB.', 'warning');
      return;
    }

    UI.mfStatusText.textContent = 'Flashing...';
    UI.mfResultText.textContent = 'In progress';
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      UI.mfProgressBar.style.width = `${progress}%`;
      sounds.beep(700 + progress * 5, 0.03);

      if (progress >= 100) {
        clearInterval(interval);
        UI.mfStatusText.textContent = 'Success';
        UI.mfResultText.textContent = 'SUCCESS';
        sounds.bootChime();
        sounds.vibrate(80);

        GameState.rom = 'stock';
        GameState.romCleanInstalled = true;
        GameState.recoveryType = 'stock';
        GameState.recoveryInstalled = false;
        GameState.kernel = 'stock';
        GameState.kernelVersion = 'Linux 4.14.336-stock';
        GameState.ksuWorking = false;
        GameState.magiskInstalled = false;
        GameState.modules.clear();

        const isLock = document.querySelector('input[name="mf-opt"]:checked').value === 'lock';
        if (isLock) GameState.bootloaderUnlocked = false;

        saveGameState();
        updatePcStatusUI();
        termLog('Mi Flash: Официальная HyperOS Stock и стоковое Mi Recovery восстановлены!', 'success');
        bootDevice();
      }
    }, 220);
  });
}

function updateMiFlashDevice() {
  if (GameState.usbConnected && GameState.screenState === 'FASTBOOT') {
    UI.mfDeviceName.textContent = `${GameState.serial} (fastboot)`;
  } else {
    UI.mfDeviceName.textContent = 'Не обнаружен';
  }
}

// --- QUESTS PROGRESSION SYSTEM ---
function renderQuests() {
  UI.questsScroll.innerHTML = '';
  GameState.quests.forEach(q => {
    const item = document.createElement('div');
    item.className = `quest-item ${q.done ? 'completed' : ''}`;
    item.innerHTML = `
      <div class="q-icon">
        ${q.done ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="#64748b"/></svg>'}
      </div>
      <div class="q-body">
        <div class="q-title">${q.title}</div>
        <div class="q-desc">${q.desc}</div>
        <div class="q-reward">+${q.exp} Репутации 4PDA</div>
      </div>
      <div class="q-pill ${q.done ? 'done' : ''}">${q.done ? 'Выполнено' : 'В процессе'}</div>
    `;
    UI.questsScroll.appendChild(item);
  });
}

function checkQuest(id) {
  const q = GameState.quests.find(item => item.id === id);
  if (q && !q.done) {
    q.done = true;
    GameState.modderReputation += Math.round((q.exp || 100) / 4);
    sounds.bootChime();
    sounds.vibrate(100);
    renderQuests();
    saveGameState();
  }
}

window.addEventListener('DOMContentLoaded', initApp);
