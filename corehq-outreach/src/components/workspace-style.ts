export const workspaceStyle = String.raw`
/* CoreHQ Outreach — shared design system. Scoped legacy page refinements. */
:root { color-scheme: dark; --oq-bg:#0b101a; --oq-panel:#121b29; --oq-panel-raised:#172333; --oq-line:#263449; --oq-text:#ecf2fb; --oq-muted:#9bacbf; --oq-primary:#7399ff; --oq-accent:#416ce9; --oq-green:#4bd4a0; --oq-red:#ff8291; --oq-radius:15px; }
.oq-app, .oq-toast, .oq-drawer-backdrop { font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; font-size:14px; color:var(--oq-text); }
.oq-app *, .oq-drawer-backdrop *, .oq-toast * { box-sizing:border-box; }
.oq-app { min-height:100vh; background:radial-gradient(ellipse at 90% 0%,#17233d 0%,transparent 40%),var(--oq-bg); }
.oq-app button, .oq-drawer button, .oq-toast button, .oq-app input, .oq-app select, .oq-app textarea, .oq-drawer input, .oq-drawer select { font:inherit; }
.oq-app button, .oq-drawer button { cursor:pointer; }
.oq-app button:disabled,.oq-drawer button:disabled { cursor:not-allowed; opacity:.54; }
.oq-app :focus-visible,.oq-drawer :focus-visible,.oq-toast :focus-visible { outline:2px solid #88aeff;outline-offset:3px; }
.oq-shell { display:grid; grid-template-columns:252px minmax(0,1fr); min-height:100vh; transition:grid-template-columns .25s cubic-bezier(.2,.75,.2,1); }
.oq-shell.oq-compact { grid-template-columns:76px minmax(0,1fr); }
.oq-sidebar { position:sticky; top:0; height:100dvh; z-index:40; display:flex; flex-direction:column; padding:20px 13px 14px; background:#101824; border-right:1px solid var(--oq-line); min-width:0; }
.oq-brand-lockup { display:flex; align-items:center; gap:11px; padding:3px 2px 24px; }
.oq-logo { display:grid; place-items:center; width:42px; height:42px; border-radius:13px; background:linear-gradient(140deg,#668af8,#375ed8); color:white; flex:none; box-shadow:0 6px 18px #4267db45,inset 0 1px 0 #ffffff38; text-decoration:none; }
.oq-brand-name { min-width:0; flex:1; display:flex; flex-direction:column; white-space:nowrap; }
.oq-brand-name strong { font-size:21px; font-weight:780; letter-spacing:-1px; line-height:1.15; }
.oq-brand-name strong span { color:#8daaff; }
.oq-brand-name small { margin-top:5px; font-size:8px; font-weight:750; letter-spacing:1.1px; color:var(--oq-muted); }
.oq-icon-button { border:1px solid transparent; border-radius:9px; width:34px; height:34px; display:inline-grid; place-items:center; background:transparent; color:var(--oq-muted); flex:none; transition:color .16s,background .16s,transform .16s; padding:0; }
.oq-icon-button:hover { background:#26364c; color:#fff; transform:translateY(-1px); }
.oq-sidebar-toggle { width:30px; height:32px; }
.oq-sidebar-caption { font-size:9px; color:#7c8da6; font-weight:750; letter-spacing:1.35px; display:flex; justify-content:space-between; padding:0 10px 12px; white-space:nowrap; }
.oq-nav { display:flex; flex-direction:column; gap:12px; min-height:0; flex:1; overflow:auto; scrollbar-width:thin; }
.oq-nav-group { position:relative; }
.oq-group-trigger { display:flex; align-items:center; gap:9px; width:100%; text-align:left; background:none; border:0; color:#a1b0c6; padding:9px 9px; border-radius:9px; font-size:11px!important; text-transform:uppercase; letter-spacing:.85px; font-weight:760!important; }
.oq-group-trigger:hover { background:#1a2738;color:var(--oq-text); }
.oq-group-trigger>span:nth-child(2) { flex:1; }
.oq-group-chevron { display:flex; transition:transform .2s; }
.oq-group-chevron.oq-turned { transform:rotate(90deg); }
.oq-nav-list { display:grid; gap:4px; padding:2px 0 0; animation:oq-reveal .2s ease both; }
.oq-nav-list[hidden],.oq-flyout[hidden],.oq-collapse-content[hidden] { display:none!important; }
.oq-nav-link { display:flex; align-items:center; gap:11px; padding:10px 12px; min-width:0; border:1px solid transparent; color:#a8b8cd; text-decoration:none; font-size:13px; font-weight:550; border-radius:10px; transition:background .16s,color .16s,border-color .16s; }
.oq-nav-link>svg { flex:none; }
.oq-nav-link>div { min-width:0; flex:1; display:flex; flex-direction:column; gap:3px; }
.oq-nav-link:hover { background:#1c2b3f; color:#fff; }
.oq-nav-link.oq-nav-active { background:#203556; color:#a7c1ff; border-color:#3a5686; font-weight:700; }
.oq-nav-link i { width:6px;height:6px;border-radius:50%;background:#96b6ff;box-shadow:0 0 10px #96b6ff;flex:none; }
.oq-sidebar-bottom { color:var(--oq-muted); margin-top:20px; padding:12px 9px; display:flex; align-items:center; gap:10px; border-top:1px solid var(--oq-line); white-space:nowrap; }
.oq-sidebar-bottom div { display:flex; flex-direction:column; flex:1; gap:3px; }
.oq-sidebar-bottom strong { font-size:11px; color:#d7e3f4; }
.oq-sidebar-bottom small { font-size:10px; }
.oq-status-light { width:8px;height:8px;background:var(--oq-green);border-radius:50%;box-shadow:0 0 0 4px #4bd4a01c;flex:none; }
.oq-compact .oq-sidebar { align-items:center; padding-inline:12px; }
.oq-compact .oq-brand-lockup { padding-bottom:10px; }
.oq-rail-expand { width:43px; height:43px; margin-bottom:22px; border:1px solid var(--oq-line); }
.oq-compact .oq-nav { overflow:visible; flex:1; gap:8px; width:100%; }
.oq-compact .oq-group-trigger { height:48px; justify-content:center; padding:0; border:1px solid transparent; }
.oq-compact .oq-active-group .oq-group-trigger { color:#a7c1ff; background:#203556; border-color:#3a5686; }
.oq-compact .oq-sidebar-bottom { justify-content:center; width:100%; }
.oq-flyout { position:absolute; top:-5px; left:100%; width:272px; margin-left:8px; padding:10px; border:1px solid #394e6c; border-radius:14px; background:#152132; box-shadow:0 18px 50px #0008; animation:oq-fly .18s cubic-bezier(.2,.75,.2,1) both; z-index:50; }
.oq-flyout:before { content:""; position:absolute; right:100%; top:0; width:9px; height:100%; }
.oq-flyout-title { display:flex; justify-content:space-between; align-items:center; padding:9px 10px 12px; font-weight:700; }
.oq-flyout-title span { color:var(--oq-muted); font-size:9px; letter-spacing:1px; }
.oq-flyout .oq-nav-link small { font-weight:400; color:var(--oq-muted); font-size:11px; }
.oq-main { min-width:0; }
.oq-topbar { position:sticky; top:0; z-index:30; height:72px; display:flex; align-items:center; justify-content:space-between; gap:14px; padding:0 27px; background:#101824ee; border-bottom:1px solid var(--oq-line); backdrop-filter:blur(18px); }
.oq-breadcrumb,.oq-top-actions,.oq-breadcrumb-text,.oq-brand-select,.oq-account-trigger { display:flex; align-items:center; gap:10px; min-width:0; }
.oq-breadcrumb-text { gap:8px; }
.oq-breadcrumb-text>span { color:var(--oq-muted); display:flex; align-items:center;gap:8px; font-size:12px; white-space:nowrap; }
.oq-breadcrumb-text strong { font-size:13px; white-space:nowrap; }
.oq-top-actions { margin-left:auto; gap:18px; }
.oq-brand-select { padding:8px 10px; background:#172437; border:1px solid var(--oq-line); border-radius:10px; color:#a9bddd; }
.oq-brand-select>svg { flex:none; }
.oq-brand-label { font-size:11px; color:var(--oq-muted); }
.oq-brand-select select { appearance:none; border:0; background:transparent; color:var(--oq-text); padding:1px 2px; max-width:240px; min-width:0; font-size:12px; cursor:pointer; }
.oq-brand-select select option { background:#182437; color:var(--oq-text); }
.oq-account { position:relative; }
.oq-account-trigger { border:0; background:transparent; color:var(--oq-text); padding:3px; gap:9px; }
.oq-avatar { display:grid; place-items:center; width:35px; height:35px; background:#243b5c; color:#b3cdff; border:1px solid #3b557a; border-radius:11px; font-weight:800; flex:none; }
.oq-account-label { display:flex; flex-direction:column; align-items:flex-start; gap:3px; white-space:nowrap; }
.oq-account-label b { font-size:12px; }
.oq-account-label small { font-size:10px; color:var(--oq-muted); }
.oq-account-menu { position:absolute; top:calc(100% + 13px); right:0; width:min(280px,85vw); background:var(--oq-panel-raised); border:1px solid var(--oq-line); border-radius:13px; padding:15px; box-shadow:0 15px 45px #0008; animation:oq-reveal .17s ease both; }
.oq-account-menu strong { display:block; margin:6px 0 12px; overflow-wrap:anywhere; }
.oq-account-menu button { width:100%; display:flex;align-items:center; gap:9px; padding:11px; border-radius:9px; color:#ff9ca7; background:#49293966; border:1px solid #7a4350; text-align:left; }
.oq-mobile-menu,.oq-mobile-backdrop { display:none; }
.oq-page-content { padding:27px; min-width:0; max-width:1680px; margin:auto; }
.oq-checking { min-height:100vh; display:grid; place-items:center; padding:20px; }
.oq-checking-card { padding:30px; background:var(--oq-panel); border:1px solid var(--oq-line); border-radius:20px; width:min(400px,100%); }
.oq-checking-card h1 { font-size:22px; margin:18px 0 6px; }
.oq-checking-card p { color:var(--oq-muted); }
.oq-loading-track { height:5px; margin-top:22px; background:#263449; border-radius:5px; overflow:hidden; }
.oq-loading-track:after { display:block; content:""; width:40%; height:100%; background:var(--oq-primary); animation:oq-loading 1.4s infinite ease-in-out; }
.oq-eyebrow { display:block; color:#91a7ca; font-weight:750; font-size:10px; letter-spacing:1.45px; }
.oq-toast { position:fixed; bottom:24px; right:24px; width:min(380px,calc(100vw - 32px)); display:flex; gap:12px; align-items:flex-start; background:#172437; border:1px solid #3d506d; border-left:3px solid #81a5ff; border-radius:13px; padding:14px; box-shadow:0 14px 50px #0009; z-index:15000; animation:oq-toast-in .25s cubic-bezier(.17,.89,.32,1.15) both; }
.oq-toast-success { border-left-color:var(--oq-green); }
.oq-toast-error { border-left-color:var(--oq-red); }
.oq-toast-icon { width:36px; height:36px; display:grid; place-items:center; background:#7399ff20; color:#9bb9ff; border-radius:10px; flex:none; }
.oq-toast-success .oq-toast-icon { background:#4bd4a022;color:var(--oq-green); }
.oq-toast-error .oq-toast-icon { background:#ff829122;color:var(--oq-red); }
.oq-toast-copy { display:grid; gap:4px; flex:1; min-width:0; }
.oq-toast-copy strong { font-size:13px; }
.oq-toast-copy span { color:#bdcadd; font-size:12px; line-height:1.5; overflow-wrap:anywhere; }
.oq-toast .oq-icon-button { width:26px;height:26px; }
.oq-collapse { margin:15px 0; background:#121b29; border:1px solid var(--oq-line); border-radius:var(--oq-radius); overflow:hidden; min-width:0; }
.oq-collapse-trigger { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; padding:14px 16px; background:#172333; border:0; color:#dbe7fa; text-align:left; }
.oq-collapse-trigger:hover { background:#1d2d42; }
.oq-collapse-label { display:flex;align-items:center;gap:11px; font-weight:700; font-size:13px; }
.oq-collapse-label>svg { color:#91affb; flex:none; }
.oq-collapse-label small { display:block; color:var(--oq-muted); font-size:11px; font-weight:400; margin-top:3px; }
.oq-collapse-arrow { display:flex; color:#91a7ca; transition:transform .2s; }
.oq-collapse-arrow.is-open { transform:rotate(90deg); }
.oq-collapse-content { padding:16px; animation:oq-reveal .2s ease both; min-width:0; }
.oq-collapse-content>.grid:first-child { margin-top:0; }
.oq-drawer-backdrop { position:fixed; inset:0; z-index:12000; background:#030811a8; backdrop-filter:blur(4px); display:flex; justify-content:flex-end; animation:oq-fade .18s ease both; }
.oq-drawer { width:min(540px,100%); height:100%; background:#121c2b; border-left:1px solid #344760; box-shadow:-20px 0 70px #0008; display:flex; flex-direction:column; animation:oq-slide .25s cubic-bezier(.2,.75,.2,1) both; }
.oq-drawer-head { display:flex; justify-content:space-between; align-items:flex-start; gap:20px;padding:25px; border-bottom:1px solid var(--oq-line); }
.oq-drawer-head h2 { font-size:24px; letter-spacing:-.7px; margin:8px 0 4px; color:var(--oq-text); }
.oq-drawer-head p { color:var(--oq-muted); margin:6px 0 0; line-height:1.6; font-size:13px; }
.oq-drawer-body { padding:24px; overflow:auto; flex:1; }
.oq-button { display:inline-flex; justify-content:center; align-items:center; gap:8px; background:#1c2a3d; color:#e0eafa; border:1px solid #34465f; border-radius:10px; padding:10px 14px; font-weight:650!important; font-size:13px!important; min-height:40px; transition:background .16s,transform .16s; }
.oq-button:hover:not(:disabled) { background:#2a3d56; transform:translateY(-1px); }
.oq-button-primary { background:#486fe6; color:white; border-color:#6084f3; }
.oq-button-primary:hover:not(:disabled) { background:#5b81f1; }
.oq-button-danger { background:#8c3247; border-color:#c16676; color:white; }
.oq-button-danger:hover:not(:disabled) { background:#aa4056; }
.oq-form { display:grid; gap:17px; }
.oq-form label { display:grid; gap:7px; color:#d9e4f4; font-size:13px; font-weight:650; }
.oq-form input,.oq-form select,.oq-contact-toolbar input,.oq-contact-toolbar select { border:1px solid #344760; background:#0d1624; color:#eef3fa; padding:12px; border-radius:10px; min-width:0; width:100%; }
.oq-form-actions { border-top:1px solid var(--oq-line); padding-top:20px; display:flex; justify-content:flex-end; gap:9px; flex-wrap:wrap; }
.oq-note { color:var(--oq-muted); font-size:12px; line-height:1.6; }
.oq-inline-error { padding:12px; border:1px solid #95515f; background:#47202c; color:#ffc6cf; border-radius:10px; font-size:13px; overflow-wrap:anywhere; }
.oq-contact-hero { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:24px; flex-wrap:wrap; }
.oq-contact-hero h1 { font-size:clamp(27px,4vw,38px); line-height:1.12; letter-spacing:-1.7px; margin:8px 0; }
.oq-contact-hero p { color:var(--oq-muted); margin:0; font-size:13px; }
.oq-contact-actions { display:flex; flex-wrap:wrap; gap:9px; }
.oq-contact-metrics { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
.oq-contact-metric { padding:16px; background:#182437; border:1px solid #2a3e59; border-radius:13px; min-width:0; }
.oq-contact-metric>span { display:flex;gap:8px;align-items:center;color:var(--oq-muted);font-size:12px; }
.oq-contact-metric>span>svg { color:#8eacff; flex:none; }
.oq-contact-metric strong { display:block; font-size:28px; font-weight:730; letter-spacing:-1px; margin-top:13px; }
.oq-contact-toolbar { display:grid; grid-template-columns:minmax(170px,1fr) minmax(125px,170px) minmax(125px,170px) auto; gap:8px; align-items:center; padding:0 0 14px; }
.oq-contact-search { position:relative; display:flex; align-items:center; min-width:0; }
.oq-contact-search svg { position:absolute; left:12px; color:var(--oq-muted); pointer-events:none; }
.oq-contact-search input { padding-left:39px; }
.oq-contact-table-wrap { overflow:auto; border:1px solid var(--oq-line); border-radius:12px; }
.oq-contact-table { border-collapse:collapse!important; width:100%; min-width:760px; margin:0!important; }
.oq-contact-table th { text-align:left; font-size:10px!important; letter-spacing:1px; text-transform:uppercase; background:#101a2a; color:#93a7c2!important; white-space:nowrap; }
.oq-contact-table td,.oq-contact-table th { padding:12px 13px!important; border-bottom:1px solid #263449!important; font-size:12px; }
.oq-contact-table tbody tr:last-child td { border-bottom:0!important; }
.oq-contact-table tbody tr:hover { background:#1c2b41; }
.oq-contact-identity { display:flex; align-items:center; gap:10px; min-width:0; text-align:left; background:none; color:var(--oq-text); border:0; padding:0; }
.oq-contact-identity div { display:grid; gap:4px; overflow-wrap:anywhere; }
.oq-contact-identity strong { font-size:13px; }
.oq-contact-identity small { font-size:11px; color:#a7b9d1; }
.oq-contact-initials { display:grid; place-items:center; width:37px; height:37px; border-radius:11px; flex:none; background:#233b5b; color:#abc6ff; border:1px solid #355079; font-size:12px; font-weight:750; }
.oq-contact-row-actions { display:flex; gap:4px; align-items:center; }
.oq-contact-row-actions .oq-icon-button { width:31px; height:31px; border:1px solid #324660; }
.oq-contact-row-actions .oq-danger-icon:hover { background:#673142; color:#ffb5c1; }
.oq-contact-pagination { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-top:15px; color:var(--oq-muted); font-size:12px; }
.oq-contact-pagination>div { display:flex; align-items:center; gap:8px; }
.oq-contact-empty { text-align:center; padding:40px 20px; color:var(--oq-muted); }
.oq-contact-empty svg { color:#8baaff; }
.oq-contact-empty h3 { margin:10px 0 6px; color:var(--oq-text); }
.oq-profile { display:flex;gap:14px; align-items:center; padding:16px; background:#1b2a40; border:1px solid #354c6c; border-radius:14px; margin-bottom:18px; overflow-wrap:anywhere; }
.oq-profile .oq-contact-initials { height:55px; width:55px; font-size:20px; }
.oq-profile h3 { font-size:19px; margin:0 0 4px; }
.oq-profile p { font-size:12px; margin:0; color:var(--oq-muted); }
.oq-profile-detail { display:flex; align-items:flex-start; gap:13px; padding:13px 0; border-bottom:1px solid var(--oq-line); overflow-wrap:anywhere; }
.oq-profile-detail>svg { flex:none; color:#8baaff; }
.oq-profile-detail div { display:grid; gap:5px; min-width:0; }
.oq-profile-detail small { color:var(--oq-muted); }
.oq-profile-detail strong { font-weight:550; }
.oq-scroll-table { overflow-x:auto; max-width:100%; }
/* Standardize old page surfaces without touching business logic or email preview markup. */
.oq-page-content .page { min-height:0; }
.oq-page-content .wrap { width:100%; max-width:none; }
.oq-page-content .card { background:#121b29; border:1px solid #29394e; box-shadow:0 10px 35px #0002; border-radius:18px; backdrop-filter:none; animation:none; opacity:1; transform:none; }
.oq-page-content .card > .shine,.oq-page-content .modalShine { display:none; }
.oq-page-content .card>.content { position:relative; min-height:0; padding:0; }
.oq-page-content .title { color:#edf3ff; font-size:clamp(25px,3vw,34px); letter-spacing:-1.1px; font-weight:750; }
.oq-page-content .sub { color:#aebdd0; }
.oq-page-content :is(.tile,.metric,.panel,.section,.breakItem,.templateCard,.health) { background:#182437; border-color:#2a3d58; box-shadow:none; border-radius:13px; min-width:0; }
.oq-page-content .input,.oq-page-content .select,.oq-page-content .textarea { background:#0e1725; border-color:#344760; color:#ecf3ff; }
.oq-page-content .input:focus,.oq-page-content .select:focus,.oq-page-content .textarea:focus { border-color:#7399ff; box-shadow:0 0 0 3px #7399ff22; }
.oq-page-content .btn:not(.btnDanger),.oq-page-content .btnPrimary { background:#486fe6; color:white; border-color:#6589f4; box-shadow:none; }
.oq-page-content .ghost,.oq-page-content .pageBtn,.oq-page-content .collapseBtn { background:#1c2a3d; border-color:#34465f; box-shadow:none; }
.oq-page-content .btnDanger { background:#8c3247; border-color:#c16676; }
.oq-page-content .modal { background:#142032; border-color:#3a4c66; border-radius:15px; max-height:calc(100dvh - 30px); overflow-y:auto; }
.oq-page-content .overlay { z-index:1000; background:#030811b5; }
.oq-page-content .error { overflow-wrap:anywhere; }
.oq-page-content table:not(.oq-contact-table) { max-width:100%; }
.oq-page-content .card .sectionTitle { color:#cbd9ee; }
@keyframes oq-reveal { from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)} }
@keyframes oq-fly { from{opacity:0;transform:translateX(-7px) scale(.98)}to{opacity:1;transform:translateX(0) scale(1)} }
@keyframes oq-toast-in { from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)} }
@keyframes oq-slide { from{transform:translateX(100%)}to{transform:translateX(0)} }
@keyframes oq-fade { from{opacity:0}to{opacity:1} }
@keyframes oq-loading { from{transform:translateX(-100%)}to{transform:translateX(350%)} }
@media(max-width:1100px) { .oq-account-label,.oq-brand-label{display:none}.oq-page-content{padding:20px}.oq-topbar{padding-inline:20px}.oq-contact-toolbar{grid-template-columns:minmax(150px,1fr) minmax(120px,1fr);}.oq-contact-search{grid-column:1/-1} }
@media(max-width:800px) {
 .oq-shell,.oq-shell.oq-compact{grid-template-columns:minmax(0,1fr)}
 .oq-sidebar{position:fixed;top:0;left:0;width:min(285px,85vw);height:100dvh;transform:translateX(-101%);visibility:hidden;transition:transform .25s cubic-bezier(.2,.75,.2,1),visibility 0s .25s;z-index:50;box-shadow:12px 0 45px #0007}
 .oq-sidebar.oq-mobile-open{transform:translateX(0);visibility:visible;transition-delay:0s}
 .oq-mobile-backdrop{display:block;position:fixed;inset:0;z-index:45;border:0;background:#030811a8;backdrop-filter:blur(3px)}
 .oq-mobile-menu{display:inline-grid}.oq-topbar{height:64px;padding-inline:12px;gap:8px}.oq-breadcrumb-text>span{display:none}.oq-top-actions{gap:8px}.oq-brand-select{max-width:45vw;padding:7px;gap:4px}.oq-brand-select select{max-width:100%;text-overflow:ellipsis}.oq-brand-select>svg:first-child{display:none}.oq-page-content{padding:16px}.oq-contact-hero{align-items:flex-start}.oq-contact-metric{padding:12px}.oq-contact-metric>span{font-size:11px}.oq-contact-metric strong{font-size:23px}
}
@media(max-width:500px) {
 .oq-page-content{padding:12px}.oq-page-content .card{padding:14px}.oq-breadcrumb-text strong{font-size:12px}.oq-account-trigger>svg{display:none}.oq-avatar{width:31px;height:31px}.oq-contact-metrics{grid-template-columns:1fr;gap:8px}.oq-contact-metric{display:flex;justify-content:space-between;align-items:center}.oq-contact-metric strong{margin:0}.oq-collapse-content{padding:11px}.oq-contact-toolbar{grid-template-columns:1fr 1fr}.oq-contact-toolbar .oq-button{grid-column:1/-1}.oq-drawer-head,.oq-drawer-body{padding:18px}.oq-toast{bottom:16px;right:16px}.oq-page-content .modal{max-width:100%}.oq-page-content .grid{min-width:0}
}
@media(prefers-reduced-motion:reduce){.oq-app *, .oq-toast, .oq-drawer-backdrop, .oq-drawer{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
.oq-page-content .page { display:block; padding:0; }
.oq-page-content .page>.card { max-width:none; width:100%; }
.oq-page-content .oq-collapse-content .section { margin:0; padding:0; background:none; border:0; }
.oq-page-content .oq-collapse-content .panel { padding:0; background:none; border:0; }
.oq-page-content .oq-collapse-content .health { margin:0; }
.oq-page-content .oq-collapse-content .preview { margin-top:0; }
.oq-page-content .saveBtn { background:#486fe6; border:1px solid #6589f4; color:white; box-shadow:none; }
.oq-page-content .templateItem,.oq-page-content .item,.oq-page-content .workerBox { background:#182437; border-color:#2a3d58; }
.oq-page-content .oq-scroll-table table { min-width:680px; }
.oq-page-content .oq-collapse-content .tableWrap { overflow:auto; }
.oq-contact-pagination select { background:#172437; border:1px solid #344760; border-radius:8px; padding:6px; color:var(--oq-text); }
.oq-login.page { background:radial-gradient(ellipse at 80% 0%,#25395c,transparent 50%),#0b101a; font-family:Inter,ui-sans-serif,system-ui,sans-serif; color:var(--oq-text); }
.oq-login * { box-sizing:border-box; }
.oq-login .card { background:#121b29; border:1px solid #33465f; box-shadow:0 24px 90px #0007; border-radius:22px; }
.oq-login .shine { display:none; }
.oq-login .title { font-size:32px; letter-spacing:-1.1px; }
.oq-login .input { background:#0d1624; border-color:#344760; }
.oq-login .btn { background:#486fe6; color:white; box-shadow:none; }
.oq-login .sub { color:#aebdd0; }
@media(max-width:800px){.oq-page-content .grid .field.col12{grid-column:1/-1!important}.oq-page-content .oq-collapse-content .timeline{overflow-x:auto}.oq-page-content .item{flex-wrap:wrap}.oq-page-content .card .content{padding:0}}


.oq-dashboard .oq-metric-top { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:16px; }
.oq-dashboard .oq-metric-top .k { margin:0; color:#aebed3; font-weight:550; }
.oq-dashboard .oq-metric-icon { display:grid; place-items:center; width:37px; height:37px; background:#233858; color:#9ebaff; border:1px solid #37547d; border-radius:11px; flex:none; }
.oq-dashboard .tile { padding:17px; }
.oq-dashboard .tile .v { font-size:clamp(24px,3vw,32px); letter-spacing:-1px; }
.oq-dashboard .tile:hover { background:#1e3048; border-color:#405e89; }
.oq-dashboard .oq-collapse-content .grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
@media(max-width:1000px){.oq-dashboard .oq-collapse-content .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.oq-dashboard .oq-collapse-content .grid{grid-template-columns:1fr}}

.oq-toast { box-sizing:border-box; }
@media(max-width:640px) {
 .oq-contact-table-wrap { overflow:visible; border:0; }
 .oq-contact-table { display:block; min-width:0; width:100%; }
 .oq-contact-table thead { position:absolute; width:1px; height:1px; clip:rect(0,0,0,0); overflow:hidden; }
 .oq-contact-table tbody { display:grid; gap:9px; width:100%; }
 .oq-contact-table tr { display:grid; grid-template-columns:1fr 1fr; gap:0; border:1px solid var(--oq-line); border-radius:12px; background:#152133; overflow:hidden; }
 .oq-contact-table td { display:block; border:0!important; padding:8px 11px!important; overflow-wrap:anywhere; min-width:0; }
 .oq-contact-table td:first-child { grid-column:1/-1; padding:11px!important; border-bottom:1px solid var(--oq-line)!important; }
 .oq-contact-table td[data-label]::before { content:attr(data-label); display:block; color:#95a8c2; font-size:10px; margin-bottom:4px; text-transform:uppercase; letter-spacing:.5px; }
 .oq-contact-actions-cell { align-self:end; justify-self:end; }
 .oq-contact-row-actions .oq-icon-button { width:36px; height:36px; }
 .oq-contact-identity { width:100%; }
 .oq-contact-identity strong,.oq-contact-identity small { overflow-wrap:anywhere; }
}
`;
