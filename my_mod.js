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

                // 2. 隠し実績の定義（日本語モードでもセリフが消えないよう ddesc を直接指定）
                var iconAll = new Array(10, 0);
                var descAll = '他のすべての実績と隠し実績を完全に制覇した。<div class="line"></div><i style="color:#ccc;">「もう何も残っていない…データでも消せば？」</i>';
                var achAll = new Game.Achievement(
                    '真の完全制覇', 
                    descAll, 
                    iconAll
                );
                achAll.pool = 'shadow';
                achAll.ddesc = descAll; // 日本語表示用の説明文を強制セット

                var iconCheat = new Array(23, 2);
                var descCheat = 'デバッグメニューを開き、チートの力を実際に行使した。<div class="line"></div><i style="color:#ccc;">「毒リンゴを食べたようなものだよ、嘘つきめ」</i>';
                var achCheat = new Game.Achievement(
                    '禁断の果実', 
                    descCheat, 
                    iconCheat
                );
                achCheat.pool = 'shadow';
                achCheat.ddesc = descCheat; // 日本語表示用の説明文を強制セット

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
                        if (a.name !== '真の完全制覇' && (a.pool === '' || a.pool === 'shadow')) {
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
