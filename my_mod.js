var startMyCustomMod = setInterval(function() {
    if (typeof Game !== 'undefined' && Game.ready) {
        clearInterval(startMyCustomMod);

        Game.registerMod("myShadowAchievements", {
            init: function() {
                if (localStorage.getItem('CookieClickerLang') !== 'JA') {
                    localStorage.setItem('CookieClickerLang', 'JA');
                    if (typeof Game.LoadLang === 'function') Game.LoadLang('JA');
                }

                function addAch(name, desc, quote, x, y) {
                    var full = desc + '<div class="line"></div><i style="color:#ccc;">「' + quote + '」</i>';
                    var a = new Game.Achievement(name, full, new Array(x, y));
                    a.pool = 'shadow';
                    a.ddesc = full;
                    return a;
                }

                addAch('完全制覇', '他のすべての実績と隠し実績を完全に制覇した。', 'もう何も残っていない…本当に？データでも消してみる？', 10, 0);
                addAch('破滅の瞬間', '「完全制覇」を達成した状態で、セーブデータを全消去して終わりを見届けた。', 'すべてを無に帰すことこそが、最後の偉業だった。', 15, 5);
                addAch('真の完全制覇', '「破滅の瞬間」を刻んだ世界で、再び全実績を制覇した。', '一度すべてを失い、再び頂点に立った真の支配者。', 10, 6);
                addAch('禁断の果実', 'デバッグメニューを開き、チートの力を実際に行使した。', '毒リンゴを食べたようなものさ', 23, 2);
                addAch('天邪鬼', '出現したゴールデンクッキーを1度もクリックせず5回連続で見逃した。', '光るものすべてが金とは限らないし、拾う義理もない。', 10, 14);
                addAch('優柔不断', '10秒以内に5回以上セーブを実行した。', '本当に保存されたか、あと3回くらい確認しておこう。', 1, 7);
                addAch('破産寸前のミニマリスト', '施設を所持した状態で、手持ちのクッキーをちょうど0枚にした。', '全財産を使い切るこの爽快感！気持ちいいぜ！！！', 0, 0);

                var legitRuin = false;
                var legitTrueComp = false;

                function playRuinScene(done) {
                    var st = document.createElement('style');
                    st.innerHTML = '@keyframes rShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-14px,8px) rotate(-1deg)}40%{transform:translate(14px,-8px) rotate(1deg)}60%{transform:translate(-10px,-10px)}80%{transform:translate(10px,10px)}} .r-shake{animation:rShake 0.35s infinite}';
                    document.head.appendChild(st);
                    document.body.classList.add('r-shake');

                    var ov = document.createElement('div');
                    ov.style.cssText = 'position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0);transition:background 2s ease-in;';
                    ov.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"><g stroke="#fff" stroke-width="0.6" fill="none"><polyline points="50,50 35,30 15,20 0,5"/><polyline points="50,50 68,28 85,15 100,0"/><polyline points="50,50 30,68 12,85 0,100"/><polyline points="50,50 72,70 88,88 100,100"/><polyline points="50,50 48,15 52,0"/><polyline points="50,50 51,85 48,100"/><polygon points="35,30 68,28 72,70 30,68" stroke-width="0.3"/></g></svg>';
                    document.body.appendChild(ov);
                    if (typeof PlaySound === 'function') PlaySound('snd/thunder.mp3');

                    setTimeout(function() { ov.style.background = '#fff'; }, 200);
                    setTimeout(function() {
                        document.body.classList.remove('r-shake');
                        ov.innerHTML = '<div style="text-align:center;font-family:Kavoon,serif;color:#222;padding:20px;"><div style="font-size:13px;letter-spacing:3px;color:#888;margin-bottom:10px;">SHADOW ACHIEVEMENT UNLOCKED</div><div style="background:#111;color:#fff;border:3px solid #d4af37;border-radius:8px;padding:24px;box-shadow:0 15px 35px rgba(0,0,0,0.3);margin-bottom:28px;"><div style="width:48px;height:48px;margin:0 auto 10px;background:url(img/icons.png) -720px -240px;"></div><div style="font-size:24px;font-weight:bold;color:#ffd700;margin-bottom:8px;">破滅の瞬間</div><div style="font-size:13px;color:#eee;margin-bottom:10px;">「完全制覇」を達成した状態で、セーブデータを全消去して終わりを見届けた。</div><div style="border-top:1px solid #444;padding-top:10px;font-size:12px;font-style:italic;color:#bbb;">「すべてを無に帰すことこそが、最後の偉業だった。」</div></div><button id="ruinGoBtn" style="background:#222;color:#fff;border:none;padding:12px 40px;font-size:18px;font-weight:bold;border-radius:4px;cursor:pointer;">はじめから</button></div>';
                        document.getElementById('ruinGoBtn').onclick = function() {
                            ov.remove();
                            done();
                        };
                    }, 2400);
                }

                if (localStorage.getItem('CC_RuinMomentTicket') === 'true') {
                    localStorage.removeItem('CC_RuinMomentTicket');
                    legitRuin = true;
                    setTimeout(function() {
                        Game.Win('破滅の瞬間');
                        Game.WriteSave();
                    }, 500);
                }

                Game.registerHook('load', function() {
                    if (Game.HasAchiev('破滅の瞬間')) legitRuin = true;
                    if (Game.HasAchiev('真の完全制覇')) legitTrueComp = true;
                });

                var origReset = Game.HardReset;
                Game.HardReset = function(bypass) {
                    if (Game.HasAchiev('完全制覇') && bypass === 2) {
                        localStorage.setItem('CC_RuinMomentTicket', 'true');
                        if (typeof Game.ClosePrompt === 'function') Game.ClosePrompt();
                        playRuinScene(function() {
                            origReset.call(Game, 2);
                            localStorage.removeItem(Game.SaveTo);
                            location.reload();
                        });
                        return;
                    }
                    origReset.apply(this, arguments);
                };
                var dbg = document.getElementById('debug');
                if (dbg) dbg.addEventListener('click', function(e) {
                    if (e.isTrusted && Game.sesame && e.target && (e.target.classList.contains('option') || e.target.tagName === 'A')) {
                        Game.Win('禁断の果実');
                    }
                });

                var saves = new Array();
                function recordSaveAttempt() {
                    var now = Date.now();
                    saves.push(now);
                    saves = saves.filter(function(t) { return now - t <= 10000; });
                    if (saves.length >= 5) Game.Win('優柔不断');
}
                document.addEventListener('click', function(e) {
                    if (e.isTrusted && e.target && e.target.closest('#menu')) {
                        var txt = e.target.textContent || '';
                        var onclickAttr = e.target.getAttribute('onclick') || '';
                        if (onclickAttr.indexOf('WriteSave') !== -1 || txt.trim() === 'Save' || txt.trim() === '保存' || txt.trim() === 'セーブ') {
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

                var lastG = Game.goldenClicks, lastM = Game.missedGoldenClicks;
                Game.registerHook('logic', function() {
                    if (Game.Achievements['破滅の瞬間'].won && !legitRuin) Game.Achievements['破滅の瞬間'].won = 0;
                    if (Game.Achievements['真の完全制覇'].won && !legitTrueComp) Game.Achievements['真の完全制覇'].won = 0;

                    if (Game.T < 90 || Game.T % 30 !== 0) return;

                    setupBankAutoButton();
                    if (isAutoStockOn && Game.Objects['Bank'] && Game.Objects['Bank'].minigame) {
                        var bank = Game.Objects['Bank'].minigame;
                        for (var k = 0; k < bank.goodsById.length; k++) {
                            var good = bank.goodsById[k];
                            var resting = bank.getRestingVal(k);
                            var cur = good.val;
                            var prev = (good.vals && good.vals.length > 1) ? good.vals.at(1) : cur;
                            var max = bank.getGoodMaxStock(good);

                            // 買い条件：基準値の50%以下で上昇に転じた時、または基準値の15%以下
                            if (good.stock < max && ((cur <= resting * 0.5 && cur > prev) || cur <= resting * 0.15)) {
                                bank.buyGood(k, 10000);
                            } 
                            // 売り条件：基準値の95%以上で下落に転じた時、または基準値の1.2倍以上
                            else if (good.stock > 0 && ((cur >= resting * 0.95 && cur < prev) || cur >= resting * 1.2)) {
                                bank.sellGood(k, 10000);
                            }
                        }
                    }


                    if (!Game.HasAchiev('破産寸前のミニマリスト') && Game.cookies < 0.001 && Game.BuildingsOwned > 0) Game.Win('破産寸前のミニマリスト');
                    if (!Game.HasAchiev('天邪鬼')) {
                        if (Game.goldenClicks > lastG) { lastG = Game.goldenClicks; lastM = Game.missedGoldenClicks; }
                        else if (Game.missedGoldenClicks - lastM >= 5) Game.Win('天邪鬼');
                    }

                    if (!Game.HasAchiev('完全制覇')) {
                        var ok1 = true;
                        for (var i in Game.Achievements) {
                            var a = Game.Achievements[i];
                            if (a.name !== '完全制覇' && a.name !== '破滅の瞬間' && a.name !== '真の完全制覇' && (a.pool === '' || a.pool === 'shadow') && !a.won) { ok1 = false; break; }
                        }
                        if (ok1) Game.Win('完全制覇');
                    }

                    if (!Game.HasAchiev('真の完全制覇') && Game.HasAchiev('破滅の瞬間')) {
                        var ok2 = true;
                        for (var j in Game.Achievements) {
                            var b = Game.Achievements[j];
                            if (b.name !== '真の完全制覇' && (b.pool === '' || b.pool === 'shadow') && !b.won) { ok2 = false; break; }
                        }
                        if (ok2) {
                            legitTrueComp = true;
                            Game.Win('真の完全制覇');
                        }
                    }
                });
            }
        });
    }
}, 500);
