"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const dir = __dirname;
let passed = 0, failed = 0;
function ok(cond, name) {
  if (cond) { passed++; }
  else { failed++; console.log("FAIL: " + name); }
}
function eq(a, b, name) { ok(a === b, name + " (got " + a + ", want " + b + ")"); }
function near(a, b, tol, name) { ok(Math.abs(a - b) <= tol, name + " (got " + a + ", want ~" + b + ")"); }

/* files */
const files = fs.readdirSync(dir).sort();
eq(files.length, 18, "exactly 18 files");
for (const f of ["index.html","README.md","test.js","LICENSE","PRIVACY.md","CODEOWNERS","CODE_OF_CONDUCT.md","CONTRIBUTING.md","404.html","BRANCH-PROTECTION.md","CHANGELOG.md","icon.webp", ".editorconfig",".gitattributes",".editorconfig",".gitattributes",".gitignore", "SECURITY.md","SUPPORT.md"])
  ok(files.includes(f), "has " + f);

const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
const icon = fs.readFileSync(path.join(dir, "icon.webp"));
ok(icon.length > 3000 && icon.length < 60000, "icon.webp sensible size " + icon.length);
eq(icon.slice(0, 4).toString(), "RIFF", "icon is webp RIFF");
eq(icon.slice(8, 12).toString(), "WEBP", "icon is WEBP");

/* embedded icon byte-for-byte, favicon + apple-touch + watermark */
const uris = html.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g) || [];
eq(uris.length, 16, "embedded webp: icon x3 + 9 symbols + 777 banner + roulette people banner + blackjack people banner + v4 hero");
eq(uris.filter(u => Buffer.from(u.split(",")[1], "base64").equals(icon)).length, 3,
  "icon embedded 3 times byte-for-byte");
ok(html.includes('rel="icon"'), "favicon link");
ok(html.includes('rel="apple-touch-icon"'), "apple-touch-icon link");
ok(html.includes('class="watermark"'), "watermark behind writing");

/* style spec */
for (const s of ["v1000.0","A$20/month","By Joel Garland","15.5px","font-size:15px","11.5px",
  "clamp(250px,68vw,390px)","min(330px,86vw)","prefers-reduced-motion",
  "How it works — picture guide","AI-generated illustration","not a photograph",
  "radial-gradient","perspective(300px)"])
  ok(html.includes(s), "style/content: " + s);
ok(html.length > 40000 && html.length < 760000, "index size sane " + html.length);

/* sections + bottom scroll-wheel icons (no left rail) */
for (const p of ["guide","slots","roulette","blackjack","lobby","odds","responsible","quiz","help"]) {
  ok(html.includes('id="page-' + p + '"'), "page " + p);
  ok(html.includes('data-page="' + p + '"'), "bottom icon button " + p);
}

/* honest play-money limits */
for (const s of ["Play money only","No real gambling","no deposits","no cash-out","no prizes",
  "worth $0","reset free","Simulated lobby","fictional","Real online multiplayer would need a server",
  "1800 858 858","gamblinghelponline.org.au","betstop.gov.au","house edge","Gambler's fallacy",
  "Adults 18+","not a winning system","Preview only"])
  ok(html.includes(s) || readme.includes(s), "honest: " + s);
for (const s of ["Play-Money Demo","simulated multiplayer lobby","1800 858 858","All Rights Reserved","moelzy merges"])
  ok(readme.includes(s), "readme: " + s);

/* no real gambling machinery */
ok(!/<iframe/i.test(html), "no iframe embeds");
ok(!/type="(password|tel)"/i.test(html), "no password/tel inputs");
ok(!/card number|cvv|expiry|bank account number/i.test(
  html.replace(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g,"DATAURI")
      .replace(/Never type passwords, card numbers[^<]*/i,"")
      .replace(/\(password\|card number\|cvv\|one\[- \]time code\|bank account\)/i,"")
), "no card collection fields/labels (safety warnings + icon data excluded)");
ok(!/(deposit now|buy chips|cash out now|withdraw|claim prize|real money casino)/i.test(html), "no deposit/buy/cashout calls to action");
const urls = html.match(/https?:\/\/[^\s"'<]+/g) || [];
const allowed = ["https://www.gamblinghelponline.org.au/", "https://www.betstop.gov.au/"];
const paymentLinkRe = /^https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s"\'<]+$/;
for (const u of urls) ok(allowed.includes(u) || paymentLinkRe.test(u), "external URL allowed (help or Stripe/PayPal subscription only): " + u);
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(urls.length >= 2, "help links present");
const linkTags = html.match(/<link[^>]+>/g) || [];
for (const t of linkTags) ok(t.includes("data:image/webp"), "only data-uri link tags: " + t.slice(0, 60));
ok(!/<script[^>]+src=/i.test(html), "no external scripts");

/* lobby features */
for (const s of ["BOT · simulated","data-emote","leaderboard","chatInput","local only","Simulated tables","Join (simulated)"])
  ok(html.includes(s), "lobby: " + s);

/* load pure logic */
const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);
ok(!!scriptMatch, "inline script found");
const ctx = vm.createContext({ console });
vm.runInContext(scriptMatch[1], ctx);
const C = ctx.XgoCasino;
ok(!!C, "XgoCasino logic exported");

/* slots */
eq(C.SLOT_SYMBOLS.length, 9, "9 slot symbols like screenshot grid");
eq(C.SLOT_SYMBOLS.map(s => s.id).join(","), "cherry,grapes,bell,star,horseshoe,bar,coin,diamond,seven", "symbol set");
eq(C.SLOT_SYMBOLS.reduce((a, s) => a + s.weight, 0), 100, "slot weights total 100");
eq(C.slotPayout(["seven","seven","seven"], 10), 5000, "three sevens pays 500x");
eq(C.slotPayout(["cherry","cherry","cherry"], 10), 100, "three cherries pays 10x");
eq(C.slotPayout(["diamond","diamond","diamond"], 25), 6250, "three diamonds pays 250x");
eq(C.slotPayout(["bar","bar","bar"], 10), 1000, "three BAR pays 100x");
eq(C.slotPayout(["bell","grapes","bell"], 10), 10, "any pair returns bet");
eq(C.slotPayout(["cherry","grapes","bell"], 10), 0, "no match pays 0");
eq(C.slotPayout(["cherry","cherry"], 10), 0, "bad reels pay 0");
eq(C.slotPayout(["seven","seven","seven"], 0), 0, "zero bet pays 0");
const rtp = C.slotRTP();
ok(rtp > 0.94 && rtp < 0.97, "slot RTP ~95.7% got " + rtp);
near(rtp, 0.9572, 0.001, "slot RTP exact-ish");
ok(1 - rtp > 0.04 && 1 - rtp < 0.045, "slot house edge ~4.3%");

/* roulette */
eq(C.RED_NUMBERS.length, 18, "18 red numbers");
eq(C.rouletteColor(0), "green", "0 green");
eq(C.rouletteColor(1), "red", "1 red");
eq(C.rouletteColor(2), "black", "2 black");
eq(C.rouletteColor(36), "red", "36 red");
let reds = 0, blacks = 0, greens = 0;
for (let n = 0; n <= 36; n++) {
  const c = C.rouletteColor(n);
  if (c === "red") reds++; else if (c === "black") blacks++; else greens++;
}
eq(reds, 18, "wheel reds"); eq(blacks, 18, "wheel blacks"); eq(greens, 1, "wheel green");
eq(C.roulettePayout("red", null, 1, 10), 20, "red win pays 2x gross");
eq(C.roulettePayout("red", null, 2, 10), 0, "red loses on black");
eq(C.roulettePayout("red", null, 0, 10), 0, "red loses on zero");
eq(C.roulettePayout("black", null, 0, 10), 0, "black loses on zero");
eq(C.roulettePayout("even", null, 0, 10), 0, "even loses on zero");
eq(C.roulettePayout("even", null, 4, 10), 20, "even win");
eq(C.roulettePayout("odd", null, 7, 10), 20, "odd win");
eq(C.roulettePayout("low", null, 18, 10), 20, "low win");
eq(C.roulettePayout("high", null, 19, 10), 20, "high win");
eq(C.roulettePayout("dozen1", null, 12, 10), 30, "dozen1 pays 3x gross");
eq(C.roulettePayout("dozen2", null, 13, 10), 30, "dozen2 win");
eq(C.roulettePayout("dozen3", null, 36, 10), 30, "dozen3 win");
eq(C.roulettePayout("dozen3", null, 24, 10), 0, "dozen3 lose");
eq(C.roulettePayout("single", 7, 7, 10), 360, "single pays 36x gross");
eq(C.roulettePayout("single", 0, 0, 10), 360, "single zero win");
eq(C.roulettePayout("single", 7, 8, 10), 0, "single lose");
/* roulette EV = -2.70% for every bet type */
for (const [type, sel] of [["red",null],["black",null],["even",null],["odd",null],["low",null],["high",null],["dozen1",null],["dozen2",null],["dozen3",null],["single",7],["single",0]]) {
  let total = 0;
  for (let n = 0; n <= 36; n++) total += C.roulettePayout(type, sel, n, 37);
  eq(total, 36 * 37, "roulette RTP 36/37 for " + type);
}

/* blackjack */
const card = r => ({ rank: r, suit: "♠" });
eq(C.cardValue("A"), 11, "ace 11"); eq(C.cardValue("K"), 10, "king 10"); eq(C.cardValue("7"), 7, "seven 7");
eq(C.handValue([card("A"), card("K")]).total, 21, "AK = 21");
ok(C.handValue([card("A"), card("K")]).blackjack, "AK blackjack");
eq(C.handValue([card("A"), card("6")]).total, 17, "A6 soft 17");
ok(C.handValue([card("A"), card("6")]).soft, "A6 soft");
eq(C.handValue([card("A"), card("6"), card("9")]).total, 16, "A69 = 16 hard");
ok(!C.handValue([card("A"), card("6"), card("9")]).soft, "A69 not soft");
eq(C.handValue([card("A"), card("A")]).total, 12, "AA = 12");
ok(C.handValue([card("10"), card("9"), card("5")]).bust, "24 bust");
eq(C.blackjackOutcome([card("A"),card("K")],[card("10"),card("9")]), "blackjack", "BJ beats 19");
eq(C.blackjackPayout([card("A"),card("K")],[card("10"),card("9")],10), 25, "BJ pays 3:2 (25 gross on 10)");
eq(C.blackjackOutcome([card("10"),card("9")],[card("10"),card("8")]), "win", "19 beats 18");
eq(C.blackjackPayout([card("10"),card("9")],[card("10"),card("8")],10), 20, "win pays 2x gross");
eq(C.blackjackOutcome([card("10"),card("9")],[card("9"),card("10")]), "push", "19 vs 19 push");
eq(C.blackjackPayout([card("10"),card("9")],[card("9"),card("10")],10), 10, "push returns bet");
eq(C.blackjackOutcome([card("10"),card("8")],[card("10"),card("9")]), "lose", "18 loses to 19");
eq(C.blackjackOutcome([card("10"),card("9"),card("5")],[card("10"),card("7")]), "lose", "bust loses");
eq(C.blackjackOutcome([card("10"),card("9")],[card("10"),card("6"),card("9")]), "win", "dealer bust player wins");
eq(C.blackjackOutcome([card("A"),card("Q")],[card("A"),card("K")]), "push", "BJ vs BJ push");
eq(C.blackjackOutcome([card("10"),card("9")],[card("A"),card("K")]), "lose", "dealer BJ wins");

/* odds calculator + leaderboard */
near(C.expectedLoss(10, 2.7, 100), 27, 0.001, "expected loss roulette example");
near(C.expectedLoss(10, 4.3, 100), 43, 0.001, "expected loss slots example");
eq(C.expectedLoss(0, 5, 100), 0, "expected loss zero bet");
eq(C.expectedLoss(-5, 5, 100), 0, "expected loss guards negative");
const sorted = C.sortLeaderboard([{name:"a",chips:5},{name:"b",chips:50},{name:"c",chips:20}]);
eq(sorted.map(r => r.name).join(","), "b,c,a", "leaderboard sorted desc");

/* quiz + responsible content present */
ok((html.match(/why:/g) || []).length >= 8, "8 quiz questions with why");
ok((html.match(/data-safe/g) || []).length >= 2, "safe checklist wiring");
for (const id of ["spinSlots","spinRoulette","bjDeal","bjHit","bjStand","bjDouble","calcBtn","saveLimits","resetChips","chatSend"])
  ok(html.includes('id="' + id + '"'), "control " + id);

/* futuristic engine: canvas 3D-style, particles, neon (visual only) */
for (const s of ['id="fxCanvas"','id="slotGrid"','id="rouletteCanvas"','id="fxToggle"',
  "Futuristic 3D engine","XGO 777 SLOTS","European single zero · 37 pockets",
  "bjtable","deckpile","dealCard","flipCard","holoSweep","bulbChase",
  "requestAnimationFrame","burstElement","particleBurstCount","animateSlots","animateRoulette",
  "visual only","animation is presentation only","Effects can be turned off"])
  ok(html.includes(s), "engine: " + s);
ok(!html.includes('id="wheel"'), "old flat CSS wheel replaced by canvas");
eq(C.ROULETTE_ORDER.length, 37, "roulette order has 37 pockets");
eq(new Set(C.ROULETTE_ORDER).size, 37, "roulette order pockets unique");
eq(C.ROULETTE_ORDER[0], 0, "roulette order starts at zero");
eq(C.ROULETTE_ORDER[1], 32, "European order: 32 after zero");
eq(C.ROULETTE_ORDER[36], 26, "European order ends 26 before zero");
for (let n = 0; n <= 36; n++) ok(C.roulettePocketIndex(n) >= 0, "pocket index for " + n);
near(C.roulettePocketAngle(32), Math.PI * 2 / 37, 1e-9, "pocket angle step");
eq(C.REEL_STRIP.length, 12, "reel strip length");
for (const sym of C.SLOT_SYMBOLS) ok(C.REEL_STRIP.includes(sym.id), "reel strip has " + sym.id);
eq(C.reelSymbolAt(0), "cherry", "reel strip start");
eq(C.reelSymbolAt(12), "cherry", "reel strip wraps");
eq(C.reelSymbolAt(-1), "star", "reel strip negative wraps");
eq(C.easeOutCubic(0), 0, "easeOutCubic start"); eq(C.easeOutCubic(1), 1, "easeOutCubic end");
eq(C.easeOutQuart(0), 0, "easeOutQuart start"); eq(C.easeOutQuart(1), 1, "easeOutQuart end");
eq(C.easeOutBack(0), 0, "easeOutBack start"); near(C.easeOutBack(1), 1, 1e-9, "easeOutBack end");
ok(C.easeOutBack(0.85) > 1, "easeOutBack overshoots for reel settle bounce");
eq(C.clamp01(-2), 0, "clamp01 low"); eq(C.clamp01(2), 1, "clamp01 high");
eq(C.particleBurstCount(0), 28, "particle burst base");
ok(C.particleBurstCount(10000) <= 130, "particle burst capped");
ok(C.ENGINE.canvas3d && C.ENGINE.particles && C.ENGINE.neon && C.ENGINE.visualOnly, "engine flags visual-only");
for (const s of ["Futuristic engine","Canvas 3D-style","particle bursts","visual only","does not change"])
  ok(readme.includes(s), "readme engine: " + s);

/* realistic 3D scenes: blackjack table, roulette people, pokie cabinet */
for (const s of ["bj-scene","bj-dealer-person","bj-seat left","bj-seat right","bj-chip-tray","bj-bet-circle",
  "bjTableStatus","bjChipAmt","simulated seat","Dealer ready","Your turn",
  "roulette-scene","roulette-croupier","roulette-guest left","roulette-guest right","roulette-layout",
  "rouletteTableStatus","Mia · simulated","Carl · simulated","Croupier ready",
  "xgo777","xgo777-grid","xgo777-spin","slotLinesBtn","slotBetUp","slotBetDown","slotCollect",
  "slotCredit","slotGrand","slotWinMeter","coinTray","COINS · DEMO","GRAND · DEMO DISPLAY",
  "Ready to spin","slotAuto","10 SPINS MAX","slotPayBtn","slotStatsBtn","PAYTABLE","STATS",
  "navPlay","navBonus","navMissions","navSymbols","not a prize pool","500× your bet per line",
  "AI-generated illustrations — not photographs","Tap COLLECT"])
  ok(html.includes(s), "3d scene: " + s);
for (const s of ["3D blackjack table","people around the roulette","Xgo 777 flame pokie","bet lines","COLLECT","AUTO"])
  ok(readme.includes(s), "readme 3d scene: " + s);
/* slot bet lines maths: each line same paytable */
eq(C.SLOT_LINE_PATTERNS.length, 5, "5 slot line patterns");
const gridWin = [["cherry","grapes","bell"],["seven","seven","seven"],["star","star","grapes"]];
eq(C.slotLineIds(gridWin,0).join(","), "seven,seven,seven", "centre line ids");
eq(C.slotLinesPayout(gridWin,1,10), 5000, "1 line: centre sevens pay 500x per-line bet");
eq(C.slotLinesPayout(gridWin,3,10), 5010, "3 lines: centre 5000 + bottom pair 10");
const gridDiag = [["diamond","grapes","bell"],["diamond","diamond","grapes"],["bell","cherry","diamond"]];
eq(C.slotLinesPayout(gridDiag,3,10), 10, "3 lines: only centre pair pays");
eq(C.slotLinesPayout(gridDiag,5,10), 2520, "5 lines: diagonal diamonds 2500 + centre pair 10 + diagonal pair 10");
eq(C.slotWinningLines(gridDiag,5,10).length, 3, "winning lines listed");
eq(C.slotLinesPayout(gridWin,2,10), 5000, "invalid line count falls back to 1");
eq(C.slotLinesPayout(null,5,10), 0, "bad grid pays 0");
eq(C.slotLinesPayout(gridWin,5,0), 0, "zero per-line bet pays 0");

/* Xgo 777 layout: generated art for every symbol, auto capped, honest grand */
for (const s of C.SLOT_SYMBOLS) ok(html.includes(s.id + ':"data:image/webp;base64,'), "generated art for " + s.id);
ok(html.includes("slotAutoLeft=10"), "auto capped at 10 spins");
ok(html.includes("stopSlotAuto"), "auto can be stopped");
ok(!html.includes('id="slotCanvas"'), "old canvas reels replaced by 3x3 grid");
ok((html.match(/xgo777-cell/g) || []).length >= 3, "3x3 grid cells styled/rendered");


/* 777-style shells for roulette + blackjack, realistic people banners, stats, auto, sound, bet chip */
for (const s of ["roulette777","bj777","XGO ROULETTE","XGO BLACKJACK","rouletteReady","bjReady",
  "rouletteBetUp","rouletteBetDown","rouletteBetVal","rouletteSpinSub","rouletteAuto","roulettePayBtn","rouletteStatsBtn",
  "rStatSpins","rStatWagered","rStatRtp","rouletteGear","rNavPlay","rNavPayouts",
  "bjBetUp","bjBetDown","bjBetVal","bjDealSub","bjAuto","bjPayBtn","bjStatsBtn","bjStatHands","bjStatWagered","bjStatRtp",
  "bjGear","bjNavPlay","bjNavPayouts","action-deck","action-btn","HOUSE EDGE · EVERY BET","BLACKJACK PAYS",
  "croupier and two players around a futuristic roulette table",
  "dealer and two players at a futuristic blackjack table",
  "AI-generated illustration — not a photograph. People at the table are simulated",
  "rouletteBetChip","rouletteChipAmt","rouletteChipType","betChipSpin","mood-spin .roulette-bet-chip",
  "soundToggle","Sound off","AudioContext","function sfx","xgo-casino-sound","synthesized effects, no audio files",
  "rAutoLeft=10","bjAutoLeft=10","10 HANDS MAX","basic strategy",
  "xgo-casino-roulette-stats","xgo-casino-blackjack-stats","recordGameStats","renderGameStats"])
  ok(html.includes(s), "777 shell roulette/blackjack: " + s);
ok(!html.includes(".mp3") && !html.includes(".wav") && !html.includes("<audio"), "sound is synthesized WebAudio only, no audio files");
for (const s of ["777-style","roulette and blackjack","realistic generated people","bet chip","WebAudio","sound toggle","STATS panels"])
  ok(readme.includes(s), "readme 777 shells: " + s);


/* roulette screenshot layout: angled wooden wheel, blue table grid, menu + total bet, honest demo RNG */
for (const s of ["r-fairplay","FAIR PLAY","ODDS SHOWN","r-tablet","rouletteTablet","r-topbar",
  "You · demo","Total Bet","rouletteTotalBet","rouletteMenuBtn","rouletteMenuPanel","rouletteGridBtn",
  "data-rmenu","r-table","r-wheel-wrap","roulette-layout r-table-grid","rouletteGrid",
  "r-grid-numbers","r-grid-outside","r-sign","Table bets","Min: 🪙 5","Max: 🪙 100",
  "r-badge","DEMO RNG","NOT CERTIFIED","r-palm","selectRouletteBet","landed",
  "angled wooden roulette table","blue betting grid","polished wood grain","diamond deflectors",
  "tap the grid to bet","browser demo RNG — not certified"])
  ok(html.includes(s), "roulette screenshot layout: " + s);
eq((html.match(/data-num="\d+"/g) || []).length, 37, "betting grid has all 37 numbers 0-36");
for (let n = 0; n <= 36; n++)
  ok(html.includes('data-num="' + n + '"'), "grid number cell " + n);
for (const t of ["red","black","even","odd","low","high","dozen1","dozen2","dozen3"])
  ok(html.includes('data-rgrid="' + t + '"'), "grid outside bet " + t);
ok(!/RNG CERTIFIED/i.test(html.replace(/NOT CERTIFIED/g, "")), "no RNG certified claim");
ok(!/FAIR PLAY GUARANTEED/i.test(html), "no fair-play-guaranteed claim");
ok(!html.includes("Monika"), "screenshot player name not copied");
for (const s of ["screenshot-style angled tablet","polished wooden","clickable blue betting grid",
  "Total Bet / MENU","DEMO RNG · NOT CERTIFIED","no certified-RNG"])
  ok(readme.includes(s), "readme roulette layout: " + s);

/* angled tablet composition must fit phone width with honest badge */
for (const s of ["Roulette angled-tablet fit","grid-template-columns:minmax(0,53%) minmax(0,47%)",
  "rotateY(-8deg) rotateX(4deg)","width=\"640\" height=\"540\"","clearRect(0,0,640,540)",
  "cx=320,cy=272,rx=282,ry=218",".r-badge{width:82px;height:82px;bottom:122px}"])
  ok(html.includes(s), "roulette angled tablet fit: " + s);


/* blackjack green table: rules, chips, bankroll/bet/win, decks/surrender/soft17/trainer */
for (const s of ["bjRulesBtn","RULES","BLACKJACK PAYS 3 TO 2","INSURANCE PAYS 2 TO 1","PLACE BET",
  "bjBankroll","bjBetMeter","bjWinMeter","BANKROLL","bjDecks","bjDas","bjSurrenderRule","bjSoft17","bjTrainer",
  "Double After Split:","Surrender:","Soft 17:","Dealer Stands","Dealer Hits","bjSplit","bjSurrender",
  "bjInsuranceTake","bjInsuranceNo","bjTrainerPanel","bjTrainerWarn","Trainer warning",
  "tap it again to play it anyway","bjShoeCount","bjClearBet","Green blackjack table"])
  ok(html.includes(s), "green table blackjack: " + s);
for (const v of [1,5,10,25,100])
  ok(html.includes('data-bj-chip="' + v + '"'), "chip button " + v);
eq(C.BJ_CHIP_VALUES.join(","), "1,5,10,25,100", "chip values");
ok(html.includes('<option value="6" selected>Six</option>'), "six decks default");
ok(!/FairGO|Fair Go Casino|WizardOfOdds|Wizard of Odds/i.test(html), "no FairGo/Wizard branding copied");
ok(!/AU\$1000|Welcome Bonus/i.test(html), "no welcome-bonus casino ad copied");
/* dealer soft-17 rule */
ok(!C.dealerShouldHit([card("A"),card("6")], false), "dealer stands soft 17 (S17)");
ok(C.dealerShouldHit([card("A"),card("6")], true), "dealer hits soft 17 (H17)");
ok(C.dealerShouldHit([card("10"),card("6")], false), "dealer hits hard 16");
ok(!C.dealerShouldHit([card("10"),card("7")], true), "dealer stands hard 17");
ok(!C.dealerShouldHit([card("A"),card("7")], true), "dealer stands soft 18");
eq(C.surrenderPayout(10), 5, "surrender returns half");
eq(C.surrenderPayout(25), 12, "surrender odd bet floors");
eq(C.surrenderPayout(0), 0, "surrender zero bet");
/* trainer basic strategy */
const bs = (ranks, up, opts) => C.basicStrategy(ranks.map(card), up, opts).action;
eq(bs(["A","A"], "10"), "split", "trainer split aces");
eq(bs(["8","8"], "10"), "split", "trainer split 8s not surrender");
eq(bs(["10","K"], "6"), "stand", "trainer never split 10s");
eq(bs(["5","5"], "6"), "double", "trainer pair 5s double as 10");
eq(bs(["9","9"], "7"), "stand", "trainer 9s stand vs 7");
eq(bs(["9","9"], "8"), "split", "trainer 9s split vs 8");
eq(bs(["10","6"], "10"), "surrender", "trainer surrender 16 vs 10");
eq(bs(["10","5"], "10"), "surrender", "trainer surrender 15 vs 10");
eq(bs(["10","6"], "10", {canSurrender:false}), "hit", "trainer 16 vs 10 hits without surrender");
eq(bs(["A","7"], "9"), "hit", "trainer soft 18 hits vs 9");
eq(bs(["A","7"], "2"), "stand", "trainer soft 18 stands vs 2");
eq(bs(["A","6"], "3"), "double", "trainer soft 17 doubles vs 3");
eq(bs(["6","5"], "A"), "hit", "trainer 11 hits vs ace S17");
eq(bs(["6","5"], "A", {hitSoft17:true}), "double", "trainer 11 doubles vs ace H17");
eq(bs(["10","2"], "4"), "stand", "trainer 12 stands vs 4");
eq(bs(["10","6"], "6"), "stand", "trainer 16 stands vs 6");
eq(bs(["4","4"], "5"), "split", "trainer 4s split vs 5 with DAS");
eq(bs(["4","4"], "5", {doubleAfterSplit:false}), "hit", "trainer 4s hit vs 5 without DAS");
ok(C.basicStrategy([card("8"),card("8")], "10").reason.length > 20, "trainer gives a reason");
/* demo win-rate slider: 30-80, demo only, payout adjusted, RTP shown, realistic default */
for (const s of ["bjWinRate","Demo win-rate slider","DEMO ONLY","bjDemoPayout","bjDemoRtp","bjDemoEdge",
  "bjWinRateReset","realistic 43%","does <strong>not</strong> rig the cards","Payout adjusted to hold RTP"])
  ok(html.includes(s), "demo slider: " + s);
ok(html.includes('id="bjWinRate" min="30" max="80" step="1" value="43"'), "slider 30-80 default realistic 43");
near(C.demoWinRateModel(43).payoutMultiplier, 99.5/43, 1e-9, "slider payout at realistic 43");
near(C.demoWinRateModel(80).payoutMultiplier, 1.24375, 1e-9, "slider payout shrinks at 80");
near(C.demoWinRateModel(30).payoutMultiplier, 99.5/30, 1e-9, "slider payout grows at 30");
for (const w of [30,43,50,80]) near(C.demoWinRateModel(w).rtpPct, 99.5, 1e-9, "slider RTP held at " + w);
near(C.demoWinRateModel(80).houseEdgePct, 0.5, 1e-9, "slider edge at 80");
eq(C.demoWinRateModel(5).winPct, 30, "slider clamps low");
eq(C.demoWinRateModel(99).winPct, 80, "slider clamps high");
ok(C.demoWinRateModel(80).payoutMultiplier < C.demoWinRateModel(43).payoutMultiplier, "win more often pays less");
/* roulette bigger 4D-style depth, parallax, zoom */
for (const s of ["rouletteZoomViewport","rouletteZoomStage","rouletteZoomIn","rouletteZoomOut","rouletteZoomReset",
  "rouletteZoomOutVal","4D-style depth","parallax","double-tap","Drag the table to move it","r-depth-shadow",
  "clampRouletteZoom","parallaxOffset","rCinematic","Drag the table to move it","pinch to zoom","75–250%"])
  ok(html.includes(s), "roulette depth/zoom: " + s);
ok((html.match(/data-depth=/g) || []).length >= 8, "parallax depth layers present");
eq(C.clampRouletteZoom(0.5), 0.75, "zoom clamps at 75%");
eq(C.clampRouletteZoom(9), 2.5, "zoom clamps at 250%");
eq(C.clampRouletteZoom(1.8), 1.8, "zoom passes through");
near(C.parallaxOffset(1, -1, 1).x, 15, 1e-9, "parallax x depth");
near(C.parallaxOffset(1, -1, 1).y, -11, 1e-9, "parallax y depth");
eq(C.parallaxOffset(5, 5, 0).x, 0, "parallax zero depth stays put");
for (const s of ["green table","BANKROLL / BET / WIN","demo win-rate slider","4D-style depth","parallax depth layers"])
  ok(readme.includes(s), "readme upgrade: " + s);

for (const g of ["Start","Games","Social","Learn","Safety"]) ok(html.includes('<div class="navGroup" role="presentation">'+g+"</div>") && html.includes('data-category="'+g+'"'), "categorized icon group: "+g);
ok(!html.includes('class="rail"') && !html.includes('.rail{') && !html.includes('railGroup'), "left rail removed");
ok(html.includes('class="bottomNav"') && html.indexOf('class="bottomNav"')>html.indexOf('</main>'), "bottom nav after main");
for (const s of [".bottomNav{position:fixed","bottom:0","overflow-x:auto",'id="navScroll"',"data-navscroll","addEventListener(\"wheel\"","scrollIntoView","150px"]) ok(html.includes(s), "bottom scroll wheel: "+s);
{const scene=html.indexOf('id="rouletteScene"'),ov=html.indexOf('class="xgo777-controls r-action-overlay"'),ball=html.indexOf('id="rouletteBall"');
 ok(scene>-1&&ov>scene&&ov<ball,"roulette controls inside table scene");
 for(const id of ["rouletteBetDown","spinRoulette","rouletteClear","rouletteAuto"]){const at=html.indexOf('id="'+id+'"');ok(at>ov&&at<ball,id+" inside roulette overlay");eq((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+" once");}
 for(const s of [".r-action-overlay{","perspective(900px) rotateX(6deg)","drop-shadow(0 26px","rotateY(-7deg) rotateX(5deg)",'$("#rouletteClear")','value="5"'])ok(html.includes(s),"roulette realistic 3D/clear: "+s);}
/* blackjack action buttons inside the table overlay, visible without scrolling past rules */
{
  const scene=html.indexOf('id="bjScene"'), overlay=html.indexOf('class="bj-action-overlay"'),
    bank=html.indexOf('class="bj-bankbar"');
  ok(scene>-1&&overlay>scene&&overlay<bank,"action overlay inside bj-scene, before bankroll bar");
  for(const id of ["bjHit","bjStand","bjDouble","bjSplit","bjSurrender","bjDeal","bjInsuranceRow"]){
    const at=html.indexOf('id="'+id+'"');
    ok(at>overlay&&at<bank,id+" inside table overlay");
    eq((html.match(new RegExp('id="'+id+'"',"g"))||[]).length,1,id+" appears once");
  }
  ok(html.includes(".bj-action-overlay{position:absolute;left:8px;right:8px;bottom:8px;z-index:20"),"overlay pinned inside table bottom");
  ok(html.includes("Blackjack action buttons inside the table"),"overlay labelled");
}
for(const s of ["Roulette table BIGGER full-width","width:100vw","margin:12px calc(50% - 50vw)"]) ok(html.includes(s),"roulette full-width bigger: "+s);

/* AI dealer / Mia / Carl dialogue engine — reactions only, no rigging */
for (const s of ["AI_PEOPLE","AI_LINES","aiPickLine","aiRemember","aiReact","aiTalkToggle","speechSynthesis",
  "aiRouletteDealer","aiRouletteMia","aiRouletteCarl","aiBjDealer","aiBjMia","aiBjCarl","aiSlotsStrip",
  "cannot rig cards, the wheel or the reels","no chasing","data-ai-person"])
  ok(html.includes(s), "AI table talk: " + s);
ok(Object.keys(C.AI_PEOPLE).join(",") === "dealer,mia,carl", "AI people dealer/mia/carl");
ok(Object.keys(C.AI_LINES).length >= 20, "AI dialogue covers 20+ events");
for (const ev of ["roulette-spin","roulette-win","roulette-zero","blackjack-deal","blackjack-hit","blackjack-double","blackjack-blackjack","slots-bigwin","streak-lose"])
  ok(Array.isArray(C.AI_LINES[ev]) && C.AI_LINES[ev].length >= 3, "AI lines for " + ev);
{const line=C.aiPickLine("roulette-win",{result:7,color:"red",payout:"20"},{turn:0});
 ok(line.text.includes("7") && line.text.includes("red"), "AI roulette line uses result context");
 ok(["dealer","mia","carl"].includes(line.who), "AI line speaker valid");}
{const line=C.aiPickLine("blackjack-deal",{total:16,dealerUp:"10"},{turn:0});
 ok(line.text.includes("16"), "AI blackjack line uses hand total");}
{let m={turn:0,winStreak:0,lossStreak:0};m=C.aiRemember(m,"lose",null);m=C.aiRemember(m,"lose",null);m=C.aiRemember(m,"lose",null);
 eq(m.lossStreak,3,"AI remembers loss streak");eq(m.winStreak,0,"AI loss streak clears wins");
 m=C.aiRemember(m,"win",null);eq(m.winStreak,1,"AI remembers win");eq(m.lossStreak,0,"AI win clears loss streak");}
ok(!JSON.stringify(C.AI_LINES).toLowerCase().includes("chase your losses"), "AI never encourages chasing");
for (const s of ["AI dealer & table talk","No rigging","Mia and Carl"]) ok(readme.includes(s), "readme AI: " + s);
/* Roulette: all buttons inside table, bigger */
{const scene=html.indexOf('id="rouletteScene"'),inside=html.indexOf('class="r-inside-controls"'),ball=html.indexOf('id="rouletteBall"');
 ok(scene>-1&&inside>scene&&inside<ball,"roulette inside-controls deck inside scene before result");
 for(const id of ["rouletteMenuBtn","rouletteGridBtn","rouletteGear","rouletteZoomOut","rouletteZoomIn","rouletteBetDown","rouletteBetUp","spinRoulette","rouletteClear","rouletteAuto","rouletteBets","singleNum","roulettePayBtn","rouletteStatsBtn","rNavPlay","rNavBonus","rNavMissions","rNavPayouts"]){
  const at=html.indexOf('id="'+id+'"');ok(at>scene-2500&&at<ball,id+" inside roulette table area");eq((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+" once");}
 for(const s of [".r-action-overlay>button,.r-action-overlay .xgo777-bet{min-height:92px}",".r-action-overlay #spinRoulette strong{font-size:28px;letter-spacing:.08em}",
  ".r-inside-controls #rouletteBets .btn{min-height:60px",".r-inside-controls .xgo777-pills button{min-height:58px",
  ".r-menu-btn,.r-grid-btn{min-height:52px","All roulette buttons inside the table"])ok(html.includes(s),"roulette bigger buttons: "+s);}
for (const s of ["Roulette buttons inside the table","All roulette controls are inside"]) ok(readme.includes(s), "readme roulette buttons: " + s);
/* Roulette: table moves (drag at any zoom) + ALL bets in deck inside the game, outside the moving stage */
{const view=html.indexOf('id="rouletteZoomViewport"'),deck=html.indexOf('id="rouletteBetDeck"'),ball=html.indexOf('id="rouletteBall"');
 ok(view>-1&&deck>view&&deck<ball,"bet deck inside game after movable table, before result");
 for(const id of ["rouletteBetDown","rouletteBetUp","spinRoulette","rouletteClear","rouletteAuto","rouletteBets","singleNum","roulettePayBtn","rouletteStatsBtn","rNavPlay","rNavPayouts"]){
  const at=html.indexOf('id="'+id+'"');ok(at>deck&&at<ball,id+" in bet deck inside game");}
 for(const s of ["All bets — inside the game","Drag table to move","Movable roulette table",
  ".r-zoom-viewport{height:min(74dvh,760px);min-height:540px;touch-action:none;cursor:grab",
  ".r-bet-deck{position:relative","suppressClickUntil","setPointerCapture",
  "if(dragging){","maxPanUp"])ok(html.includes(s),"movable table/bet deck: "+s);
 ok(!html.includes("dragging&&rZoom>1")&&!html.includes("else if(rZoom>1){dragging=true"),"drag works at any zoom, not only zoomed");}
for(const s of ["Drag the table to move","All bets inside the game","75–250%"])ok(readme.includes(s),"readme movable table: "+s);
/* Roulette real-casino look */
for(const s of ["real-casino look","r-casino-plaque","XGO CASINO · DEMO","r-chip-stack","#5b2c12","rgba(250,204,21,.72)"])
 ok(html.includes(s),"real casino look: "+s);
ok(readme.includes("real-casino look"),"readme real casino look");
/* Roulette bouncing-ball physics: orbit -> drop -> rattle -> settle, visual only */
ok(typeof C.rouletteBallPhysics==="function","rouletteBallPhysics exported");
ok(C.ENGINE.ballPhysics&&C.ENGINE.dealerSpin,"engine flags ball physics + dealer spin");
for(const seed of [0,7,123,996]){
  const start=C.rouletteBallPhysics(0,seed),end=C.rouletteBallPhysics(1,seed);
  eq(start.phase,"orbit","physics starts orbiting seed "+seed);
  near(start.radius,1,0.02,"ball starts on outer track seed "+seed);
  eq(end.phase,"settled","physics settles seed "+seed);
  eq(end.radius,0,"ball ends in pocket seed "+seed);
  eq(end.hop,0,"no hop once settled seed "+seed);
  eq(end.rattle,0,"no rattle once settled seed "+seed);
  let maxHop=0,hops=0,prev=0,falling=false,phases=new Set(),radiusOk=true,hopOk=true;
  for(let i=0;i<=200;i++){
    const ph=C.rouletteBallPhysics(i/200,seed);phases.add(ph.phase);
    if(ph.radius<0||ph.radius>1)radiusOk=false;
    if(ph.hop<0||ph.hop>1)hopOk=false;
    if(ph.hop>maxHop)maxHop=ph.hop;
    if(ph.hop<prev)falling=true;
    if(falling&&ph.hop>prev){hops++;falling=false;}
    prev=ph.hop;
  }
  ok(radiusOk&&hopOk,"physics radius/hop in range seed "+seed);
  ok(maxHop>0.55,"ball visibly bounces high seed "+seed+" maxHop "+maxHop.toFixed(2));
  ok(hops>=4,"multiple visible bounces seed "+seed+" hops "+hops);
  for(const ph of ["orbit","drop","rattle","settle"])ok(phases.has(ph),"physics phase "+ph+" seed "+seed);
  const drop=C.rouletteBallPhysics(0.6,seed),rattle=C.rouletteBallPhysics(0.8,seed);
  ok(drop.radius<0.85&&drop.radius>0.1,"ball dropping inward seed "+seed);
  ok(rattle.radius<0.45,"ball down among pockets while rattling seed "+seed);
}
ok(Math.abs(C.rouletteBallPhysics(0.8,7).rattle)>0.001,"rattle angle offset present mid-rattle");
for(const str of ["rouletteBallPhysics","ballHop","ballTrail","ballTick","Ball dropping — bouncing off the deflectors","Ball rattling over the pockets","dur=3600"])
  ok(html.includes(str),"bouncing ball wiring: "+str);
/* Dealer moving/spinning + 3D AI players */
for(const str of ["dealerSpinBody","dealerLaunchArm","dealerSweepArm","dealerTrackHead","dealerPayBow",
  "aiPlayerSwayL","aiPlayerSwayR","aiPlayerArmL","aiPlayerArmR","aiPlayerCheer3d",
  "Dealer moving + spinning in 3D","3D AI players","preserve-3d","translateZ(30px)"])
  ok(html.includes(str),"3D dealer/AI players: "+str);
ok((html.match(/class="p-arm left"/g)||[]).length>=3,"dealer + Mia + Carl have left arms");
ok((html.match(/class="p-arm right"/g)||[]).length>=3,"dealer + Mia + Carl have right arms");
for(const str of ["Bouncing ball physics","dealer moves and spins in 3D","see the ball bouncing around","visual only and cannot change odds"])
  ok(readme.includes(str),"readme ball/dealer: "+str);
console.log(passed + "/" + (passed + failed) + " tests passed");
if (failed) process.exit(1);

