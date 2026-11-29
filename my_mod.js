var checkGameReady = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready && Game.Objects['Bank'] && Game.crateTooltip) {
        clearInterval(checkGameReady);

        // 夜神総一郎
        var SECRET_PASS = '死神はりんごしか食べない';
        var SAVE_KEY = 'CookieClicker_ForbiddenFruit_v1';

        var isUnlocked = false;
        var isAutoStockOn = false;

        // 1. 実績新世界の神
        var achievName = '新世界の神';
        var achievDesc = 'ＤＥＡＴＨ ＮＯＴＥの禁断の力に触れる。<q>ノートを使った人間が天国や地獄に行けると思うなよ</q>';
        if (!Game.Achievements[achievName]) {
            var a = new Game.Achievement(achievName, achievDesc, new Array(10, 6));
            a.pool = 'shadow';
        }
        Game.Achievements[achievName].ddesc = achievDesc;

        // メロさん
        var origCrateTooltip = Game.crateTooltip;
        Game.crateTooltip = function(me, context) {
            if (me && me.name === achievName) {
                me.ddesc = achievDesc;
            }
            return origCrateTooltip.apply(this, arguments);
        };

        // ジェバンニ
        var isFruitWon = false;
        try {
            if (localStorage.getItem(SAVE_KEY) === '1') {
                isFruitWon = true;
                Game.Achievements[achievName].won = 1;
                Game.recalculateGains = 1;
            }
        } catch (e) {}

        Game.registerHook('reset', function(hard) {
            if (hard) {
                isFruitWon = false;
                try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
            }
        });

        // キラ対策本部
        document.addEventListener('click', function(e) {
            if (!e.isTrusted || !e.target) return;
            if (Game.sesame && e.target.closest('#debug')) {
                if (e.target.classList.contains('option') || e.target.tagName === 'A') {
                    if (!isFruitWon && !Game.HasAchiev(achievName)) {
                        isFruitWon = true;
                        Game.Achievements[achievName].ddesc = achievDesc;
                        Game.Win(achievName);
                        try { localStorage.setItem(SAVE_KEY, '1'); } catch (e) {}
                    }
                }
            }
        });

        // 2. える
        setInterval(function() {
            var bank = Game.Objects['Bank'].minigame;
            if (!bank) return;

            var bankHeader = document.getElementById('bankHeader');
            if (bankHeader && !document.getElementById('autoStockToggleBtn')) {
                var btn = document.createElement('a');
                btn.id = 'autoStockToggleBtn';
                btn.className = 'option smallFramed';
                btn.style.cssText = 'font-weight:bold; cursor:pointer; color:#f66; border-color:#f66; margin-left:8px; vertical-align:middle;';
                btn.innerHTML = '自動売買: OFF';

                btn.onclick = function() {
                    if (!isAutoStockOn && !isUnlocked) {
                        var input = prompt('自動売買システムを起動するにはパスワードを入力してください：');
                        if (input === null) return;
                        if (input !== SECRET_PASS) {
                            alert('パスワードが違います！');
                            return;
                        }
                        isUnlocked = true;
                    }

                    isAutoStockOn = !isAutoStockOn;
                    btn.innerHTML = isAutoStockOn ? '自動売買: ON' : '自動売買: OFF';
                    btn.style.color = isAutoStockOn ? '#6f6' : '#f66';
                    btn.style.borderColor = isAutoStockOn ? '#6f6' : '#f66';
                };

                if (bankHeader.firstElementChild) {
                    bankHeader.firstElementChild.appendChild(btn);
                } else {
                    bankHeader.appendChild(btn);
                }
            }

            if (!isAutoStockOn) return;

            for (var i = 0; i < bank.goodsById.length; i++) {
                var good = bank.goodsById[i];
                var resting = bank.getRestingVal(i);
                var cur = good.val;
                var prev = (good.vals && good.vals.length > 1) ? good.vals.slice(1, 2).shift() : cur;
                var max = bank.getGoodMaxStock(good);

                if (good.stock < max && ((cur <= resting * 0.5 && cur > prev) || cur <= resting * 0.15)) {
                    bank.buyGood(i, 10000);
                } else if (good.stock > 0 && ((cur >= resting * 0.95 && cur < prev) || cur >= resting * 1.2)) {
                    bank.sellGood(i, 10000);
                }
            }
        }, 1000);
    }
}, 500);
