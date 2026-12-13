# WAR GARDENIA

Game perang offline 5 vs 5 bergaya MOBA. Dua kelompok berebut menghancurkan inti bunga lawan.

**Main di browser:** https://tagalungpey-stack.github.io/WAR-GARDENIA/
**Unduh APK:** https://github.com/tagalungpey-stack/WAR-GARDENIA/releases/latest/download/WAR-GARDENIA.apk

## Fitur
- Offline penuh. APK tidak meminta izin internet.
- 3 lane, 6 menara per tim, gelombang minion, inti (core) di tiap markas.
- 10 karakter, masing-masing punya 3 skill berbeda (Q, W, R).
- Mode **Klasik** (tanpa poin) dan **Rank** (Warrior, Elite, Master, Grandmaster, Mythic).
- Room dengan kode, pilih tim, pilih karakter, sisanya diisi bot.
- Joystick geser + tombol skill, auto-attack, respawn, level, gold.
- Rank tersimpan di perangkat (localStorage).

## Karakter
| Karakter | Peran | Skill 1 | Skill 2 | Ultimate |
|---|---|---|---|---|
| Veri Op | Mage | Petal Nova | Veri Shield | Supernova |
| Aming | Assassin | Dash Kill | Silent Cut | Assassinate |
| Bihun | Tank | Bihun Wall | Noodle Slam | Fortress |
| Iman | Support | Mend | Faith Bind | Miracle |
| Vian | Marksman | Triple Arrow | Piercing Bolt | Rain of Arrows |
| Dadang | Fighter | Dadang Smash | Iron Body | Rampage |
| Ahong | Mage | Flame Lotus | Smoke Screen | Dragon Breath |
| Mail | Trapper | Mail Bomb | Trap Wire | Airstrike |
| Iwa | Tank | Earth Shard | Stone Skin | Quake |
| Uwa | Support | Moon Beam | Moon Blessing | Eclipse |

## Struktur
- `index.html`, `style.css`, `game.js` - game web (juga dipakai di dalam APK).
- `android/` - proyek Android WebView, memuat `file:///android_asset/index.html`.
- `.github/workflows/build-apk.yml` - build APK otomatis dan unggah ke Releases.

## Build APK
Push ke `main` memicu workflow **Build APK**. Hasilnya dirilis sebagai `WAR-GARDENIA.apk`.
