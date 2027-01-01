// regression: xgo meta description snippet standard (1 Jan 2027)
{const _mdFs=require('fs');for(const _f of _mdFs.readdirSync(__dirname).filter(f=>f.endsWith('.html'))){const _h=_mdFs.readFileSync(__dirname+'/'+_f,'utf8');const _m=_h.match(/<meta name="description" content="([^"]*)"/);if(_m&&(_m[1].length<50||_m[1].length>160))throw new Error(_f+' meta description is '+_m[1].length+' characters: search engines truncate the snippet around 160 or ignore an over-long description and invent their own, so keep the controlled honest summary between 50 and 160 characters (full detail belongs on the page)');}}
// regression: xgo 404 favicon standard (1 Jan 2027)
{const _nfFs=require('fs');const _nfP=__dirname+'/404.html';if(_nfFs.existsSync(_nfP)){const _nfH=_nfFs.readFileSync(_nfP,'utf8');const _nfM=_nfH.match(/<link[^>]*rel="icon"[^>]*href="([^"]+)"/);if(!_nfM)throw new Error('404.html must link a favicon so a mistyped deep link still shows the Xgo mark, not the browser blank icon');if(!_nfM[1].startsWith('data:')&&!_nfFs.existsSync(__dirname+'/'+_nfM[1].split('?')[0]))throw new Error('404.html favicon '+_nfM[1]+' must be a file this package actually ships');if(_nfH.includes('icon.svg')&&!_nfFs.existsSync(__dirname+'/icon.svg'))throw new Error('404.html must not reference icon.svg, which this package does not ship');}}
// regression: xgo copyright year rollover standard (1 Jan 2027)
{const _cyFs=require('fs');for(const _f of _cyFs.readdirSync(__dirname)){if(_f==='CHANGELOG.md'||_f==='test.js'||_f==='tests.js')continue;if(!/\.(html|md|txt|js)$/.test(_f)&&_f!=='LICENSE')continue;const _t=_cyFs.readFileSync(__dirname+'/'+_f,'utf8');if(/© 2026(?!–2027)/.test(_t)||/Copyright \(c\) 2026(?!–2027)/.test(_t))throw new Error(_f+' copyright notice must read © 2026–2027 (first published 2026, still updated 2027), not a bare © 2026');}}
// regression: xgo 404 deep-path root standard (1 Jan 2027)
{const _nfFs=require('fs');const _nf=_nfFs.readFileSync(__dirname+'/404.html','utf8');const _man=JSON.parse(_nfFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));if(!_nf.includes('xgo 404 deep-path root standard')||!_nf.includes(JSON.stringify(_man.name))||!_nf.includes('fetch(root+"manifest.webmanifest"')||!_nf.includes('register(root+"sw.js"'))throw new Error('404.html must find its real package root from a deep mistyped URL (manifest-name probe) so the home link and offline shell do not 404 again');}
// regression: xgo apple-touch-icon PNG standard (1 Jan 2027)
{const _atFs=require('fs');for(const _f of _atFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html'&&f!=='preview.html')){const _h=_atFs.readFileSync(__dirname+'/'+_f,'utf8');const _m=_h.match(/<link[^>]*rel="apple-touch-icon"[^>]*>/);if(_m){if(!/href="[^"]+\.png"/.test(_m[0]))throw new Error(_f+' apple-touch-icon must be a PNG file: iOS ignores WebP/SVG touch icons and falls back to a page screenshot');const _href=(_m[0].match(/href="([^"]+)"/)||[])[1];if(_href&&!_atFs.existsSync(__dirname+'/'+_href.split('#')[0].split('?')[0]))throw new Error(_f+' apple-touch-icon PNG missing on disk: '+_href);}}}
// regression: xgo sw cache-write lifetime standard (1 Jan 2027)
{const _cwFs=require('fs');const _cwSw=_cwFs.readFileSync(__dirname+'/sw.js','utf8');if(_cwSw.indexOf('c.put("./index.html"')>=0||_cwSw.indexOf('caches.match(')>=0||_cwSw.split('c.put(req, copy)').length!==3||_cwSw.indexOf('c.match(req, { ignoreSearch: true })')<0||_cwSw.split('event.waitUntil(response.then(() => write).catch(() => {}));').length!==3||_cwSw.split('event.respondWith(response);').length!==3)throw new Error('xgo sw cache-write lifetime standard: sw.js must cache each navigation under its own URL (a 404/companion page must never overwrite the cached home page), fall back offline to that page then ./index.html from its own cache, and tie both cache writes to the fetch event with waitUntil so the browser cannot kill the worker before the upgraded copy is stored');}
// regression: xgo icon precache standard (1 Jan 2027)
{const _ipFs=require('fs');const _ipSw=_ipFs.readFileSync(__dirname+'/sw.js','utf8');const _ipShell=(_ipSw.match(/const SHELL = \[([^\]]*)\]/)||[])[1]||'';if(/icon-[^"']*\.png/.test(_ipShell))throw new Error('sw.js SHELL must not precache install-only icon PNGs (icon-192/512/maskable): the browser fetches them for install, precaching wastes phone data on first visit');const _ipM=JSON.parse(_ipFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));const _ipSrcs=(_ipM.icons||[]).map(i=>i.src);for(const _s of ['icon-192.png','icon-512.png','icon-maskable-512.png'])if(!_ipSrcs.includes(_s))throw new Error('manifest.webmanifest must still list '+_s+' as an install icon');}
// regression: xgo maskable icon completion standard (1 Jan 2027)
{const _mcFs=require('fs');const _mc=JSON.parse(_mcFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));const _mcSw=_mcFs.readFileSync(__dirname+'/sw.js','utf8');for(const [_mcSrc,_mcPurpose] of [['icon-512.png','any'],['icon-maskable-512.png','maskable']]){const _mcE=(_mc.icons||[]).find(i=>i.src===_mcSrc);if(!_mcE||_mcE.sizes!=='512x512'||_mcE.type!=='image/png'||!String(_mcE.purpose||'').split(/\s+/).includes(_mcPurpose))throw new Error('manifest.webmanifest must declare '+_mcSrc+' as a 512x512 '+_mcPurpose+' PNG install icon so Android install dialogs and adaptive-icon masks show the logo uncropped');const _mcB=_mcFs.readFileSync(__dirname+'/'+_mcSrc);if(_mcB.length<33||_mcB.toString('ascii',1,4)!=='PNG'||_mcB.readUInt32BE(16)!==512||_mcB.readUInt32BE(20)!==512)throw new Error(_mcSrc+' must be a real 512x512 PNG (IHDR)');}}
// regression: xgo content security policy standard (1 Jan 2027)
{const _cspFs=require('fs');for(const _f of ['404.html','index.html']){const _h=_cspFs.readFileSync(__dirname+'/'+_f,'utf8');if(_h.indexOf('xgo content security policy standard')<0||_h.indexOf('http-equiv="Content-Security-Policy"')<0||_h.indexOf("object-src 'none'")<0||_h.indexOf("form-action 'self'")<0||_h.indexOf("base-uri 'self'")<0||_h.indexOf('unsafe-eval')>=0)throw new Error(_f+' must keep the content security policy standard so only its own files load and typed details cannot be posted elsewhere');}}
// regression: xgo deep-link page standard (1 Jan 2027)
{const _dlFs=require('fs');const _dl=_dlFs.readFileSync(__dirname+'/index.html','utf8');if(_dl.indexOf('xgo deep-link page standard')<0||_dl.indexOf('hashchange')<0||_dl.indexOf('location.hash')<0)throw new Error('index.html must keep the deep-link page router so manifest shortcuts and shared #page- links open the named page, not the default page');const _dlM=JSON.parse(_dlFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));for(const _s of (_dlM.shortcuts||[])){const _f=(_s.url||'').split('#')[1];if(_f&&_dl.indexOf('id="'+_f+'"')<0)throw new Error('manifest shortcut must point at a real page id: '+_s.url);}}
// regression: xgo install presentation standard (1 Jan 2027)
{const _ipFs=require('fs');const _ip=JSON.parse(_ipFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));if(JSON.stringify(_ip.display_override)!==JSON.stringify(['standalone','minimal-ui'])||!_ip.launch_handler||_ip.launch_handler.client_mode!=='focus-existing'||_ip.prefer_related_applications!==false||(_ip.screenshots!==undefined&&(!Array.isArray(_ip.screenshots)||!_ip.screenshots.length||!_ip.screenshots.every(s=>s.src&&s.sizes&&s.type&&s.label&&(s.form_factor==='wide'||s.form_factor==='narrow')&&_ipFs.existsSync(__dirname+'/'+s.src)))))throw new Error('manifest.webmanifest must keep the install presentation standard: display fallback, single-window launch, no related-app detour, and any declared install screenshot real and labelled');}
// regression: xgo manifest shortcuts standard (1 Jan 2027)
{const _msFs=require('fs');const _ms=JSON.parse(_msFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));if(!Array.isArray(_ms.shortcuts)||_ms.shortcuts.length<2||_ms.shortcuts.length>4||!_ms.shortcuts.every(s=>s.name&&s.url&&s.url.indexOf('#')>0&&Array.isArray(s.icons)&&s.icons.length&&_msFs.existsSync(__dirname+'/'+s.icons[0].src)))throw new Error('manifest.webmanifest must keep 2-4 real section shortcuts with existing icons so long-pressing the installed app icon jumps to a named section');}
// regression: xgo app identity standard (1 Jan 2027)
{const _aiFs=require('fs');const _aiH=_aiFs.readFileSync(__dirname+'/index.html','utf8');if(_aiH.indexOf('property="og:site_name" content="Xgo Australia"')<0||_aiH.indexOf('name="application-name" content="')<0)throw new Error('index.html must keep og:site_name Xgo Australia and application-name so shares and installs name this app properly');const _aiM=JSON.parse(_aiFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));if(_aiM.lang!=='en-AU'||_aiM.dir!=='ltr')throw new Error('manifest.webmanifest must keep lang en-AU and dir ltr');}
// regression: xgo install icons standard (1 Jan 2027)
{const _iiFs=require('fs');const _ii=JSON.parse(_iiFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));const _png=(_ii.icons||[]).filter(i=>i.type==='image/png');for(const _s of ['192x192']){const _e=_png.find(i=>i.sizes===_s);if(!_e||!_iiFs.existsSync(__dirname+'/'+_e.src))throw new Error('manifest.webmanifest must keep a real '+_s+' PNG install icon file');}}
// regression: xgo manifest categories standard (1 Jan 2027)
{const _mcFs=require('fs');const _mc=JSON.parse(_mcFs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));const _valid=['books','business','education','entertainment','finance','fitness','food','games','government','health','kids','lifestyle','magazines','medical','music','navigation','news','personalization','photo','politics','productivity','security','shopping','social','sports','travel','utilities','weather'];if(!Array.isArray(_mc.categories)||!_mc.categories.length||!_mc.categories.every(c=>_valid.includes(c)))throw new Error('manifest.webmanifest must keep valid W3C categories so install dialogs group this app with its kind');}
// regression: xgo enter-key hint completion standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8').replace(/<script[\s\S]*?<\/script>/gi,'');for(const _m of _h.matchAll(/<input\b[^>]*>/gi)){const _t=_m[0];const _ty=(/\btype=["']?([\w-]+)/i.exec(_t)||[])[1];const _type=(_ty||'text').toLowerCase();if(['text','search','email','tel','url','password','number'].indexOf(_type)>=0&&_t.indexOf('enterkeyhint=')<0)throw new Error(_f+' text/number fields must keep enterkeyhint Next/Done/Send cues for phone keyboards');}}}
// regression: xgo labelled role standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;{const _h=['index.html'].map(_f=>_fs.readFileSync(_read(_f),'utf8')).join('');if(_h.indexOf('role="group" aria-label=')<0)throw new Error('labelled elements must keep role=group so screen readers announce their names');if(_h.indexOf('role="img" aria-label=')<0)throw new Error('labelled elements must keep role=img so screen readers announce their names');}}
// regression: xgo field focus standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo field focus standard')<0||_h.indexOf('label:has(+input:focus)')<0||_h.indexOf('label:focus-within')<0)throw new Error(_f+' must keep the field focus rule so the question being answered stays highlighted on the phone');}}
// regression: xgo reduced transparency standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo reduced transparency standard')<0||_h.indexOf('prefers-reduced-transparency:reduce')<0||_h.indexOf('backdrop-filter:none!important')<0)throw new Error(_f+' must keep the reduced transparency rule so frosted blur switches off when the buyer turns on Reduce Transparency');}}
// regression: xgo typography marker standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo typography marker standard')<0||_h.indexOf('font-kerning:normal')<0||_h.indexOf('text-rendering:optimizeLegibility')<0||_h.indexOf('::marker')<0)throw new Error(_f+' must keep the typography marker rule so text stays kerned, smoothed and list markers keep the catalogue accent');}}
// regression: xgo native field button standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo native field button standard')<0||_h.indexOf('::-webkit-search-cancel-button')<0||_h.indexOf('::-webkit-inner-spin-button')<0||_h.indexOf('::-webkit-calendar-picker-indicator')<0)throw new Error(_f+' must keep the native field button rule so search clear, number step and date picker buttons stay clear tap targets');}}
// regression: xgo autofill field standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo autofill field standard')<0||_h.indexOf(':where(input:-webkit-autofill')<0||_h.indexOf(':where(input:autofill')<0||_h.indexOf('-webkit-text-fill-color:currentColor')<0)throw new Error(_f+' must keep the autofill field rule so browser-filled fields stay readable in the dark theme');}}
// regression: xgo code tab-size standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo code tab-size standard')<0||_h.indexOf(':where(pre,code,textarea){-moz-tab-size:2;')<0||_h.indexOf('tab-size:2}')<0)throw new Error(_f+' must keep the code tab-size rule so indented code and notes stay readable on a phone instead of scrolling sideways');}}
// regression: xgo picture drag standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo picture drag standard')<0||_h.indexOf(':where(img){-webkit-user-drag:none;')<0||_h.indexOf('-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}')<0)throw new Error(_f+' must keep the picture drag rule so long presses and drags on pictures do not pop the phone callout or start a ghost image');}}
// regression: xgo readable text standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo readable text standard')<0||_h.indexOf(':where(small){font-size:max(.85em,12px)}')<0||_h.indexOf(':where(select){text-overflow:ellipsis}')<0)throw new Error(_f+' must keep the readable text rules so fine print stays readable and dropdown choices show an ellipsis when clipped');}}
// regression: xgo safari prefix standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('-webkit-hyphens:auto')<0)throw new Error(_f+' must keep the Safari -webkit- prefixes so hyphenation and glass blur work on iPhone');}}
// regression: xgo responsive image standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo responsive image standard')<0||_h.indexOf(':where(img,video){max-width:100%;height:auto;vertical-align:middle}')<0)throw new Error(_f+' must keep the responsive image rule so pictures fit their card without a baseline gap');}}
// regression: xgo hyphenation standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo hyphenation standard')<0||_h.indexOf('hyphens:auto')<0)throw new Error(_f+' must keep the hyphenation rule so long words break with a hyphen in narrow phone columns');}}
// regression: xgo caret colour standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo caret colour standard')<0||_h.indexOf('caret-color:#38bdf8')<0)throw new Error(_f+' must keep the sky-blue caret rule so the text cursor stays easy to spot in dark fields');}}
// regression: xgo invalid field standard (1 Jan 2027)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const _f of ['index.html']){const _h=_fs.readFileSync(_read(_f),'utf8');if(_h.indexOf('xgo invalid field standard')<0||_h.indexOf(':user-invalid')<0)throw new Error(_f+' must keep the invalid-field outline rule so a field filled in wrongly is easy to spot');}}
// regression: xgo readable navigation label standard (31 Dec 2026)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const [_f,_sels] of [['index.html',['.navGroup']]]){const _h=_fs.readFileSync(_read(_f),'utf8');const _hn=_h.replace(/\s+/g,'');for(const _s of _sels){const _i=_hn.indexOf(_s.replace(/\s+/g,'')+'{');if(_i<0)throw new Error(_f+' missing navigation label rule '+_s);const _rule=_hn.slice(_i,_hn.indexOf('}',_i));if(_rule.indexOf('font-size:10px')<0)throw new Error(_f+' navigation label '+_s+' must stay at readable 10px, not shrink below it: '+_rule);}}}
// regression: xgo scrollable region focus standard (31 Dec 2026)
{const _fs=require('fs');const _read=_f=>__dirname+'/'+_f;for(const [_f,_n] of [['index.html',2]]){const _h=_fs.readFileSync(_read(_f),'utf8');const _tags=_h.match(/<[a-z0-9]+\b[^>]*data-xgo-scroll-region[^>]*>/g)||[];if(_tags.length<_n)throw new Error(_f+' must keep its '+_n+' keyboard-focusable scrollable text regions');for(const _t of _tags)if(_t.indexOf('tabindex=')<0)throw new Error(_f+' scrollable region must keep tabindex so keyboard users can scroll it: '+_t);}}
// regression: xgo home-screen status bar standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('apple-mobile-web-app-status-bar-style')<0)throw new Error('index.html must keep the home-screen status bar style so the iPhone status bar matches the dark page');}
// regression: xgo hidden panel standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo hidden panel standard')<0||_h.indexOf('[hidden]{display:none!important}')<0)throw new Error('index.html must keep the hidden panel rule so hidden panels stay hidden');}
// regression: xgo table cell wrap standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo table cell wrap standard')<0||_h.indexOf(':where(th,td)')<0)throw new Error('index.html must keep the table cell wrap rule so tables fit the phone screen');}
// regression: xgo figure margin standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo figure margin standard')<0||_h.indexOf(':where(figure)')<0)throw new Error('index.html must keep the figure margin rule so pictures use the full card width on a phone');}
// regression: xgo print link url standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo print link url standard')<0||_h.indexOf('attr(href)')<0)throw new Error('index.html must keep the print link url rule so printed plans keep official web addresses');}
// regression: xgo media fit standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo media fit standard')<0||_h.indexOf(':where(img,svg,video,iframe)')<0||_h.indexOf('max-width:100%')<0)throw new Error('index.html must keep the media fit rule so pictures and diagrams fit the phone screen');}
// regression: xgo range slider height standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo range slider height standard')<0||_h.indexOf(':where(input[type="range"])')<0||_h.indexOf('height:44px')<0)throw new Error('index.html must keep the range slider height rule so sliders stay a full-size drag target');}
// regression: xgo link underline standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo link underline standard')<0||_h.indexOf('text-underline-offset:.18em')<0)throw new Error('index.html must keep the link underline rule so underlines stay clear of descenders');}
// regression: xgo scrollbar-gutter standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo scrollbar-gutter standard')<0||_h.indexOf('scrollbar-gutter:stable')<0)throw new Error('index.html must keep the scrollbar-gutter rule so content does not jump sideways when the page grows');}
// regression: xgo print page-break standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo print page-break standard')<0||_h.indexOf('break-inside:avoid')<0||_h.indexOf('break-after:avoid')<0)throw new Error('index.html must keep the print page-break rule so printed plans do not split cards or strand headings');}
// regression: xgo colour-scheme standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo colour-scheme standard')<0||_h.indexOf(':root{color-scheme:')<0)throw new Error('index.html must keep the colour-scheme CSS rule so native controls match the page scheme');}
// regression: xgo print colour standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo print colour standard')<0||_h.indexOf('print-color-adjust:exact')<0)throw new Error('index.html must keep the print colour rule so printed badges and check boxes keep their colours');}
// regression: xgo heading wrap standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo heading wrap standard')<0||_h.indexOf('h1,h2,h3{text-wrap:balance}')<0||_h.indexOf('p,li{text-wrap:pretty}')<0)throw new Error('index.html must keep the heading wrap rule so headings do not leave an orphan word');}
// regression: xgo tabular numbers standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo tabular numbers standard')<0||_h.indexOf('body,input,select,textarea,button{')<0)throw new Error('index.html must keep the tabular numbers rule so changing digits do not jitter');}
// regression: xgo interactive cursor standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo interactive cursor standard')<0||_h.indexOf(':where(select,summary,label[for]')<0)throw new Error('index.html must keep the interactive cursor rule so dropdowns, check boxes and labels look clickable');}
// regression: xgo control font standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo control font standard')<0||_h.indexOf(':where(button,input,select,textarea){font-family:inherit}')<0)throw new Error('index.html must keep the control font rule so buttons and fields use the page font, not the browser default UI font');}
// regression: xgo control tap-selection standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo control tap-selection standard')<0||_h.indexOf('-webkit-touch-callout:none')<0)throw new Error('index.html must keep the control tap-selection rule so phone taps do not select button labels or pop the long-press callout');}
// regression: xgo placeholder readability standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('::placeholder')<0)throw new Error('index.html must keep the placeholder readability rule so field hints stay readable on phone screens');}
// regression: xgo autocomplete privacy standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');const _tags=_h.match(/<(?:input|select|textarea)\b[^>]*>/gi)||[];const _bad=_tags.filter(_t=>{if(/autocomplete=|['"]\s*\+|\$\{/i.test(_t))return false;const _m=_t.match(/type=["']?([\w-]+)/i);const _ty=_m?_m[1].toLowerCase():null;return !_ty||['text','number','search','tel','email','url','date','time','month','week','password'].indexOf(_ty)>=0;});if(_bad.length)throw new Error('text-like fields must declare autocomplete so phone autofill cannot drop saved personal details into local plans: '+_bad[0]);}
// regression: xgo scroll-padding standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('xgo scroll-padding standard')<0)throw new Error('index.html must keep the scroll-padding rule so section links and focus land clear of the fixed navigation bars');}
// regression: xgo structured-data standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');const _m=_h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);if(!_m)throw new Error('index.html must keep its schema.org JSON-LD block');const _j=JSON.parse(_m[1]);if(_j['@type']!=='WebApplication'||!_j.name||!_j.description)throw new Error('JSON-LD must describe this WebApplication');}
// regression: xgo manifest standard (31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.indexOf('rel="manifest" href="manifest.webmanifest"')<0)throw new Error('index.html must link manifest.webmanifest (phone home-screen install)');const _m=JSON.parse(_fs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));if(!_m.name||!_m.short_name||_m.start_url!=='./index.html'||_m.display!=='standalone'||!Array.isArray(_m.icons)||!_m.icons.length||!_fs.existsSync(__dirname+'/'+_m.icons[0].src))throw new Error('manifest.webmanifest must name the app, start at ./index.html, display standalone and point at a real icon file');}
// regression: selected state announced, not colour-only (selected-state batch 4 guard, 31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(!(_h.includes('id="navPlay" aria-pressed="true"')&&_h.includes('id="rNavPlay" aria-pressed="true"')&&_h.includes('id="bjNavPlay" aria-pressed="true"')&&_h.includes('selected-state: shortcut groups sync')))throw new Error('selected-state batch 4 guard failed');}
// regression: selected/on state is announced, not colour-only (selected-state pass 3, 31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html').map(f=>_fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');if(!_h.includes('data-rbet="red" aria-pressed="true"'))throw new Error('selected-state guard missing: '+'data-rbet="red" aria-pressed="true"');if(!_h.includes('class="layout-cell green" data-layout="single" data-rgrid="single" data-num="0" aria-label="Bet single number 0" aria-pressed="false"'))throw new Error('selected-state guard missing: '+'class="layout-cell green" data-layout="single" data-rgrid="single" data-num="0" aria-label="Bet single number 0" aria-pressed="false"');}
// regression: README Files lists GOOGLE-PLAY.md; Play account status current (readme-files pass 31 Dec 2026)
{const _fs=require('fs');const _r=_fs.readFileSync(__dirname+'/README.md','utf8');const _g=_fs.readFileSync(__dirname+'/GOOGLE-PLAY.md','utf8');if(!_r.includes('`GOOGLE-PLAY.md`'))throw new Error('README Files missing GOOGLE-PLAY.md');if(_g.includes('not yet paid')||!_g.includes('created and paid on 30 Dec 2026')||!_g.includes('identity verification is **verified**'))throw new Error('GOOGLE-PLAY.md account status stale');}
// regression: no duplicate attributes / no alert() export (markup-export pass 31 Dec 2026)
{const _fs=require('fs');for(const _f of _fs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='preview.html')){const _h=_fs.readFileSync(__dirname+'/'+_f,'utf8').replace(/<script[\s\S]*?<\/script>/gi,'');if(_h.includes('role="status" role="status"'))throw new Error('duplicate role guard failed: '+_f);if(/<line x1="\d+" y2=/.test(_h))throw new Error('svg line y1 guard failed: '+_f);}const _i=_fs.readFileSync(__dirname+'/index.html','utf8');if(_i.includes('alert("Download blocked'))throw new Error('alert export guard failed');if(_i.includes('id="export"')&&(!_i.includes('id="copyReport"')||!_i.includes('id="exportStatus"')))throw new Error('copy report guard failed');if(_i.includes('placeholder="src:port - autocapitalize='))throw new Error('packet textarea guard failed');}
// regression: help/search keyboard settings + full control names (keyboard-field pass 31 Dec 2026)
{const _fs=require('fs');for(const _f of _fs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='preview.html')){const _h=_fs.readFileSync(__dirname+'/'+_f,'utf8').replace(/<script[\s\S]*?<\/script>/gi,'');for(const _m of _h.matchAll(/<input\b[^>]*>/gi)){const _t=_m[0];if((_t.includes('id="xgo-help-input"')||_t.includes('type="search"'))&&(!_t.includes('autocapitalize="none"')||!_t.includes('autocorrect="off"')||!_t.includes('spellcheck="false"')))throw new Error('keyboard-field guard failed: '+_f);if(_t.includes('type="datetime-local"')&&!_t.includes('autocomplete="off"'))throw new Error('datetime guard failed: '+_f);}for(const _bad of ['aria-label="Temp"','aria-label="Fq"','aria-label="Amp"','aria-label="Input field"','aria-label="Age Sel"','aria-label="Harmony Sel"','aria-label="Device Sel"'])if(_h.includes(_bad))throw new Error('generic-label guard failed: '+_f);}}
// regression: share-card tags / link names / en-AU locale (share-card pass 31 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(!_h.includes('property="og:image"')||!_h.includes('property="og:image:alt"')||!_h.includes('name="twitter:image"'))throw new Error('share-card guard failed');}
// regression: selection/contrast CSS + honest colour scheme (contrast pass 30 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(!_h.includes('::selection')||!_h.includes('prefers-contrast:more')||_h.includes('name="color-scheme" content="light dark"'))throw new Error('contrast/selection guard failed');}
// regression: new-tab links keep noreferrer, no empty img src (privacy/speed pass 30 Dec 2026)
{const _fs=require('fs');const _h=_fs.readFileSync(__dirname+'/index.html','utf8');if(_h.includes('rel="noopener"')||_h.includes('src=""'))throw new Error('noreferrer/empty-src guard failed');}
{/* decorative icon guard: emoji/symbol icon spans beside text labels are aria-hidden so screen readers announce the label once, not the icon name too */const _diFs=require('fs');for(const _f of _diFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_diFs.readFileSync(__dirname+'/'+_f,'utf8');for(const _m of _h.matchAll(/<span class="(?:ic|ico|icon|emoji)(?: [^"]*)?"([^>]*)>/g)){if(!_m[1].includes('aria-hidden="true"'))throw new Error('decorative icon span not aria-hidden in '+_f);}}}
{/* xgo help share guard: /share uses native share sheet with copy-link fallback; help keywords match whole words, cancel/refund wins */const _hsFs=require('fs');const _hsFiles=_hsFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html');const _hsHtml=_hsFiles.map(f=>_hsFs.readFileSync(__dirname+'/'+f,'utf8')).find(h=>h.includes('__xgoHelp'));if(_hsHtml){for(const _m of ['navigator.share','AbortError','Page link copied','sharePage','respond(c)','respond(q)'])if(!_hsHtml.includes(_m))throw new Error('help share guard missing: '+_m);if(_hsHtml.includes('q.indexOf(K[i][1][j])'))throw new Error('help bot substring keyword matching returned (display/bottom false positives)');}}
{const _kbFs=require('fs');for(const _f of _kbFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_kbFs.readFileSync(__dirname+'/'+_f,'utf8');if(!_h.includes('interactive-widget=resizes-content'))throw new Error('phone keyboard viewport guard missing in '+_f);const _s=_h.replace(/data:[^"')\s]+/g,'data:');for(const _m of _s.matchAll(/([a-z-]+)\s*:\s*([^;{}]*?\d+(?:\.\d+)?vh[^;{}]*)(;|})/gi)){const _dvh=_m[2].trim().replace(/(\d+(?:\.\d+)?)vh/g,'$1dvh');if(!new RegExp('^\\s*'+_m[1]+'\\s*:\\s*'+_dvh.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i').test(_s.slice(_m.index+_m[0].length)))throw new Error('vh declaration without dvh twin in '+_f+': '+_m[1]+':'+_m[2].trim());}}}
{const _osFs=require('fs');for(const _f of _osFs.readdirSync(__dirname).filter(f=>f.endsWith('.html'))){const _h=_osFs.readFileSync(__dirname+'/'+_f,'utf8');if(!_h.replace(/ /g,'').includes('overscroll-behavior-y:none'))throw new Error('pull-to-refresh guard missing in '+_f);if(!_h.includes('-webkit-tap-highlight-color:transparent'))throw new Error('tap-highlight guard missing in '+_f);}}
{const _taFs=require('fs');for(const _f of _taFs.readdirSync(__dirname).filter(f=>f.endsWith('.html'))){const _h=_taFs.readFileSync(__dirname+'/'+_f,'utf8');if(!_h.replace(/ /g,'').includes('touch-action:manipulation'))throw new Error('phone tap guard missing (double-tap zoom delay) in '+_f);if(!_h.includes('accent-color'))throw new Error('native-control accent colour missing in '+_f);}}
{/* resilience guard: canvas/matchMedia/scrollIntoView unavailable must not kill the page; no var history collision */const _rgFs=require('fs'),_rgPath=require('path');for(const _f of _rgFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_rgFs.readFileSync(_rgPath.join(__dirname,_f),'utf8');if(/\bvar history\b/.test(_h))throw new Error('var history collides with window.history in '+_f);if(_h.includes('getContext')&&!_h.includes('__xgoGuarded'))throw new Error('canvas resilience guard missing in '+_f);}}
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
eq(files.length, 24, "exactly 24 files");
for (const f of ["index.html", "README.md", "manifest.webmanifest", "test.js", "LICENSE", "PRIVACY.md", "CODEOWNERS", "CODE_OF_CONDUCT.md", "CONTRIBUTING.md", "404.html", "BRANCH-PROTECTION.md", "CHANGELOG.md", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon.webp", ".editorconfig", ".gitattributes", ".editorconfig", ".gitattributes", ".gitignore", "SECURITY.md", "SUPPORT.md", "GOOGLE-PLAY.md"])
  ok(files.includes(f), "has " + f);

const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
const icon = fs.readFileSync(path.join(dir, "icon.webp"));
ok(icon.length > 3000 && icon.length < 60000, "icon.webp sensible size " + icon.length);
eq(icon.slice(0, 4).toString(), "RIFF", "icon is webp RIFF");
eq(icon.slice(8, 12).toString(), "WEBP", "icon is WEBP");

/* embedded icon byte-for-byte, favicon + watermark (touch icon is PNG file) */
const uris = html.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g) || [];
eq(uris.length, 15, "embedded webp: icon x2 + 9 symbols + 777 banner + roulette people banner + blackjack people banner + v4 hero (touch icon is PNG file)");
eq(uris.filter(u => Buffer.from(u.split(",")[1], "base64").equals(icon)).length, 2,
  "icon embedded 2 times byte-for-byte (favicon+watermark; touch icon is PNG file)");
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
const paymentLinkRe = /^(?:https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+|https:\/\/schema\.org)$/;
for (const u of urls) ok(allowed.includes(u) || paymentLinkRe.test(u), "external URL allowed (help or Stripe/PayPal subscription only): " + u);
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(urls.length >= 2, "help links present");
const linkTags = html.match(/<link[^>]+>/g) || [];
for (const t of linkTags) ok(t.includes("data:image/webp") || t.includes('rel="manifest"') || t.includes('href="icon-192.png"'), "only data-uri, manifest or PNG touch-icon link tags: " + t.slice(0, 60));
ok(!/<script[^>]+src=/i.test(html), "no external scripts");

/* lobby features */
for (const s of ["BOT · simulated","data-emote","leaderboard","chatInput","local only","Simulated tables","Join (simulated)"])
  ok(html.includes(s), "lobby: " + s);

/* load pure logic */
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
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
ok(html.includes('Xgo voice lifecycle'),'voice stops on page leave');
ok(require('fs').readFileSync(__dirname+'/index.html','utf8').includes('100dvh'),'phone height uses 100dvh with 100vh fallback');
ok('read-aloud voice uses Australian English', (()=>{const _d=require('fs').readFileSync(__dirname+'/index.html','utf8');return _d.includes("u.lang")&&_d.includes('en-AU');})());
{const _h=require('fs').readFileSync(require('path').join(__dirname,'index.html'),'utf8');if(!_h.includes('viewport-fit=cover')||!_h.includes('safe-area-inset-bottom')){console.log('FAIL iPhone safe-area needs viewport-fit=cover');process.exit(1);}}
{const _fs=require('fs'),_path=require('path');for(const _f of _fs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_fs.readFileSync(_path.join(__dirname,_f),'utf8');const _bad=[..._h.matchAll(/<button\b([^>]*)>([^<]{1,3})<\/button>/g)].filter(m=>!m[1].includes('aria-label')&&(m[1].includes('title=')||m[1].includes('emote')||m[1].includes('pin-back')));const _live=[..._h.matchAll(/<\w+\b[^>]*\bid="(?:toast|status|msg|message)"[^>]*>/g)].filter(m=>!m[0].includes('aria-live'));if(_bad.length||_live.length){console.log('FAIL icon buttons need aria-labels and status areas need aria-live in '+_f);process.exit(1);}}}
{const _fs=require('fs'),_path=require('path');let _empty=0;for(const _f of _fs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_fs.readFileSync(_path.join(__dirname,_f),'utf8');_empty+=[..._h.matchAll(/<canvas\b([^>]*)>\s*<\/canvas>/g)].filter(m=>!m[1].includes('aria-hidden')).length;}ok(_empty===0,'every non-decorative canvas has fallback text');}
{const _ntFs=require('fs');const _ntHtml=_ntFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')).map(f=>_ntFs.readFileSync(__dirname+'/'+f,'utf8')).join('\n').replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<style\b[\s\S]*?<\/style>/gi,'');const _ntLinks=_ntHtml.match(/<a\b[^>]*target=["']?_blank[^>]*>[\s\S]*?<\/a>/gi)||[];const _ntBad=_ntLinks.filter(a=>!/aria-label="[^"]*\(opens in a new tab\)"/i.test(a)&&!/new tab/i.test(a.replace(/<[^>]+>/g,' ')));if(_ntBad.length)throw new Error('new-tab links must announce (opens in a new tab): '+_ntBad.length);}
{const _tbFs=require('fs'),_tbPath=require('path');let _tbBad=0;for(const _f of _tbFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_tbFs.readFileSync(_tbPath.join(__dirname,_f),'utf8');_tbBad+=[..._h.matchAll(/<table\b[^>]*>/gi)].filter(m=>!/aria-label=\\?"[^"]+"/.test(m[0])&&!/aria-labelledby=/.test(m[0])).length;}if(_tbBad)throw new Error('every table needs an accessible name (aria-label): '+_tbBad+' unnamed');}
{const _h=require('fs').readFileSync(__dirname+'/index.html','utf8');ok(_h.includes('function xgoShuffledIndices')&&_h.includes('xgoShuffledIndices('),'quiz options shuffled for display so correct answer is not always in the same spot (graded by original index)');}
console.log(passed + "/" + (passed + failed) + " tests passed");
{const _nfFs=require('fs');const _nf=_nfFs.readFileSync(__dirname+'/404.html','utf8');if(!_nf.includes('navigator.serviceWorker.register("sw.js",{updateViaCache:"none"})'))throw new Error('xgo 404 offline-shell standard: 404.html must register sw.js so a mistyped first visit still installs the offline shell');}
{const _suFs=require('fs');const _su=_suFs.readFileSync(__dirname+'/index.html','utf8');if(!_su.includes('register("sw.js",{updateViaCache:"none"})')||!_su.includes('visibilitychange')||!_su.includes('reg.update'))throw new Error('xgo sw update-check standard: index.html must register sw.js with updateViaCache none and re-check for updates when the installed app is brought back to the front, so upgrades reach buyers');}
if (failed) process.exit(1);


{const _izFs=require('fs'),_izPath=require('path');const _izHtml=_izFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html').map(f=>_izFs.readFileSync(_izPath.join(__dirname,f),'utf8')).join('\n');if(!_izHtml.includes('xgo-no-ios-zoom'))throw new Error('phone field-size guard missing: fields under 16px make iPhone Safari auto-zoom on focus');}

{const _iwFs=require('fs'),_iwPath=require('path');let _iwBad=0;for(const _f of _iwFs.readdirSync(__dirname).filter(f=>f.endsWith('.html')&&f!=='404.html')){const _h=_iwFs.readFileSync(_iwPath.join(__dirname,_f),'utf8').replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<style\b[\s\S]*?<\/style>/gi,'');for(const _m of _h.matchAll(/<img\b[^>]*>/gi)){const _t=_m[0];const _s=_t.match(/\bsrc="([^"]+)"/i)||_t.match(/\bsrc='([^']+)'/i);if(!_s)continue;if(/^https?:/i.test(_s[1]))continue;if(!/\bwidth="\d+"/i.test(_t)||!/\bheight="\d+"/i.test(_t))_iwBad++;}}if(_iwBad)throw new Error('static images need width+height so phones do not layout-shift while they load: '+_iwBad+' missing');}

{const _giFs=require('fs');const _gi=_giFs.readFileSync(__dirname+'/.gitignore','utf8').split(/\r?\n/).map(s=>s.trim());for(const _p of ['*.keystore','*.jks','key.properties','local.properties','*.aab','*.apk','.gradle/','__pycache__/','*.pyc'])if(!_gi.includes(_p))throw new Error('.gitignore must ignore '+_p+' (signing keys/local files must never be committed)');}

{const _hpFs=require('fs');const _hp=_hpFs.readFileSync(__dirname+'/index.html','utf8');if(_hp.includes('data-xgo-help')||_hp.includes('xgo-help-root'))throw new Error('support chat is webpage-only: no Xgo Help panel in package pages');}
{const _swFs=require('fs');const _sw=_swFs.readFileSync(__dirname+'/sw.js','utf8');const _swIdx=_swFs.readFileSync(__dirname+'/index.html','utf8');if(!_sw.includes('xgo-casino-game-v1000-3')||!_sw.includes('req.mode === "navigate"')||!_sw.includes('c.match(req, { ignoreSearch: true })')||!_sw.includes('startsWith(PREFIX)')||!_swIdx.includes('serviceWorker.register("sw.js",{updateViaCache:"none"})'))throw new Error('offline shell: sw.js, own-cache cleanup and registration required');}
// regression: Ned Kelly-style front screen (2 Jan 2027) — separate pages, play-money + safe play, full-screen phone
{const _xf=require('fs').readFileSync(__dirname+'/index.html','utf8');
 for(const _s of ['id="xgoFront"','Start Play','>Options<','>Settings<','>How to Play<','data-xf-page="options"','data-xf-page="settings"','data-xf-page="how"','100dvh','id="xgoMenuBtn"','free play chips only','No real gambling','Safe Play','1800 858 858','cannot be bought, cashed out'])
   if(!_xf.includes(_s))throw new Error('front screen missing: '+_s);
 if(!_xf.includes('buy.stripe.com/7sY14nbvdgUp8IebJM33W00'))throw new Error('Stripe Premium link must stay unchanged');}
