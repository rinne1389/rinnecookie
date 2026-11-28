// クッキークリッカー オリジナル隠し実績＆自動日本語化Mod
var checkGameReady = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready) {
        clearInterval(checkGameReady);

        // ==========================================
        // 1. 自動日本語化（未設定の場合に日本語へ切り替え）
        // ==========================================
        if (localStorage.getItem('CookieClickerLang') !== 'JA') {
            localStorage.setItem('CookieClickerLang', 'JA');
            if (typeof Game.LoadLang === 'function') {
                Game.LoadLang('JA');
            }
        }

        // ==========================================
        // 2. 隠し実績の定義（pool: 'shadow' で隠し実績化）
        // ==========================================
        
        // 隠し実績①：全実績コンプリート
        var achAll = new Game.Achievement(
            '真の完全制覇', 
            '他のすべての実績と隠し実績を完全に制覇した。<q>もう何も残っていない…本当に？</q>', 
            
        );
        achAll.pool = 'shadow'; // 隠し実績（Shadow achievement）に設定

        // 隠し実績②：デバッグ（チート）メニューのボタンを使用
        var achCheat = new Game.Achievement(
            '禁断の果実', 
            'デバッグメニューを開き、禁断の力を実際に行使した。<q>君は嘘をついていたんだね。</q>', 
            
        );
        achCheat.pool = 'shadow'; // 隠し実績（Shadow achievement）に設定

        // ==========================================
        // 3. チートボタンの使用を検知する仕組み
        // ==========================================
        // デバッグメニュー内のボタン（#debug .option）がクリックされた瞬間に実績解除
        document.addEventListener('click', function(e) {
            if (e.target && e.target.closest('#debug')) {
                // デバッグメニュー内の要素（ボタン等）をクリックした時
                if (e.target.classList.contains('option') || e.target.tagName === 'A') {
                    Game.Win('禁断の果実');
                }
            }
        }, true);

        // ==========================================
        // 4. 全実績解除の判定ループ（1秒ごとにチェック）
        // ==========================================
        setInterval(function() {
            // すでに解除済みならチェックしない
            if (Game.HasAchiev('真の完全制覇')) return;

            var allUnlocked = true;
            for (var i in Game.Achievements) {
                var a = Game.Achievements[i];
                // 「真の完全制覇」自身と、ダンジョン用など通常取得不可能な内部実績(pool === 'unused')は除外
                if (a.name !== '真の完全制覇' && a.pool !== 'unused') {
                    if (!a.won) {
                        allUnlocked = false;
                        break;
                    }
                }
            }

            // 他の全実績が解除されていたら解放！
            if (allUnlocked) {
                Game.Win('真の完全制覇');
            }
        }, 1000);
    }
}, 500);
