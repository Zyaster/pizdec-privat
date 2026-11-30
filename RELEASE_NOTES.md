**RomFlasherSimulator.apk** — версия 2.1.0 (Realism Update).

### Что нового

- **Настоящий OEM Unlock и Fastboot (`vayu`):** `fastboot oem unlock` / `flashing unlock` теперь требуют включения **«Заводская разблокировка (OEM)»** в *Настройки → О телефоне (7 тапов) → Для разработчиков* и честно вайпают `/data` при разблокировке. Добавлены команды `fastboot getvar all`, `fastboot oem device-info`, `fastboot -w` / `erase userdata`, `fastboot flash vbmeta --disable-verity`, `adb sideload`, `adb shell` (`getprop`, `dumpsys battery`, `wm density`, `id`, `uname -a`) и `adb logcat`.
- **Улучшенные TWRP / OrangeFox и MT Manager:**
  - Живой прогресс-бар прошивки и нагрев CPU при записи разделов.
  - Интерактивный **Terminal CLI** (`ls`, `df -h`, `uname -a`, `twrp wipe cache`) и режим **ADB Sideload** в разделе `Advanced`.
  - Реальный **Nandroid Backup & Restore**: бэкапы сохраняют текущую ОС, ядро, Root и модули, а Restore откатывает именно выбранный образ.
  - Запись реального `/sdcard/recovery.log` с просмотром внутри **MT Manager** и отображением скачанных пакетов в `/sdcard`.
- **Физика железа и 3-уровневая Play Integrity:**
  - Живой разряд и зарядка от USB (`⚡` + вольтаж в `mV`), нагрев процессора и **термал-троттлинг** при ≥46°C (влияет на результат AnTuTu), выключение при `0%` заряда.
  - Раздельная аттестация **Google Play Integrity** (`BASIC`, `DEVICE`, `STRONG`) и детект конфликта при одновременной установке `KernelSU + Magisk`.
  - На 4PDA добавлены реальные размеры файлов и прогресс скачивания в %, а в настройках разработчика заработала скорость анимаций `--anim-mult`.

### Установка

```bash
adb install -r RomFlasherSimulator.apk
```
