var checkGameReady = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready) {
        clearInterval(checkGameReady);

        Game.registerMod("customExpansionMod", {
            init: function() {
                var newAchievs = [
                    { name: '禁断の果実', desc: 'デバッグメニューの禁断の力に触れる。<q>見てはいけないものを見てしまった。</q>', icon: new Array(10, 6) },
                    { name: '優柔不断', desc: '10秒以内に5回以上セーブする。<q>本当に保存されたか不安で仕方ない。</q>', icon: new Array(11, 6) },
                    { name: '破産寸前のミニマリスト', desc: '施設を1つ以上所有した状態で、所持クッキーをほぼ0にする。<q>明日食べるクッキーすら残っていない。</q>', icon: new Array(1, 7) },
                    { name: '天邪鬼', desc: '黄金のクッキーを1枚もクリックせず、5回連続で見逃す。<q>あえて取らない美学。</q>', icon: new Array(23, 6) },
                    { name: '破滅の瞬間', desc: 'コンソールから禁断の呪文（Game.RuinTheFun）を唱える。<q>すべてを手に入れ、すべてを失った。</q>', icon: new Array(10, 6) },
                    { name: '完全制覇', desc: '特殊な隠し実績を除く、すべての通常実績・隠し実績を解除する。<q>クッキーの神に近づいた。</q>', icon: new Array(17, 5) },
                    { name: '真の完全制覇', desc: '「破滅の瞬間」を含む、文字通りすべての実績を解除する。<q>もう何も思い残すことはない。</q>', icon: new Array(18, 5) }
                ];

                var customDescMap = {};
                for (var idx = 0; idx < newAchievs.length; idx++) {
                    var item = newAchievs[idx];
                    customDescMap[item.name] = item.desc;
                    if (!Game.Achievements[item.name]) {
                        var a = new Game.Achievement(item.name, item.desc, item.icon);
                        a.pool = 'shadow';
                    }
                    Game.Achievements[item.name].ddesc = item.desc;
                }

                var origCrateTooltip = Game.crateTooltip;
                Game.crateTooltip = function(me, context) {
                    if (me && me.name && customDescMap[me.name]) {
                        me.ddesc = customDescMap[me.name];
                    }
                    return origCrateTooltip.apply(this, arguments);
                };

                var origWin = Game.Win;
                Game.Win = function(what) {
                    if (typeof what === 'string' && customDescMap[what] && Game.Achievements[what]) {
                        Game.Achievements[what].ddesc = customDescMap[what];
                    }
                    return origWin.apply(this, arguments);
                };
                var legitRuin = false;
                var legitTrueComp = false;
                var unlockedCache = {};

                function safeWin(name) {
                    if (unlockedCache[name] || Game.HasAchiev(name)) return;
                    unlockedCache[name] = true;
                    Game.Win(name);
                    Game.WriteSave();
                }

                var lastG = Game.goldenClicks;
                var lastM = Game.missedGoldenClicks;

                Game.registerHook('reset', function(hard) {
                    if (hard) {
                        unlockedCache = {};
                        legitRuin = false;
                        legitTrueComp = false;
                        lastG = 0;
                        lastM = 0;
                    }
                });

                var origRuin = Game.RuinTheFun;
                Game.RuinTheFun = function(silent) {
                    legitRuin = true;
                    unlockedCache['破滅の瞬間'] = true;
                    origRuin.apply(this, arguments);
                    if (Game.Achievements['破滅の瞬間']) {
                        Game.Achievements['破滅の瞬間'].won = 0;
                        Game.Win('破滅の瞬間');
                        Game.WriteSave();
                    }
                };

                this.getSaveData = function() {
                    var wonList = [];
                    for (var name in customDescMap) {
                        if (unlockedCache[name] || (Game.Achievements[name] && Game.Achievements[name].won)) {
                            wonList.push(name);
                        }
                    }
                    return JSON.stringify({
                        won: wonList,
                        ruin: legitRuin || !!unlockedCache['破滅の瞬間'],
                        trueComp: legitTrueComp || !!unlockedCache['真の完全制覇']
                    });
                };

                this.loadSaveData = function(str) {
                    unlockedCache = {};
                    legitRuin = false;
                    legitTrueComp = false;
                    lastG = Game.goldenClicks;
                    lastM = Game.missedGoldenClicks;

                    if (str) {
                        try {
                            var data = JSON.parse(str);
                            legitRuin = !!data.ruin;
                            legitTrueComp = !!data.trueComp;
                            if (Array.isArray(data.won)) {
                                for (var i = 0; i < data.won.length; i++) {
                                    var aName = data.won[i];
                                    unlockedCache[aName] = true;
                                    if (aName === '破滅の瞬間') legitRuin = true;
                                    if (aName === '真の完全制覇') legitTrueComp = true;
                                    if (Game.Achievements[aName]) {
                                        Game.Achievements[aName].won = 1;
                                        Game.Achievements[aName].ddesc = customDescMap[aName] || Game.Achievements[aName].ddesc;
                                    }
                                }
                            }
                        } catch (e) {}
                    }
                    Game.recalculateGains = 1;
                    if (Game.onMenu === 'stats') Game.UpdateMenu();
                };
                var saves = [];
                function recordSaveAttempt() {
                    if (unlockedCache['優柔不断'] || Game.HasAchiev('優柔不断')) return;
                    var now = Date.now();
                    saves.push(now);
                    saves = saves.filter(function(t) { return now - t <= 10000; });
                    if (saves.length >= 5) safeWin('優柔不断');
                }

                document.addEventListener('click', function(e) {
                    if (!e.isTrusted || !e.target) return;

                    if (Game.sesame && e.target.closest('#debug')) {
                        if (e.target.classList.contains('option') || e.target.tagName === 'A') {
                            safeWin('禁断の果実');
                            if ((e.target.textContent || '').indexOf('Ruin the fun') !== -1) {
                                legitRuin = true;
                                unlockedCache['破滅の瞬間'] = true;
                                if (Game.Achievements['破滅の瞬間']) Game.Achievements['破滅の瞬間'].won = 0;
                                Game.Win('破滅の瞬間');
                                Game.WriteSave();
                            }
                        }
                    }

                    if (e.target.closest('#menu')) {
                        var txt = (e.target.textContent || '').trim();
                        var onclickAttr = e.target.getAttribute('onclick') || '';
                        if (onclickAttr.indexOf('WriteSave') !== -1 || txt === 'Save' || txt === '保存' || txt === 'セーブ') {
                            recordSaveAttempt();
                        }
                    }
                });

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

                Game.registerHook('logic', function() {
                    if (Game.Achievements['破滅の瞬間'] && Game.Achievements['破滅の瞬間'].won && !legitRuin && !unlockedCache['破滅の瞬間']) {
                        Game.Achievements['破滅の瞬間'].won = 0;
                    }
                    if (Game.Achievements['真の完全制覇'] && Game.Achievements['真の完全制覇'].won && !legitTrueComp && !unlockedCache['真の完全制覇']) {
                        Game.Achievements['真の完全制覇'].won = 0;
                    }

                    if (Game.T < 90 || Game.T % 30 !== 0) return;

                    setupBankAutoButton();
                    if (isAutoStockOn && Game.Objects['Bank'] && Game.Objects['Bank'].minigame) {
                        var bank = Game.Objects['Bank'].minigame;
                        for (var k = 0; k < bank.goodsById.length; k++) {
                            var good = bank.goodsById[k];
                            var resting = bank.getRestingVal(k);
                            var cur = good.val;
                            var prev = (good.vals && good.vals.length > 1) ? good.vals : cur;
                            var max = bank.getGoodMaxStock(good);

                            if (good.stock < max && ((cur <= resting * 0.5 && cur > prev) || cur <= resting * 0.15)) {
                                bank.buyGood(k, 10000);
                            } else if (good.stock > 0 && ((cur >= resting * 0.95 && cur < prev) || cur >= resting * 1.2)) {
                                bank.sellGood(k, 10000);
                            }
                        }
                    }

                    if (!Game.OnAscend && Game.cookies < 0.001 && Game.BuildingsOwned > 0) {
                        safeWin('破産寸前のミニマリスト');
                    }

                    if (!unlockedCache['天邪鬼'] && !Game.HasAchiev('天邪鬼')) {
                        if (Game.goldenClicks > lastG) {
                            lastG = Game.goldenClicks;
                            lastM = Game.missedGoldenClicks;
                        } else if (Game.missedGoldenClicks - lastM >= 5) {
                            safeWin('天邪鬼');
                        }
                    }

                    if (!unlockedCache['完全制覇'] && !Game.HasAchiev('完全制覇')) {
                        var ok1 = true;
                        for (var i in Game.Achievements) {
                            var a = Game.Achievements[i];
                            if (a.name !== '完全制覇' && a.name !== '破滅の瞬間' && a.name !== '真の完全制覇' && (a.pool === '' || a.pool === 'shadow') && !a.won) {
                                ok1 = false;
                                break;
                            }
                        }
                        if (ok1) safeWin('完全制覇');
                    }

                    if (!unlockedCache['真の完全制覇'] && !Game.HasAchiev('真の完全制覇') && Game.HasAchiev('破滅の瞬間')) {
                        var ok2 = true;
                        for (var j in Game.Achievements) {
                            var b = Game.Achievements[j];
                            if (b.name !== '真の完全制覇' && (b.pool === '' || b.pool === 'shadow') && !b.won) {
                                ok2 = false;
                                break;
                            }
                        }
                        if (ok2) {
                            legitTrueComp = true;
                            safeWin('真の完全制覇');
                        }
                    }
                });
            },
            save: function() {
                return this.getSaveData ? this.getSaveData() : '';
            },
            load: function(str) {
                if (this.loadSaveData) this.loadSaveData(str);
            }
        });
    }
}, 500);
