var startMyCustomMod = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready) {
        clearInterval(startMyCustomMod);

        Game.registerMod("myShadowAchievements", {
            init: function() {
                // 1. 自動日本語化（未設定の場合のみ）
                if (localStorage.getItem('CookieClickerLang') !== 'JA') {
                    localStorage.setItem('CookieClickerLang', 'JA');
                    if (typeof Game.LoadLang === 'function') {
                        Game.LoadLang('JA');
                    }
                }

                // 2. 隠し実績の定義
                var iconAll = new Array(10, 0); // 黄金の王冠アイコン（完全制覇用）
                var achAll = new Game.Achievement(
                    '真の完全制覇', 
                    '他のすべての実績と隠し実績を完全に制覇した。<q>もう何も残っていない…本当に？いまはまだ…ね</q>', 
                    iconAll
                );
                achAll.pool = 'shadow';

                var iconCheat = new Array(23, 2); // 青りんご・緑の果実アイコン（禁断の果実用）
                var achCheat = new Game.Achievement(
                    '禁断の果実', 
                    'デバッグメニューを開き、チートの力を実際に行使した。<q>毒リンゴを食べたようなものだよ、嘘つきめ</q>', 
                    iconCheat
                );
                achCheat.pool = 'shadow';

                // 3. チートボタンの使用を検知
                var debugDiv = document.getElementById('debug');
                if (debugDiv) {
                    debugDiv.addEventListener('click', function(e) {
                        if (e.target && (e.target.classList.contains('option') || e.target.tagName === 'A')) {
                            Game.Win('禁断の果実');
                        }
                    });
                }

                // 4. 全実績解除の判定
                Game.registerHook('logic', function() {
                    if (Game.T % 30 !== 0) return;
                    if (Game.HasAchiev('真の完全制覇')) return;

                    var allUnlocked = true;
                    for (var i in Game.Achievements) {
                        var a = Game.Achievements[i];
                        if (a.name !== '真の完全制覇' && a.pool !== 'unused') {
                            if (!a.won) {
                                allUnlocked = false;
                                break;
                            }
                        }
                    }

                    if (allUnlocked) {
                        Game.Win('真の完全制覇');
                    }
                });
            }
        });
    }
}, 500);

