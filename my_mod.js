// クッキークリッカー オリジナル隠し実績＆自動日本語化Mod（修正版）
var checkGameReady = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready) {
        clearInterval(checkGameReady);

        // 1. 自動日本語化
        if (localStorage.getItem('CookieClickerLang') !== 'JA') {
            localStorage.setItem('CookieClickerLang', 'JA');
            if (typeof Game.LoadLang === 'function') {
                Game.LoadLang('JA');
            }
        }

        // 2. 隠し実績の定義（アイコン座標  を正しく指定）
        var achAll = new Game.Achievement(
            '真の完全制覇', 
            '他のすべての実績と隠し実績を完全に制覇した。<q>もう何も残っていない…本当に？</q>', 
            
        );
        achAll.pool = 'shadow';

        var achCheat = new Game.Achievement(
            '禁断の果実', 
            'デバッグメニューを開き、禁断の力を実際に行使した。<q>開発者の権限は甘い蜜の味がする。</q>', 
            
        );
        achCheat.pool = 'shadow';

        // 統計画面の表示リストを更新させる
        Game.RebuildUpgrades();

        // 3. チートボタンの使用を検知
        document.addEventListener('click', function(e) {
            if (e.target && e.target.closest('#debug')) {
                if (e.target.classList.contains('option') || e.target.tagName === 'A') {
                    Game.Win('禁断の果実');
                }
            }
        }, true);

        // 4. 全実績解除の判定ループ
        setInterval(function() {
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
        }, 1000);
    }
}, 500);

