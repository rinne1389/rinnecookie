var checkGameReady = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready) {
        clearInterval(checkGameReady);

        Game.registerMod("customExpansionMod", {
            init: function() {
                // オリジナル実績の登録（すべて隠し実績プール 'shadow' に配置）
                var newAchievs = [
                    { name: '禁断の果実', desc: 'デバッグメニューの禁断の力に触れる。<q>見てはいけないものを見てしまった。</q>', icon: [10, 6] },
                    { name: '優柔不断', desc: '10秒以内に5回以上セーブする。<q>本当に保存されたか不安で仕方ない。</q>', icon: [11, 6] },
                    { name: '破産寸前のミニマリスト', desc: '施設を1つ以上所有した状態で、所持クッキーをほぼ0にする。<q>明日食べるクッキーすら残っていない。</q>', icon: [1, 7] },
                    { name: '天邪鬼', desc: '黄金のクッキーを1枚もクリックせず、5回連続で見逃す。<q>あえて取らない美学。</q>', icon: [23, 6] },
                    { name: '破滅の瞬間', desc: 'コンソールから禁断の呪文（Game.RuinTheFun）を唱える。<q>すべてを手に入れ、すべてを失った。</q>', icon: [10, 6] },
                    { name: '完全制覇', desc: '特殊な隠し実績を除く、すべての通常実績・隠し実績を解除する。<q>クッキーの神に近づいた。</q>', icon: [17, 5] },
                    { name: '真の完全制覇', desc: '「破滅の瞬間」を含む、文字通りすべての実績を解除する。<q>もう何も思い残すことはない。</q>', icon: [18, 5] }
                ];

                                for (var idx = 0; idx < newAchievs.length; idx++) {
                    var item = newAchievs[idx];
                    if (!Game.Achievements[item.name]) {
                        var a = new Game.Achievement(item.name, item.desc, item.icon);
                        a.pool = 'shadow';
                        a.ddesc = item.desc; // ← この1行を追加！（日本語環境でも<q>コメントを強制表示）
                    }
                }

                // 不正解除防止用フラグ（セーブデータ消去・ロード時にも正しく同期）
                var legitRuin = false;
                var legitTrueComp = false;

                // Game.RuinTheFun の実行をフックして「破滅の瞬間」を正規解除する
                var origRuin = Game.RuinTheFun;
                Game.RuinTheFun = function(silent) {
                    legitRuin = true;
                    origRuin.apply(this, arguments);
                    if (typeof safeWin === 'function') {
                        safeWin('破滅の瞬間');
                    } else if (!Game.HasAchiev('破滅の瞬間')) {
                        Game.Win('破滅の瞬間');
                    }
                };
                // セーブデータの切り替え・リセット時にも正しく動く重複防止機能
                var unlockedCache = {};
                function safeWin(name) {
                    if (unlockedCache[name] || Game.HasAchiev(name)) return;
                    unlockedCache[name] = true;
                    Game.Win(name);
                }

                // セーブロードやデータ消去（Wipe save）時にキャッシュと判定変数をリセット
                Game.registerHook('reset', function(hard) {
                    if (hard) {
                        unlockedCache = {};
                        lastG = 0;
                        lastM = 0;
                    }
                });
                Game.registerHook('load', function() {
                    unlockedCache = {};
                    lastG = Game.goldenClicks;
                    lastM = Game.missedGoldenClicks;
                });

                // デバッグメニュー（後から生成される#debugにも対応）の監視
                document.addEventListener('click', function(e) {
                    if (e.isTrusted && Game.sesame && e.target && e.target.closest('#debug')) {
                        if (e.target.classList.contains('option') || e.target.tagName === 'A') {
                            safeWin('禁断の果実');
                        }
                    }
                    // セーブ連打の監視
                    if (e.isTrusted && e.target && e.target.closest('#menu')) {
                        var txt = e.target.textContent || '';
                        var onclickAttr = e.target.getAttribute('onclick') || '';
                        if (onclickAttr.indexOf('WriteSave') !== -1 || txt.trim() === 'Save' || txt.trim() === '保存' || txt.trim() === 'セーブ') {
                            recordSaveAttempt();
                        }
                    }
                });

                var saves = [];
                function recordSaveAttempt() {
                    if (unlockedCache['優柔不断'] || Game.HasAchiev('優柔不断')) return;
                    var now = Date.now();
                    saves.push(now);
                    saves = saves.filter(function(t) { return now - t <= 10000; });
                    if (saves.length >= 5) safeWin('優柔不断');
                }
                document.addEventListener('keydown', function(e) {
                    if (e.isTrusted && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                        recordSaveAttempt();
                    }
                });

                var isAutoStockOn = false;
                function setupBankAutoButton() {
                    var bank = Game.Objects['Bank'] && Game.Objects['Bank'].minigame;
                    if (!bank) return;
                    var bankHeader = document.getElementById('bankHeader');
                    if (bankHeader && !document.getElementById('autoStockToggleBtn')) {
                        var btn = document.createElement('a');
                        btn.id = 'autoStockToggleBtn';
                        btn.className = 'option smallFramed';
                        btn.style.cssText = 'font-weight:bold; cursor:pointer; color:#f66; border-color:#f66; margin-left:8px; vertical-align:middle;';
                        btn.innerHTML = '自動売買: OFF';
                        btn.onclick = function() {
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
                }

                var lastG = Game.goldenClicks, lastM = Game.missedGoldenClicks;
                Game.registerHook('logic', function() {
                    // チートによる不正解除の即座ブロック
                    if (Game.Achievements['破滅の瞬間'] && Game.Achievements['破滅の瞬間'].won && !legitRuin) Game.Achievements['破滅の瞬間'].won = 0;
                    if (Game.Achievements['真の完全制覇'] && Game.Achievements['真の完全制覇'].won && !legitTrueComp) Game.Achievements['真の完全制覇'].won = 0;

                    if (Game.T < 90 || Game.T % 30 !== 0) return;

                    // 株式自動売買（1分前の価格をvals[1]から正しく参照）
                    setupBankAutoButton();
                    if (isAutoStockOn && Game.Objects['Bank'] && Game.Objects['Bank'].minigame) {
                        var bank = Game.Objects['Bank'].minigame;
                        for (var k = 0; k < bank.goodsById.length; k++) {
                            var good = bank.goodsById[k];
                            var resting = bank.getRestingVal(k);
                            var cur = good.val;
                            var prev = (good.vals && good.vals.length > 1) ? good.vals[1] : cur;
                            var max = bank.getGoodMaxStock(good);

                            if (good.stock < max && ((cur <= resting * 0.5 && cur > prev) || cur <= resting * 0.15)) {
                                bank.buyGood(k, 10000);
                            } else if (good.stock > 0 && ((cur >= resting * 0.95 && cur < prev) || cur >= resting * 1.2)) {
                                bank.sellGood(k, 10000);
                            }
                        }
                    }

                    // 転生画面中（Game.OnAscend）の誤爆を防止
                    if (!Game.OnAscend && Game.cookies < 0.001 && Game.BuildingsOwned > 0) {
                        safeWin('破産寸前のミニマリスト');
                    }
                    
                    // 天邪鬼（黄金クッキー5連続見逃し）
                    if (!unlockedCache['天邪鬼'] && !Game.HasAchiev('天邪鬼')) {
                        if (Game.goldenClicks > lastG) {
                            lastG = Game.goldenClicks;
                            lastM = Game.missedGoldenClicks;
                        } else if (Game.missedGoldenClicks - lastM >= 5) {
                            safeWin('天邪鬼');
                        }
                    }

                    // 完全制覇
                    if (!unlockedCache['完全制覇'] && !Game.HasAchiev('完全制覇')) {
                        var ok1 = true;
                        for (var i in Game.Achievements) {
                            var a = Game.Achievements[i];
                            if (a.name !== '完全制覇' && a.name !== '破滅の瞬間' && a.name !== '真の完全制覇' && (a.pool === '' || a.pool === 'shadow') && !a.won) { ok1 = false; break; }
                        }
                        if (ok1) safeWin('完全制覇');
                    }

                    // 真の完全制覇
                    if (!unlockedCache['真の完全制覇'] && !Game.HasAchiev('真の完全制覇') && Game.HasAchiev('破滅の瞬間')) {
                        var ok2 = true;
                        for (var j in Game.Achievements) {
                            var b = Game.Achievements[j];
                            if (b.name !== '真の完全制覇' && (b.pool === '' || b.pool === 'shadow') && !b.won) { ok2 = false; break; }
                        }
                        if (ok2) {
                            legitTrueComp = true;
                            safeWin('真の完全制覇');
                        }
                    }
                });
            }
        });
    }
}, 500);
