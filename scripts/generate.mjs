#!/usr/bin/env node
// Round 111 — regenerates every casewhyhub.com page from scripts/pages.json
// (the registry) + scripts/content/<id>.html (per-page body) so the shared
// header/footer/nav/CSS live in exactly one place instead of being hand-
// copied across 7+ files. No runtime build step exists on this static
// site (Vercel serves the committed HTML directly), so this script is run
// manually — the same reason build-search-index.ts (round 110) exists as
// a script rather than a framework build hook, just without a framework
// here to hook into.
//
// Track H (Sep 27, 2026) — the hub gained a line dimension. `pages.json`
// now has `lines[]` (one home page per product line, e.g. /uscis, /appeals),
// `pages[]` (audience pages nested under a line, e.g. /appeals/counselors),
// and `companyPages[]` (line-spanning pages: /press, /resources, /brand).
// The nav is line-aware: a compact global header (line switch + the three
// shared pages) rather than every audience page appearing in the top nav —
// each line's own home page is where its audience pages are listed as
// cards, so the header doesn't have to carry 10+ links.
//
// Run: node scripts/generate.mjs from the repo root.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
// For the sitemap's lastmod, which is read from git rather than the clock.
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const { lines, pages, companyPages, redirects, primaryNav } = JSON.parse(
  readFileSync(join(__dirname, "pages.json"), "utf8")
);
const partnerKit = readFileSync(join(__dirname, "content", "_partner-kit.html"), "utf8");

function lineOf(id) {
  return lines.find((l) => l.id === id);
}

const CSS = `
  :root{
    --background:#f7f5f0; --surface:#ffffff; --surface-2:#efece4; --foreground:#1c2024;
    --muted:#6b7280; --border:#e4e0d6; --border-strong:#d1cbba;
    --brand-400:#5b9eed; --brand-500:#2a78d6; --brand-600:#1d5fb0; --logo-green:#1baf7a;
    --glow:42,120,214; --glow-opacity:0.06;
  }
  @media (prefers-color-scheme: dark){
    :root{
      --background:#0a0e17; --surface:#12182a; --surface-2:#1a2238; --foreground:#edf0f5;
      --muted:#98a1b5; --border:#232c45; --border-strong:#303c5c;
      --glow:91,158,237; --glow-opacity:0.16;
    }
  }
  *{box-sizing:border-box;}
  body{
    margin:0; background:var(--background); color:var(--foreground);
    font-family:'Inter',-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
    line-height:1.6;
    background-image:
      radial-gradient(ellipse 900px 560px at 15% -10%, rgba(var(--glow),var(--glow-opacity)), transparent 60%),
      radial-gradient(ellipse 700px 500px at 100% 10%, rgba(var(--glow), calc(var(--glow-opacity) * 0.7)), transparent 55%);
    background-repeat:no-repeat; background-attachment:fixed;
  }
  a{color:var(--brand-600);}
  @media (prefers-color-scheme: dark){ a{color:var(--brand-400);} }
  /* Skip link + focus indicators (AC09) */
  .skip-link{position:absolute;left:-9999px;top:0;padding:8px 12px;background:var(--surface);color:var(--foreground);z-index:100;border:1px solid var(--border-strong);border-radius:6px;font-weight:600;}
  .skip-link:focus{left:12px;top:12px;}
  :focus-visible{outline:2px solid var(--brand-600);outline-offset:2px;}
  @media (prefers-color-scheme: dark){ :focus-visible{outline-color:var(--brand-400);} }
  .wrap{max-width:820px;margin:0 auto;padding:0 24px;}
  header{position:sticky;top:0;z-index:10;padding:18px 0;border-bottom:1px solid var(--border);background:color-mix(in srgb, var(--surface) 80%, transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}
  header .wrap{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;}
  .logo{display:inline-flex;align-items:center;gap:10px;text-decoration:none;}
  .logo img{height:32px;width:32px;border-radius:8px;flex-shrink:0;}
  .logo .lockup{display:flex;flex-direction:column;line-height:1.2;}
  .logo .name{font-weight:700;font-size:1.15rem;letter-spacing:-0.02em;color:var(--foreground);}
  .logo .name span{color:var(--logo-green);}
  .logo .tagline{font-size:0.72rem;color:var(--muted);font-weight:500;}
  nav.main{display:flex;align-items:center;gap:16px;font-size:0.88rem;font-weight:600;flex-wrap:wrap;}
  nav.main a{color:var(--muted);text-decoration:none;}
  nav.main a:hover{color:var(--foreground);}
  nav.main .line-switch{display:inline-flex;flex-wrap:wrap;gap:2px;background:var(--surface-2);border-radius:9px;padding:3px;}
  nav.main .line-switch a{padding:5px 12px;border-radius:6px;color:#4b5563;}
  @media (prefers-color-scheme: dark){ nav.main .line-switch a{color:var(--muted);} }
  nav.main .line-switch a[aria-current="page"]{background:var(--surface);color:var(--foreground);box-shadow:0 1px 2px rgba(0,0,0,0.06);}
  nav.main a.shared-link{padding-left:2px;}
  nav.main a[aria-current="page"]:not(.line-switch a){color:var(--foreground);text-decoration:underline;text-underline-offset:3px;}
  nav.main a.site-link{color:var(--brand-600);border-left:1px solid var(--border);padding-left:16px;}
  @media (prefers-color-scheme: dark){ nav.main a.site-link{color:var(--brand-400);} }
  main{padding:56px 0 80px;}
  .eyebrow{font-family:'JetBrains Mono',monospace;font-size:0.78rem;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:var(--brand-600);}
  @media (prefers-color-scheme: dark){ .eyebrow{color:var(--brand-400);} }
  .eyebrow a{color:inherit;text-decoration:underline;text-underline-offset:2px;}
  h1{font-size:2.2rem;margin:10px 0 14px;letter-spacing:-0.02em;line-height:1.15;}
  h2{font-size:1.3rem;margin:36px 0 12px;letter-spacing:-0.01em;}
  .sub{color:var(--muted);font-size:1.05rem;max-width:680px;}
  .free-line{margin-top:18px;font-size:0.92rem;font-weight:600;color:var(--foreground);}
  /* A MARGIN ON ONE SIDE ONLY. Peter, 1 Nov 2026: the block *"needs a space
     line after"* it. It had margin-top and no margin-bottom, so a heading
     after it was spaced (the heading brings its own top margin) while a
     PARAGRAPH after it touched the box — the paragraph's top margin is 0.
     Whether the disclaimer looked right depended on what came next. */
  .disclaimer{margin-top:20px;margin-bottom:30px;border-radius:12px;border:1px solid var(--border-strong);background:var(--surface-2);padding:16px 18px;font-size:0.88rem;color:var(--foreground);}
  /* THE MULTI-FACILITY BAND. Peter, 4 Nov 2026: the enterprise proposition
     "should have a more prominent presence ... and not lumped in among other 4
     cards". It was one card the same size as Hospice, and six of the seven
     enterprise pages were not on this page at all.
     Tokens only, no new colours, and the mono eyebrow and left accent rules are
     the same vocabulary the facility pages already use. */
  .ent-band{border:1px solid var(--border-strong);border-radius:16px;background:var(--surface-2);padding:26px 28px;margin:44px 0 8px;}
  .ent-band h2{margin:6px 0 6px;font-size:1.42rem;line-height:1.24;letter-spacing:-0.015em;}
  .ent-band .sub{margin:0;color:var(--foreground);font-size:0.95rem;max-width:38rem;opacity:0.85;}
  .ent-band .reasons{display:grid;gap:14px;margin:22px 0 22px;grid-template-columns:1fr;}
  @media (min-width:760px){ .ent-band .reasons{grid-template-columns:repeat(3,1fr);} }
  .ent-band .reasons div{border-left:2px solid var(--brand-600);padding-left:12px;font-size:0.89rem;}
  .ent-band .reasons b{display:block;font-family:'JetBrains Mono',monospace;font-size:0.72rem;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:var(--brand-600);margin-bottom:2px;}
  .ent-band .act{display:flex;flex-wrap:wrap;align-items:center;gap:16px;}
  .ent-band .act .cta{margin-top:0;}
  .ent-band .more{color:var(--foreground);font-size:0.9rem;opacity:0.85;}
  .ent-band .more a{color:var(--foreground);font-weight:600;text-decoration:underline;}
  .ent-band .more a:hover{text-decoration:underline;}
  @media (prefers-color-scheme: dark){ .ent-band .reasons div{border-left-color:var(--brand-400);} }
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;margin-top:48px;}
  /* THE FAMILIES PAGE MARKS ITS CARDS UP AS A LIST, and every other page on the
     hub uses a <div class="cards">. So the grid above was written for a div and
     carries no list reset — which put a grey bullet beside all six cards the
     moment a <ul class="cards"> appeared. Found by opening the published page,
     not by any check: the HTML is correct, the acceptance script passes, and a
     static fetch cannot see a marker. Scoped to ul so no existing .cards div is
     touched. Same shape as ul.checklist below. 15 Oct 2026. */
  ul.cards{list-style:none;padding-left:0;}
  .cards.lines{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));}
  /* HOME PRODUCT GRID (G-H1, Dec 2026): 2x2 at desktop, single column on mobile. */
  .cards.products{grid-template-columns:repeat(2,1fr);}
  @media (max-width: 743px){ .cards.products{grid-template-columns:1fr;} }
  /* TAP-TO-OPEN STEPS, used by the families page. The disclosure triangle IS
     the marker, so the list bullet beside it was a second one — a circle and a
     triangle on every row, which reads as a mistake rather than a control.
     21 Oct 2026. */
  ul.steps{list-style:none;padding-left:0;margin:0;}
  ul.steps li{margin:0 0 10px;}
  ul.steps summary{cursor:pointer;}
  /* The open state needs to look attached to its label rather than floating. */
  ul.steps details[open] p{margin:6px 0 0;}
  .path-hint{color:var(--muted);font-size:0.92rem;margin-top:8px;}
  .card{border:1px solid var(--border);background:var(--surface);border-radius:16px;padding:24px;text-decoration:none;color:inherit;transition:border-color .15s;}
  .card:hover{border-color:var(--border-strong);}
  h3.audience-group{font-size:1.02rem;margin:30px 0 0;color:var(--muted);font-weight:700;letter-spacing:0.01em;}
  .cards.grouped{margin-top:14px;}
  .group-note{margin:6px 0 0;font-size:0.86rem;color:var(--muted);}
  /* A GROUP LEAD CARD SITS ALONE ON ITS OWN ROW, CENTRED.

     A plain "grid-column: 2" was the obvious way to say the middle, and it does NOT
     work: grid auto-placement only ever moves FORWARD, so the next card lands
     in column 3 beside it and the three buildings end up split across two rows.
     Owning the whole row and centring inside it is what actually puts one card
     above three.

     The width is one column's: the grid is three columns of 1fr with an 18px
     gap, so a column is (100% - 36px)/3.

     ONLY AT THREE COLUMNS. The grid is auto-fit/minmax(220px,1fr) inside a
     820px wrap with 24px padding, so it is three columns from 744px of viewport
     (3*220 + 2*18 = 696px of content) and two or one below that. At those
     narrower widths "the middle" has no meaning, so the rule simply does not
     apply and the card flows like any other. */
  @media (min-width: 744px){
    .cards.grouped .card.lead{grid-column:1 / -1;max-width:calc((100% - 36px) / 3);margin-inline:auto;}
  }
  .card h2{margin:0 0 8px;font-size:1.1rem;}
  .card .tagline{margin:0 0 10px;font-size:0.85rem;font-weight:700;color:var(--brand-600);}
  @media (prefers-color-scheme: dark){ .card .tagline{color:var(--brand-400);} }
  .card p{margin:0;color:var(--muted);font-size:0.9rem;}
  .card .arrow{margin-top:14px;font-weight:700;color:var(--brand-600);font-size:0.88rem;}
  @media (prefers-color-scheme: dark){ .card .arrow{color:var(--brand-400);} }
  ul.checklist{list-style:none;padding:0;margin:0 0 14px;}
  ul.checklist li{padding-left:26px;position:relative;margin-bottom:10px;color:var(--muted);font-size:0.95rem;}
  ul.checklist li::before{content:"—";position:absolute;left:0;color:var(--brand-500);}
  ul.checklist li strong{color:var(--foreground);}
  .planned-note{font-size:0.82rem;color:var(--muted);font-style:italic;margin-top:-4px;margin-bottom:20px;}
  .types{margin-top:24px;display:grid;gap:16px;}
  .type-card{border:1px solid var(--border);background:var(--surface);border-radius:14px;padding:22px;}
  .type-card h2{margin:0 0 6px;font-size:1.1rem;}
  .type-card p{margin:0 0 12px;color:var(--muted);font-size:0.92rem;}
  .type-card .meta{font-family:'JetBrains Mono',monospace;font-size:0.78rem;color:var(--muted);margin-bottom:10px;}
  .type-card a.link{font-weight:700;font-size:0.9rem;text-decoration:none;}
  .type-card a.link:hover{text-decoration:underline;}
  form{margin-top:8px;display:grid;gap:14px;max-width:480px;}
  label{font-size:0.85rem;font-weight:600;display:block;margin-bottom:5px;}
  input,select,textarea{width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface);color:var(--foreground);font-family:inherit;font-size:0.95rem;}
  textarea{resize:vertical;min-height:80px;}
  .honeypot{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;}
  button.submit{padding:13px 26px;border-radius:10px;background:var(--brand-500);color:#fff;font-weight:700;border:none;font-size:0.98rem;cursor:pointer;justify-self:start;}
  button.submit:hover{background:var(--brand-600);}
  button.submit:disabled{opacity:0.6;cursor:not-allowed;}
  .status{margin-top:-6px;font-size:0.9rem;}
  .status.success{color:var(--logo-green);}
  .status.error{color:#e05252;}
  .form-note{font-size:0.8rem;color:var(--muted);margin:-4px 0 0;}
  /* The cheat-sheet lead form (/appeals/facilities/nomnc-cheat-sheet).
     These nine rules lived ONLY in that one page's own <style> block, which
     is the same mistake this file's own diagram-styles comment records: a
     hand-added rule on a generated page is dropped the next time anything
     regenerates it. The page was not in pages.json at all, so nothing ever
     did — it simply sat there drifting, already missing one of the shared
     scripts. Moving the page into the registry is what forced these here.

     NO BACKTICKS IN HERE. This whole stylesheet is one JS template literal,
     so a backtick in a comment ends the string and the generator dies with
     "Unexpected identifier" pointing at CSS. It happened writing this very
     block, which is the third time this file's class of trap has bitten.

     .consent input is LOAD-BEARING, not cosmetic: the shared
     input,select,textarea rule above sets width:100%, which stretches a
     checkbox to the full column, so without this the consent tick becomes a
     full-width bar and the sentence beside it wraps underneath. */
  .optional{font-weight:400;color:var(--muted);}
  .consent{display:flex;gap:10px;align-items:flex-start;font-size:0.88rem;font-weight:400;line-height:1.45;}
  .consent input{margin-top:3px;width:auto;flex:none;}
  .done{display:none;border-radius:12px;border:1px solid var(--border-strong);background:var(--surface-2);padding:18px 20px;}
  .done h2{margin-top:0;}
  .download{display:inline-block;margin-top:6px;padding:12px 22px;border-radius:10px;background:var(--brand-500);color:#fff;text-decoration:none;font-weight:700;}
  .download:hover{background:var(--brand-600);}
  ul.sheet-bullets{padding-left:20px;}
  ul.sheet-bullets li{margin-bottom:10px;}
  .kit{margin-top:32px;border:1px solid var(--border);background:var(--surface);border-radius:16px;padding:24px;}
  .kit h2{margin-top:0;}
  .kit-intro{color:var(--muted);font-size:0.9rem;margin-top:-6px;}
  .kit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:18px;margin-top:16px;}
  .kit-item h3{margin:0 0 6px;font-size:0.98rem;}
  .kit-item p{margin:0 0 8px;color:var(--muted);font-size:0.88rem;}
  .kit-note{font-size:0.78rem;color:var(--muted);font-style:italic;}
  .copy-btn{padding:7px 14px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface-2);color:var(--foreground);font-size:0.85rem;font-weight:600;cursor:pointer;}
  .copy-btn:hover{border-color:var(--brand-500);}
  .kit-snippet{position:absolute;left:-9999px;opacity:0;}
  .kit-disclaimer{margin-top:20px;font-size:0.8rem;color:var(--muted);}
  /* Sep 29's diagram styles, moved here Sep 30 — they had been hand-added
     to one generated page's <style>, so regenerating dropped them. */
  figure.diagram{margin:16px 0 20px;}
  figure.diagram img{display:block;width:100%;max-width:100%;height:auto;border:1px solid var(--border);border-radius:10px;}
  figure.diagram figcaption{font-size:0.82rem;color:var(--muted);margin-top:8px;}
  .tiers{margin-top:24px;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));}
  .tier{border:1px solid var(--border);background:var(--surface);border-radius:14px;padding:22px;}
  .tier h3{margin:0 0 4px;font-size:1.02rem;}
  .tier .price{font-family:'JetBrains Mono',monospace;font-size:0.85rem;color:var(--brand-600);margin:0 0 10px;}
  @media (prefers-color-scheme: dark){ .tier .price{color:var(--brand-400);} }
  .tier p{margin:0;color:var(--muted);font-size:0.88rem;}
  .cta-alt{margin-top:10px;font-size:0.88rem;color:var(--muted);}
  a.cta{display:inline-block;margin-top:14px;padding:13px 26px;border-radius:10px;background:var(--brand-600);color:#fff !important;font-weight:700;text-decoration:none;font-size:0.98rem;}
  a.cta:hover{background:#164a8c;}
  .preview-card{margin:14px 0 20px;border:1px solid var(--border);background:var(--surface);border-radius:12px;padding:16px 18px;max-width:360px;}
  .preview-card .state{font-family:'JetBrains Mono',monospace;font-size:0.75rem;font-weight:700;color:var(--brand-600);}
  @media (prefers-color-scheme: dark){ .preview-card .state{color:var(--brand-400);} }
  .preview-card .name{font-weight:700;margin-top:4px;}
  .preview-card .firm{color:var(--muted);font-size:0.9rem;}
  .preview-card .focus{font-size:0.82rem;color:var(--muted);margin-top:4px;}
  .soon{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:var(--brand-50,#eef2ff);color:var(--brand-600,#4f46e5);font-size:0.7rem;font-weight:600;letter-spacing:0.02em;text-transform:uppercase;vertical-align:middle;}
  @media (prefers-color-scheme: dark){ .soon{background:rgba(99,102,241,0.15);color:var(--brand-400,#818cf8);} }
  /* THE FREE-TRIAL LINE IS AN OFFER, NOT A CAVEAT. Oct 3 2026, Peter: "this
     is not very visible". It was rendered as .planned-note — 0.82rem, muted,
     italic, with a negative top margin — which is the strongest thing on a
     pricing section styled like the weakest.

     It needed its own class rather than a restyle of .planned-note, because
     that class does double duty across the site: it also carries genuine
     caveats ("None of this exists yet", "on the way — not live yet", "doesn't
     fill it yet"). Promoting those would have been exactly backwards. */
  .trial-note{margin:16px 0 24px;padding:14px 18px;border:1px solid var(--border);border-left:4px solid var(--brand-600);border-radius:12px;background:var(--surface-2);color:var(--foreground);font-size:0.95rem;}
  .trial-note strong{font-weight:700;}
  @media (prefers-color-scheme: dark){ .trial-note{border-left-color:var(--brand-400);} }
  /* The demo strip (SYNC_0036). Sits under the intro on the chooser page and
     is the only call-to-action above the two cards, so it reads as an offer
     rather than a third option competing with them — a tinted band with one
     button, not a card. */
  .demo-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin:28px 0 8px;padding:16px 20px;border:1px solid var(--border);border-left:4px solid var(--brand-600);border-radius:12px;background:var(--surface-2);}
  .demo-strip p{margin:0;font-size:0.95rem;}
  @media (prefers-color-scheme: dark){ .demo-strip{border-left-color:var(--brand-400);} }
  a.demo-btn{flex-shrink:0;display:inline-block;padding:10px 20px;border-radius:9px;background:var(--brand-600);color:#fff !important;font-weight:700;text-decoration:none;font-size:0.92rem;}
  a.demo-btn:hover{background:#164a8c;}
  .demo-inline{margin:10px 0 18px;font-size:0.92rem;font-weight:600;}
  /* The SNF two-card chooser (SYNC_0025). Reuses .cards/.card; these add the
     kicker, the stat box and the per-card source line. Cards are <a>, so the
     whole card is the target, not just the arrow. */
  .chooser-lead{margin-top:36px;font-size:1.05rem;}
  .cards.chooser{margin-top:18px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));}
  .cards.chooser .card{display:flex;flex-direction:column;}
  .card .kicker{font-family:'JetBrains Mono',monospace;font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--brand-600);margin:0 0 10px;}
  @media (prefers-color-scheme: dark){ .card .kicker{color:var(--brand-400);} }
  .card .statbox{margin:14px 0 0;padding:12px 14px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);}
  .card .statbox p{margin:0;font-size:0.86rem;}
  .card .statbox strong{color:var(--foreground);}
  .cards.chooser .card .arrow{margin-top:auto;padding-top:14px;}
  .card .cardsource{margin-top:10px;font-size:0.74rem;font-style:italic;color:var(--muted);}
  .crosslink{margin-top:14px;font-size:0.9rem;}
  /* Tables. Added Oct 3 2026 for the SNF admission-denial section's
     two-step appeal clock — the first table on this site. Wrapped in
     .table-scroll so a five-column table scrolls inside its own box on a
     phone instead of making the whole page scroll sideways. */
  .table-scroll{overflow-x:auto;margin:16px 0 20px;-webkit-overflow-scrolling:touch;}
  table.clock-table{border-collapse:collapse;width:100%;min-width:620px;font-size:0.88rem;}
  table.clock-table th,table.clock-table td{border:1px solid var(--border);padding:10px 12px;text-align:left;vertical-align:top;}
  table.clock-table thead th{background:var(--surface-2);font-size:0.78rem;letter-spacing:0.03em;text-transform:uppercase;color:var(--muted);}
  table.clock-table tbody td:first-child{font-weight:600;white-space:nowrap;}
  /* THE PRICE TABLE. A bare <table> inherits nothing on this site — the only
     table styles are scoped to .clock-table and .screen — so the portfolio
     bands rendered with no padding, no min-width and no scroll box, and the
     columns collapsed into each other. Peter: "spread them out they scooched".
     Same conventions as the clock table above, plus right-aligned tabular
     figures so the dollar amounts line up down each column, which is the whole
     reason somebody reads a price table. */
  table.price-table{border-collapse:collapse;width:100%;min-width:600px;font-size:0.88rem;}
  table.price-table th,table.price-table td{border:1px solid var(--border);padding:11px 14px;text-align:left;vertical-align:middle;}
  table.price-table thead th{background:var(--surface-2);font-size:0.78rem;letter-spacing:0.03em;text-transform:uppercase;color:var(--muted);}
  table.price-table tbody td:first-child{font-weight:600;white-space:nowrap;}
  table.price-table th:not(:first-child),table.price-table td:not(:first-child){text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;}
  table.price-table tbody tr:last-child td{background:var(--surface-2);}
  /* ------------------------------------------------------------------
     CONTENT CARDS AND LIST SPACING. Added 1 Nov 2026. Peter, looking at the
     six new enterprise pages: *"space out the tables and do proper spacing for
     all pages"*.

     WHY THEY HAD NO SPACING AT ALL: .figs and .fig are scoped to .screen,
     the dashboard mock-up, and <table> is styled only via .clock-table,
     .price-table and .screen. So a card or a table written in page content
     without one of those classes inherits NOTHING — it renders as a bare div
     and a bare table, which is exactly how the new pages looked.

     The scoping was deliberate and stays: a mock-up of a product screen must
     not restyle a real content table. What was missing was the unscoped
     equivalent, which is this.
     ------------------------------------------------------------------ */
  .panels{display:grid;grid-template-columns:1fr;gap:18px;margin:22px 0 32px;}
  @media (min-width:700px){ .panels{grid-template-columns:repeat(3,1fr);} }
  @media (min-width:700px){ .panels.two{grid-template-columns:repeat(2,1fr);} }
  /* FOUR CARDS IN A THREE-COLUMN GRID ORPHANS THE FOURTH on its own row,
     which reads as a mistake rather than a group. Two-by-two instead. */
  @media (min-width:700px){ .panels.four{grid-template-columns:repeat(2,1fr);} }
  /* ONE CARD IN A THREE-COLUMN GRID IS A THIRD-WIDTH COLUMN, which reads as
     a layout accident rather than a single deliberate option. */
  @media (min-width:700px){ .panels.one{grid-template-columns:1fr;} }
  /* THE PRICING CALCULATOR. Four number fields and a result that updates as
     they are typed into — no submit button, because there is nothing to send
     and a button would imply there was. */
  .calc{margin:24px 0 30px;border:1px solid var(--border-strong);border-radius:16px;background:var(--surface);padding:22px;}
  .calc-fields{display:grid;grid-template-columns:1fr;gap:16px;}
  @media (min-width:640px){ .calc-fields{grid-template-columns:repeat(2,1fr);} }
  .calc-field{display:flex;flex-direction:column;gap:5px;}
  .calc-field label{font-size:0.9rem;font-weight:600;}
  .calc-field input{border:1px solid var(--border);border-radius:9px;background:var(--surface-2);color:var(--foreground);padding:10px 12px;font:inherit;font-variant-numeric:tabular-nums;width:100%;}
  .calc-field input:focus{outline:2px solid var(--accent, #2f6fed);outline-offset:1px;}
  .calc-hint{font-size:0.78rem;color:var(--muted);}
  .calc-out{margin-top:22px;}
  .calc-out .table-scroll{margin:0 0 14px;}
  .calc-note{font-size:0.88rem;color:var(--muted);margin:0 0 10px;}
  .calc-empty{font-size:0.9rem;color:var(--muted);margin:0;}
  /* A NON-PROFIT ROW CARRIES WORDS WHERE THE MONEY WOULD BE, so the
     right-aligned numeric rule for those columns must not apply to it. */
  .calc-free td:not(:first-child){text-align:right;font-style:italic;color:var(--muted);}
  .panel{border:1px solid var(--border);background:var(--surface);border-radius:14px;padding:20px 22px;}
  .panel h3{margin:0 0 8px;font-size:1rem;}
  .panel p{margin:0;font-size:0.93rem;color:var(--muted);}
  /* A LEFT RULE RATHER THAN A COLOURED FILL for the ones that name a problem:
     the page is read by an executive, and three red boxes reads as alarm. */
  .panel.warn{border-left:3px solid var(--border-strong);}

  /* LISTS NEED ROOM BETWEEN ITEMS, not just a bullet. Five tight lines read as
     one block of text and nobody scans them, which is the only reason to use a
     list on a page like this. */
  main ul:not(.cards):not(.nav-list),main ol{margin:14px 0 26px;padding-left:22px;}
  main ul:not(.cards) li,main ol li{margin:0 0 10px;line-height:1.55;}
  main ol li{padding-left:4px;}

  /* AIR AROUND A TABLE. .table-scroll already carries the horizontal scroll;
     this gives it vertical separation from the paragraph above and the caption
     below, which is what "space out the tables" asks for. */
  .table-scroll{margin:22px 0 10px;}
  .table-scroll + .caption{margin:0 0 34px;}

  /* AND BETWEEN SECTIONS. h2 was 36px above with no guarantee of space below
     the preceding block; a page of short sections needs the gap to be visible
     rather than implied. */
  main h2{margin:44px 0 14px;}
  main h2:first-of-type{margin-top:34px;}
  main p{margin:0 0 16px;}
  main .cta{margin-top:6px;}

  /* ------------------------------------------------------------------
     SCREEN MOCK (.screen). Added 29 Oct 2026 for the enterprise page.
     Peter: "visuals are 80% of the selling" — that page was 1,200 words of
     prose about a consolidated view and showed nobody what it looks like.

     DRAWN IN HTML, NOT A SCREENSHOT, on purpose. A PNG of a dashboard is
     fixed-width, illegible on a phone, invisible to search, carries no text
     to copy, and goes stale silently the next time the real screen changes.
     This mock is built from the same tokens as the rest of the site, so it
     inherits light and dark, and it reads as part of the page rather than
     as a pasted image.

     IT MIRRORS A REAL SCREEN. Every column here exists in
     desk/(seated)/admin/CompanyBoard.tsx — Building, Open, Next deadline,
     No owner, Overturned — and the figures row is that file's own four
     totals in the same order. If those diverge, this is the thing that
     lied, and verify.mjs checks the column names against nothing: it is a
     human's job to keep them in step, so the comment says so out loud. */
  .screen{margin:18px 0 10px;border:1px solid var(--border-strong);border-radius:14px;background:var(--surface);overflow:hidden;}
  .screen .chrome{display:flex;align-items:center;gap:7px;padding:10px 14px;border-bottom:1px solid var(--border);background:var(--surface-2);}
  .screen .chrome i{width:9px;height:9px;border-radius:50%;background:var(--border-strong);display:inline-block;}
  .screen .chrome span{margin-left:8px;font-family:'JetBrains Mono',monospace;font-size:0.72rem;color:var(--muted);}
  .screen .body{padding:16px 18px 18px;}
  .screen h4{margin:0;font-size:1.06rem;font-weight:700;color:var(--foreground);}
  .screen .who{margin:2px 0 0;font-size:0.82rem;color:var(--muted);}
  /* SIX SPACED CARDS, not four hairline-divided cells — Peter, 30 Oct 2026:
     "make a space between the top blocks / cards similar to Demo page", and
     "additional blocks (roll-up maybe) to make it six". The product's own
     facility board has used a six-column grid with a real gap since D79, so
     this matches the Desk rather than inventing a second card treatment.
     The old one-pixel gap over a border-coloured background reads as one block
     with dividers, which is what he was pointing at. */
  .screen .figs{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:14px 0 0;}
  @media (min-width:620px){ .screen .figs{grid-template-columns:repeat(3,1fr);} }
  @media (min-width:900px){ .screen .figs{grid-template-columns:repeat(6,1fr);} }
  .screen .fig{background:var(--surface);border:1px solid var(--border);border-radius:11px;padding:11px 13px;}
  /* THE CARD IS TINTED, NOT JUST THE NUMBER — the same vocabulary the product
     uses: a red-bordered card for what is already missed, amber for what needs
     doing, green ONLY where zero is the good news. A tile that is coloured
     whatever its value teaches a reader to stop looking at colour. */
  .screen .fig.urgent{border-color:rgba(192,57,43,0.55);background:rgba(192,57,43,0.05);}
  .screen .fig.warn{border-color:rgba(154,103,0,0.5);background:rgba(154,103,0,0.05);}
  .screen .fig.good{border-color:rgba(27,175,122,0.45);background:rgba(27,175,122,0.05);}
  .screen .fig u.good{color:#13865e;}
  @media (prefers-color-scheme: dark){
    .screen .fig.urgent{border-color:rgba(243,131,122,0.45);background:rgba(243,131,122,0.07);}
    .screen .fig.warn{border-color:rgba(227,179,65,0.4);background:rgba(227,179,65,0.07);}
    .screen .fig.good{border-color:rgba(73,211,163,0.4);background:rgba(73,211,163,0.07);}
    .screen .fig u.good{color:#49d3a3;}
  }
  /* Slightly tighter tracking than the other labels: at six across, "Lines of
     business" and "Due in 48 hours" both wrap, and the extra letter-spacing
     was buying nothing but a third line. */
  .screen .fig b{display:block;font-size:0.6rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--muted);line-height:1.25;}
  .screen .fig u{display:block;text-decoration:none;font-size:1.45rem;font-weight:700;font-variant-numeric:tabular-nums;margin-top:1px;color:var(--foreground);}
  .screen .fig u.hot{color:#c0392b;} .screen .fig u.warn{color:#9a6700;} .screen .fig u.none{color:var(--muted);font-size:1.02rem;font-weight:600;}
  @media (prefers-color-scheme: dark){ .screen .fig u.hot{color:#f3837a;} .screen .fig u.warn{color:#e3b341;} }
  .screen .fig i{display:block;font-style:normal;font-size:0.7rem;color:var(--muted);margin-top:1px;}
  .screen .filters{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:14px;}
  .screen .filters em{font-style:normal;min-width:4.4rem;font-size:0.62rem;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:var(--muted);}
  .screen .chip{padding:3px 10px;border-radius:999px;border:1px solid var(--border-strong);font-size:0.74rem;font-weight:600;color:var(--muted);background:var(--surface);}
  .screen .chip.on{border-color:transparent;background:var(--brand-600);color:#fff;}
  @media (prefers-color-scheme: dark){ .screen .chip.on{background:var(--brand-500);} }
  /* THE SEGMENT BAND IS THE WHOLE ARGUMENT OF THIS PAGE, so it gets the
     visual weight: a line of business, with ITS OWN free period beside it.
     That is Peter's decision of 29 Oct ("the 30 day free should be at the
     segment level not at the group level as they are 3 different business
     models") made visible, and it mirrors GroupSection, which puts a
     TrialTag next to each group heading. */
  .screen .seg{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin:22px 0 0;padding-top:14px;border-top:1px solid var(--border);}
  .screen .seg h5{margin:0;font-size:0.98rem;font-weight:700;color:var(--foreground);}
  .screen .tag{padding:3px 9px;border-radius:999px;font-size:0.71rem;font-weight:700;background:var(--surface-2);color:var(--muted);border:1px solid var(--border);}
  .screen .tag.live{background:rgba(27,175,122,0.12);color:#13865e;border-color:transparent;}
  @media (prefers-color-scheme: dark){ .screen .tag.live{background:rgba(27,175,122,0.16);color:#49d3a3;} }
  /* THE SUMMARY LINE PER LINE OF BUSINESS — the level between the company's
     six tiles and every building. At seven buildings the detail is readable;
     at forty it is not, and the executive this page is written for scrolls
     past the thing they came for. Every figure here is the sum of the rows
     beneath it, which is a property the real screen has too: totalsFor runs
     over one group's buildings instead of all of them. */
  /* A GRID, NOT A WRAPPING FLEX ROW. Seven items flexed left one of them
     stranded on a second line beside a wide gap, which reads as a mistake
     rather than as a layout. auto-fit distributes them evenly at any width and
     breaks to a tidy second row on a phone. */
  .screen .sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(4.6rem,1fr));gap:8px 14px;margin-top:10px;border:1px solid var(--border);border-radius:11px;background:var(--surface-2);padding:10px 14px;}
  /* A FIXED LABEL HEIGHT so the values line up. "Soonest deadline" wraps to
     two lines where the others take one, which dropped its number below the
     rest and made a tidy row look accidental. */
  .screen .sum b{display:block;min-height:2.1em;font-size:0.6rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--muted);line-height:1.25;}
  .screen .sum u{display:block;text-decoration:none;margin-top:1px;font-size:0.84rem;font-weight:700;font-variant-numeric:tabular-nums;color:var(--foreground);}
  .screen .sum u.dim{color:var(--muted);font-weight:600;}
  .screen .bucket{display:flex;justify-content:space-between;align-items:center;padding:6px 11px;background:var(--surface-2);font-size:0.65rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--muted);}
  .screen .bucket b{font-weight:600;text-transform:none;letter-spacing:0;}
  .screen .box{margin-top:10px;border:1px solid var(--border);border-radius:11px;overflow:hidden;}
  .screen table{border-collapse:collapse;width:100%;min-width:560px;font-size:0.84rem;}
  .screen thead th{text-align:left;padding:7px 11px;background:var(--surface);font-size:0.65rem;letter-spacing:0.06em;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--border);border-top:1px solid var(--border);}
  .screen thead th.r,.screen tbody td.r{text-align:right;font-variant-numeric:tabular-nums;}
  .screen tbody td{padding:9px 11px;border-bottom:1px solid var(--border);color:var(--foreground);}
  .screen tbody tr:last-child td{border-bottom:none;}
  .screen tbody td.name{font-weight:600;white-space:nowrap;}
  .screen .pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:700;font-variant-numeric:tabular-nums;}
  /* TWO STATES ONLY, because the real screen has two. The Deadline helper in
     CompanyBoard.tsx renders a red pill at 48 hours or less (and for an
     overdue one) and plain muted text beyond it — there is no amber middle
     tier. An invented third colour would be a promise of a distinction the
     product does not draw. */
  .screen .pill.hot{background:rgba(192,57,43,0.11);color:#c0392b;}
  @media (prefers-color-scheme: dark){ .screen .pill.hot{background:rgba(243,131,122,0.14);color:#f3837a;} }
  .screen .calm{color:var(--muted);}
  .screen td .dash{color:var(--muted);}
  .screen .caption{margin:12px 0 0;font-size:0.78rem;color:var(--muted);font-style:italic;}
  main.wrap ul{margin:12px 0 16px;padding-left:22px;color:var(--muted);}
  main.wrap ul li{margin-bottom:7px;}
  main.wrap ul li strong{color:var(--foreground);}
  h3{margin:22px 0 6px;font-size:1.02rem;}
  p.sources{font-size:0.8rem;color:var(--muted);font-style:italic;margin-top:18px;}
  footer{border-top:1px solid var(--border);padding:32px 0;font-size:0.85rem;color:var(--muted);}
  footer .wrap{display:flex;flex-direction:column;gap:6px;}
  footer a{color:var(--muted);}
  footer a:hover{color:var(--brand-600);}
  @media (prefers-color-scheme: dark){ footer a:hover{color:var(--brand-400);} }
  footer .links{margin-top:6px;}
  footer .links a{margin-right:16px;}
  footer .app-line{font-weight:600;color:var(--foreground);}
  footer .coming{margin-top:10px;font-size:0.8rem;font-style:italic;}
`;

// currentLineId: which line-switch entry (if any) is active. currentSharedId:
// which of press/resources/brand (if any) is active. Both are null on the
// root and on a plain audience page (whose own eyebrow, not the header,
// says which line it belongs to).
// Sep 30, 2026 — the outbound product link is per LINE, not global.
// It was hardcoded to casewhy.com on every page, so an advocate reading
// /appeals/* was offered the USCIS tracker as "the product" — the wrong
// one for their line. Each line now names its own: USCIS keeps
// casewhy.com; Appeals points at the new /desk landing page, which is the
// professional front door this hub's appeals pages are selling. Pages
// that span both lines (the hub home, /press, /resources, /brand) keep
// casewhy.com as the neutral default.
const DEFAULT_SITE_LINK = { href: "https://www.casewhy.com", label: "casewhy.com" };

function header(currentLineId, currentSharedId, siteLinkOverride, currentPath) {
  // PER-PAGE OVERRIDE, 15 Oct 2026, Peter: the families page showed the Desk
  // link at the top and he asked for the right one instead.
  //
  // The rule above is per LINE and its own comment says why: the Desk is "the
  // professional front door this hub's appeals pages are selling". That was
  // written on 30 Sep, when every appeals page sold to professionals. The
  // families page was added afterwards and inherited a header built for a
  // different audience — it is the hub's only consumer page, which is exactly
  // why it is the only one where that link is wrong. A family clicking the one
  // outbound app link in the header landed on the professional sign-in.
  //
  // Per-page rather than per-line because the line is still overwhelmingly
  // professional: twelve of its thirteen pages want the Desk.
  const siteLink = siteLinkOverride ?? lines.find((l) => l.id === currentLineId)?.siteLink ?? DEFAULT_SITE_LINK;
  // PRIMARY NAV REPLACES line-switch/sharedLinks, G-H1 (Dec 2026). Peter,
  // choosing the new IA over "keep everything in the header": "Products /
  // Individuals / Organizations / Partners / Resources" in the header;
  // About/Contact/Press/Brand/Privacy/Terms move to the footer only. The old
  // line-switch (direct uscis/appeals links) is gone from the GLOBAL nav —
  // redirect-map.csv says so explicitly for /uscis ("no USCIS nav label,
  // retain route") — but each line's own sub-pages are still reachable from
  // cards on that line's own home page (linePage()'s audience grid), so
  // nothing is orphaned by removing the shortcut.
  const primaryNavLinks = primaryNav
    .map(
      (n) =>
        `        <a href="${ORIGIN}${n.path}"${n.path === currentPath ? ' aria-current="page"' : ""}>${n.navLabel}</a>`
    )
    .join("\n");
  return `<header>
  <div class="wrap">
    <a class="logo" href="${ORIGIN}/">
      <img src="/brand/mark.svg" alt="">
      <span class="lockup">
        <span class="name">Case<span>Why</span> Hub</span>
      </span>
    </a>
    <nav class="main">
      <span class="line-switch">
${primaryNavLinks}
      </span>
      ${currentLineId === "appeals"
        ? `<a class="site-link" href="https://appeals.casewhy.com/pricing?utm_source=hub&utm_medium=nav" target="_blank" rel="noopener noreferrer">Appeals pricing ↗</a>`
        : ""
      }
    </nav>
  </div>
</header>`;
}

function footer() {
  return `<footer>
  <div class="wrap">
    <p class="app-line">CaseWhy Immigration: <a href="https://www.casewhy.com?utm_source=hub&utm_medium=footer">casewhy.com</a> · CaseWhy Appeals: <a href="https://appeals.casewhy.com?utm_source=hub&utm_medium=footer" target="_blank" rel="noopener noreferrer">appeals.casewhy.com</a> · CaseWhy Disability: <a href="https://disability.casewhy.com?utm_source=hub&utm_medium=footer" target="_blank" rel="noopener noreferrer">disability.casewhy.com</a> · CaseWhy Benefits: <a href="https://benefits.casewhy.com?utm_source=hub&utm_medium=footer" target="_blank" rel="noopener noreferrer">benefits.casewhy.com</a></p>
    <p class="app-line">Appeals Desk: <a href="https://appeals.casewhy.com/desk?utm_source=hub&utm_medium=footer" target="_blank" rel="noopener noreferrer">appeals.casewhy.com/desk</a> · USCIS help: <a href="https://app.casewhy.com/get-help?utm_source=hub&utm_medium=footer">app.casewhy.com/get-help</a> · Appeals help: <a href="mailto:appeals-help@casewhy.com">appeals-help@casewhy.com</a></p>
    <p>CaseWhy LLC, 7901 4th St N, Ste 300, St. Petersburg, FL 33702, US</p>
    <div class="links">
      <!-- FOOTER SHAPE, G-H1 (Dec 2026) — Peter's own approved preview:
           "About · Contact · Press · Brand · Privacy · Terms". Resources
           moved to the primary nav (header()) so it isn't repeated here. -->
      <a href="${ORIGIN}/individuals">Individuals</a>
      <a href="${ORIGIN}/organizations">Organizations</a>
      <a href="${ORIGIN}/partners">Partners</a>
      <a href="${ORIGIN}/resources">Resources</a>
      <a href="${ORIGIN}/about">About</a>
      <a href="${ORIGIN}/contact">Contact</a>
      <a href="${ORIGIN}/press">Press</a>
      <a href="${ORIGIN}/brand">Brand</a>
      <!-- THE DOCUMENTS THEMSELVES, not only an address to write to. Until 30
           Oct 2026 this footer offered privacy@ and terms@ and nothing to read:
           a visitor who wanted to know the terms got a mailbox.
           G-H1 (Dec 2026): these now point at the Hub's OWN /privacy and
           /terms (deliberately thin — see hub-privacy.html/hub-terms.html),
           which in turn link out to each of the four products' own policy.
           Linking a single product's policy here (as this footer did before,
           pointing only at appeals.casewhy.com) was already wrong once four
           products exist — a visitor reading the Hub's own terms should not
           land on just one product's. -->
      <a href="${ORIGIN}/terms">Terms of Service</a>
      <a href="${ORIGIN}/privacy">Privacy Policy</a>
      <a href="mailto:privacy@casewhy.com">privacy@casewhy.com</a>
      <a href="mailto:terms@casewhy.com">terms@casewhy.com</a>
    </div>
    <p class="coming">Coming: creators, libraries, Español.</p>
    <p class="disclaimer" style="font-size:0.78rem;margin-top:12px;">CaseWhy uses Google Analytics for aggregate usage measurement. We do not sell personal information. <a href="#" id="cw-optout-btn" onclick="cwOptOut();return false;" style="color:inherit;text-decoration:underline;font-weight:600;">Do not sell or share my personal information</a> <span id="cw-optout-status" aria-live="polite"></span></p>
  </div>
</footer>`;
}

const COPY_SCRIPT = `<script>
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      navigator.clipboard.writeText(target.value).then(() => {
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = original; }, 1800);
      });
    });
  });
</script>`;

// FORWARD THE ARRIVING CAMPAIGN'S UTM TAGS — forward-utm
//
// Every onward link on this site hardcodes utm_source=hub. That is right for a
// visitor who found the hub on their own, and wrong for one who arrived from a
// tagged campaign: appeals.casewhy.com would record "hub" and the campaign
// would be indistinguishable from organic traffic. This site is static and
// records nothing itself, so the tags have to survive the hop or they are lost
// entirely.
//
// Arrived with no utm_source -> nothing changes, "hub" stands.
//
// LIVES HERE, IN THE GENERATOR, and that is the whole point. It was first
// added Oct 2 by hand-editing all 24 built pages, which is the same mistake
// the Sep 30 note above the diagram styles records: the next `node
// scripts/generate.mjs` would have silently deleted it from every page, and
// the campaign's attribution with it. Anything that belongs on every page
// belongs in this file.
// ---- REPORTING A PER-RECIPIENT CLICK, Oct 13 2026 -------------------
//
// Peter, asked directly tonight whether to wire this before the Oct 14 letters:
// **"Yes"**.
//
// WHAT THE PROBLEM WAS. Every SNF letter's main call to action lands on this
// site carrying `?rc=<signed token>`, one per recipient. Two of the three coded
// links in each letter point here. Measured on the staged Oct 14 letters: 50 of
// 75 coded links land on this site and 25 go straight to the app.
//
// The app already reads `rc`, verifies the signature and records the click —
// `src/middleware.ts` does it for any page request. **This site did not, and
// could not: it is static and records nothing itself.** So the code arrived
// intact and was dropped on the floor, and the main call to action was
// unmeasurable while the demo link was measurable.
//
// WHY THIS REUSES THE APP'S RECORDER INSTEAD OF ADDING ONE. The project
// manager's warning was the right one: a second recorder would be worse than
// none, because two of them double-count and the error is in the flattering
// direction. So this writes nothing and knows nothing about facilities — it
// asks the APP to record, by making one request the app's existing middleware
// already understands. There is exactly one recorder and it is the one that was
// already there.
//
// WHY THE REQUEST GOES TO "/" AND NOT A PURPOSE-BUILT ENDPOINT. The app's
// middleware matcher deliberately skips `/api/*` and anything with a file
// extension, so a `/api/...` call or a `.gif` pixel would never reach the code
// that records. A bare page path does. "/" costs one static page render we throw
// away, needs no change to the app at all, and is therefore the version that
// could ship the same evening it was asked for.
//
// WHAT IT DELIBERATELY DOES NOT DO — and this was a real decision, not an
// omission. `rc` is NOT added to FORWARD_UTM_SCRIPT's key list above. Copying
// the arriving code onto this page's own onward links would attribute a click
// on the DEMO button to the right person under the wrong label: the token in
// the URL is signed for the `snf` context, so a demo click would be recorded as
// a main-link click. The letter's own demo link already carries its own
// correctly-signed code, so demo clicks from the letter are already right.
// Right person, wrong label is worse than one fewer data point.
//
// FAILURE IS SILENT ON PURPOSE. A measurement must never break the page a
// stranger is reading. Everything is inside one try/catch, there is no await,
// and nothing is rendered from the result.
const REPORT_CLICK_SCRIPT = `<script>
  (function () {
    try {
      var rc = new URLSearchParams(location.search).get('rc');
      if (!rc) return;
      fetch('https://appeals.casewhy.com/?rc=' + encodeURIComponent(rc), {
        mode: 'no-cors',
        credentials: 'omit',
        keepalive: true
      });
    } catch (e) { /* a measurement never breaks the page */ }
  })();
</script>`;

// FORWARD THE UTM TAGS *AND THE CLICK CODE*. Peter, 6 Nov 2026: "do the hub
// demo button code pass-through".
//
// THE GAP THIS CLOSES, measured. 31 of 68 demo-button landings had no facility
// attached, and 9 of those arrived tagged `snf / email` — a letter click that
// reached the hub and then lost its identity. The cause is on this page: the
// reader arrives at `/appeals/facilities/skilled-nursing?...&rc=<code>`,
// because the short link forwards the code, and then clicks "Open the demo",
// whose href is authored as a plain `appeals.casewhy.com/desk/demo?utm_...`
// with no code in it. The identity was in the address bar and went no further.
//
// TWO THINGS WERE WRONG HERE, not one:
//   * `rc` was never in the forwarded list at all, and
//   * the whole function RETURNED EARLY unless `utm_source` was present, so a
//     visitor carrying only a code got nothing forwarded even once `rc` was
//     added.
//
// THE QUERY FORM IS USED DELIBERATELY, not the path form the letters now use.
// The path form exists because a mail gateway rewrites query strings — and a
// gateway only ever touches the LETTER. By the time somebody clicks a link on
// this page they are in a browser, where `?rc=` is safe. It is also universal:
// measured against production, `/enterprise/c/<code>` is a 404 because that
// route is a redirect, so appending a path segment to every outgoing link would
// have broken one of them.
//
// AND THE TILDE IS CONVERTED BACK. The path form substitutes `~` for the `.`
// that separates payload from signature, and the hub's own
// `/snf/:campaign/c/:code` redirect passes the value through verbatim — a
// Vercel redirect cannot transform it. So a reader arriving that way has a
// tilde-form `rc` in the address bar, which the appeals app's `?rc=` reader
// cannot verify. Converting here is the only place it can happen.
//
// A LINK THAT ALREADY CARRIES A CODE IS LEFT ALONE. Some hrefs are authored
// with their own, and overwriting one would re-attribute a click to whoever
// happened to be visiting.
const FORWARD_UTM_SCRIPT = `<script>
  (function () {
    var incoming = new URLSearchParams(location.search);
    var rc = incoming.get('rc');
    if (rc) rc = rc.replace(/~/g, '.');
    if (!incoming.get('utm_source') && !rc) return;
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    document.querySelectorAll('a[href*="appeals.casewhy.com"]').forEach(function (a) {
      try {
        var u = new URL(a.href);
        keys.forEach(function (k) { var v = incoming.get(k); if (v) u.searchParams.set(k, v); });
        if (rc && !u.searchParams.get('rc')) u.searchParams.set('rc', rc);
        a.href = u.toString();
      } catch (e) { /* a malformed href stays exactly as authored */ }
    });
  })();
</script>`;

const GA4_SCRIPT = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-H75Q740NR1"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  // CCPA opt-out posture: default granted (US audience, opt-out model).
  // Consent denial leaves links functional and tracking disabled where required.
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted'
  });
  // Apply prior opt-out if present.
  try {
    if (localStorage.getItem('cw_opt_out') === '1') {
      gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
  } catch (e) { /* noop */ }
  gtag('config', 'G-H75Q740NR1', { anonymize_ip: true });

  // First-touch UTM attribution (AC12 gap #3): capture inbound campaign
  // params on the landing page and persist for the session so multi-page
  // journeys (home -> product page -> outbound CTA) keep the original
  // attribution. First-touch wins: never overwrite an existing session value.
  (function () {
    try {
      var incoming = new URLSearchParams(location.search);
      var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
      var hasAny = keys.some(function (k) { return incoming.get(k); });
      if (hasAny) {
        var stored = {};
        try { stored = JSON.parse(sessionStorage.getItem('cw_utm') || '{}') || {}; } catch (e) { stored = {}; }
        var merged = Object.assign({}, stored);
        keys.forEach(function (k) {
          var v = incoming.get(k);
          if (v && !merged[k]) merged[k] = v; // first-touch: don't overwrite
        });
        sessionStorage.setItem('cw_utm', JSON.stringify(merged));
      }
    } catch (e) { /* storage may be unavailable; attribution is best-effort */ }
  })();

  function cwGetUtm() {
    try {
      var stored = JSON.parse(sessionStorage.getItem('cw_utm') || '{}') || {};
      var out = {};
      // map to spec field names
      if (stored.utm_source) out.source = stored.utm_source;
      if (stored.utm_medium) out.medium = stored.utm_medium;
      if (stored.utm_campaign) out.campaign = stored.utm_campaign;
      if (stored.utm_content) out.content = stored.utm_content;
      return out;
    } catch (e) { return {}; }
  }

  var TRACK_ALLOWLIST = ['page_key','audience','source','medium','campaign','content','product','cta_id','placement','destination_host','org_type','channel'];
  window.trackEvent = function (name, params) {
    try {
      // Merge first-touch UTM attribution (AC12 gap #3) without overwriting
      // anything the caller set explicitly.
      var merged = Object.assign({}, cwGetUtm(), params || {});
      var clean = {};
      if (merged) {
        for (var k in merged) {
          if (Object.prototype.hasOwnProperty.call(merged, k) && TRACK_ALLOWLIST.indexOf(k) !== -1) {
            var v = merged[k];
            if (typeof v === 'string') clean[k] = v.slice(0, 120);
            else if (typeof v === 'number' || typeof v === 'boolean') clean[k] = v;
          }
        }
      }
      if (typeof gtag === 'function') gtag('event', name, clean);
    } catch (e) { /* measurement never breaks the page */ }
  };

  window.cwOptOut = function () {
    try {
      localStorage.setItem('cw_opt_out', '1');
      gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      var el = document.getElementById('cw-optout-status');
      if (el) el.textContent = 'You have opted out of analytics. Links remain fully functional.';
      var btn = document.getElementById('cw-optout-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'Opted out'; }
    } catch (e) { /* noop */ }
  };

  (function () {
    try { window.trackEvent('hub_page_view', { page_key: location.pathname || '/', audience: 'public' }); }
    catch (e) { /* noop */ }
  })();

  document.addEventListener('click', function (ev) {
    try {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-cta-id]') : null;
      if (!el) return;
      var evt = el.getAttribute('data-event-type') || 'hub_product_click';
      var params = { cta_id: el.getAttribute('data-cta-id') };
      var p = el.getAttribute('data-product'); if (p) params.product = p;
      var pl = el.getAttribute('data-placement'); if (pl) params.placement = pl;
      var dh = el.getAttribute('data-destination-host'); if (dh) params.destination_host = dh;
      var aud = el.getAttribute('data-audience'); if (aud) params.audience = aud;
      window.trackEvent(evt, params);
    } catch (e) { /* noop */ }
  }, true);
</script>`;

// ---- the facility privacy section, one source for three pages ---------
//
// Five sentences, approved by Peter on Oct 4 2026 (SYNC_0112). Four are word
// for word as Code drafted them in SYNC_0067 §6; sentence 2 is his own edit,
// and the reason for it is the reason this block is shared rather than written
// into each page: his words were "'Resident' and 'room' fit skilled nursing but
// not home health or hospice", so "a resident's name" became "a client's name"
// and "a room or file number" became "your own room, file or client number".
// Three copies of that sentence is three chances for one of them to keep saying
// "resident".
//
// EVERY SENTENCE IS VERIFIED AGAINST THE APPEALS REPO, not against the draft it
// came from (SYNC_0112 §3.1 asked for exactly this):
//   1. notices are read once then deleted — read-and-delete, Oct 1
//   2. desk_clients has NO name column at all: id, orgId, label, reference,
//      tags, deepLinkOverride, createdBySeatId. The Label field's own helper
//      says "Free text, never a real name", and the case board's footer says
//      "No client names are stored here — your reference and tags are how you
//      find a case."
//   3. loadAccessibleCase() grants the creator or a seat at the organization
//      owning the case's deskClientId, and nobody else
//   4. the wording matches the Terms addendum Peter approved Oct 1 and is NOT
//      to be edited here (SYNC_0112 §3.5)
//   5. closing an organization cascades
//
// NOT PUBLISHED ON appeals.casewhy.com. Its advocate How-To already carries an
// equivalent section ("Records, exports, and privacy") in advocate language, and
// the FAQ's business-associate answer points at it. Publishing these five there
// too would make two statements of one policy that can drift — which is exactly
// how that page came to claim "Access pauses" and a family "shared view" that
// never existed. One statement per audience.
const facilityPrivacySentences = [
  ["We don’t keep the notice you upload.", "The file is read once to pull out what the appeal needs (dates, notice type, the denial reason) and then deleted. We keep the extracted details, not the document."],
  ["We don’t ask for a client’s name.", "A case is found by your own room, file or client number and the tags you give it. There is no name field."],
  ["Your staff see your organization’s cases, and nothing else.", "Every seat is scoped to one organization."],
  ["No patient data in Stages 1–3.", "The free deadline checker, appeal request, and facility profile use building-level details only — no patient names, no medical records, no PHI. No HIPAA business associate agreement (BAA) is needed for these stages."],
  ["Stage 5 Case Management requires a BAA.", "Once you move to paid case management — case records, letters, reminders, audit trail — patient data is involved and a business associate agreement is required before enrollment."],
  ["Closing your organization deletes everything under it, immediately.", "Export first if you want a copy."],
];

const facilityPrivacyHtml = `  <h2>What we store, and what we don’t</h2>
  <ul class="checklist">
${facilityPrivacySentences.map(([lead, rest]) => `    <li><strong>${lead}</strong> ${rest}</li>`).join("\n")}
  </ul>`;

// ---- pricing, rendered from scripts/pricing.json ----------------------
//
// Sep 30, 2026. The hub was advertising a WITHDRAWN offer — "twenty free
// seats through February 28, 2027… then $99 a month, unlimited cases" —
// across five appeals pages, weeks after Peter removed the founding pilot
// and the seat cap outright. The appeals repo has a guard test that
// refuses to let that copy come back; it cannot see this repo, so the
// promise stayed live on the public web here.
//
// Hand-typed prices in five files is how that happens. So pricing.json is
// EXPORTED from the appeals repo's own src/lib/desk/pricing.ts — the same
// module that meters and bills — and pages carry a {{PRICING:<lane>}}
// placeholder instead of numbers. Re-export and re-run this script after
// any pricing change; verify.mjs fails if a page states a number that
// isn't in the JSON.
const pricing = JSON.parse(readFileSync(join(__dirname, "pricing.json"), "utf8"));

// THE FIVE ENGAGEMENT STAGES, GENERATED IN THE APPEALS REPO LIKE EVERY OTHER
// PRICE HERE.
//
// Peter, 13 Nov 2026: the five stages live in src/lib/desk/engagement-stages.ts
// in the appeals repo, and this hub had no page for them. Now they are
// exported here the same way pricing.json is: built from the source of truth,
// not hand-typed, so they cannot drift.
const stages = JSON.parse(readFileSync(join(__dirname, "stages.json"), "utf8")).stages;

// THE FAMILY PRICES, GENERATED IN THE APPEALS REPO LIKE EVERY OTHER PRICE HERE.
//
// Peter, 6 Nov 2026: *"famil pricing not updated on the hub"*. The families
// page carried SIX HAND-TYPED PRICES, so when the appeals packs moved on 5 Nov
// ($49 -> $39, $39 -> $29) this page kept publishing the old ones.
//
// The export existed the whole time. `export-families-pricing.ts` has been
// writing a file since 14 October with a header reading "GENERATED — do not
// edit by hand", and its own comment records why it stopped there: the decision
// about which repository it landed in was somebody else's and the hub was
// inside a freeze that day. Nobody ever made the decision, so a generator
// produced an artefact no page read while the page typed its own numbers. A
// producer with no consumer reads as finished.
const familiesPricing = JSON.parse(readFileSync(join(__dirname, "families-pricing.json"), "utf8"));
const familyPriceBySlug = new Map(familiesPricing.coverageTypes.map((c) => [c.slug, c]));

const LANE_LABELS = {
  advocate: { unit: "per seat", noun: "advocate, care-manager and attorney seats" },
  "facility:snf": { unit: "per site", noun: "skilled nursing facilities" },
  "facility:home_health": { unit: "per site", noun: "home health agencies" },
  "facility:hospice": { unit: "per site", noun: "hospices" },
};

/** "$19 a case for the first 8 each month, $15 for 9-25, then $12." */
function ladderProse(tiers) {
  const parts = [];
  let from = 1;
  tiers.forEach((t, i) => {
    const last = i === tiers.length - 1;
    if (last || t.upTo === null) parts.push(`then $${t.perCaseUsd}`);
    else if (i === 0) parts.push(`$${t.perCaseUsd} a case for the first ${t.upTo} each month`);
    else parts.push(`$${t.perCaseUsd} for ${from}-${t.upTo}`);
    from = (t.upTo ?? from) + 1;
  });
  return parts.join(", ") + ".";
}

function planCard(plan, unit) {
  const price = plan.monthlyUsd === 0 ? `$0 / month ${unit}` : `$${plan.monthlyUsd} / month ${unit}`;
  const detail =
    plan.monthlyUsd === 0
      ? `No monthly fee, no commitment. ${ladderProse(plan.tiers)}`
      : plan.unlimited
      // A FLAT SITE LICENSE. `includedCases` is 0 for one of these, which is
      // the absence of a cap rather than a cap of nothing — rendering the
      // number would say "0 cases included each month, then $0 a case."
      // Appeals' own pricing.ts gained `unlimited` on 28 Oct 2026 when Peter
      // removed the SNF cap, and it travels through pricing.json to here.
      // WHAT AN UNLIMITED PLAN IS NOW, AND IT IS NOT A HEADLINE. Peter, 6 Nov
      // 2026, pointing at the SNF card: *"also this is dated: Standard / $499 /
      // month per site / Every case included, whatever the volume."*
      //
      // The sentence was true and had stopped being the useful thing to say.
      // Since the per-case change this plan is a CEILING, not an offer: a
      // single building only reaches it above about 28 cases a month, which
      // under 2% of real buildings could ever do, and a portfolio pays per
      // pooled case and is merely capped here. Presented as a plan on equal
      // footing with the others it invited the arithmetic that was losing us
      // the reader — $499 against ten cases is $50 a case.
      //
      // So it says what it is FOR. The figure is unchanged; what changed is
      // that the card no longer implies anybody should pick it first.
      ? "Every case included, whatever the volume — a ceiling for a very busy building, not the usual choice."
      // THE FIRST PAID BAND, NOT THE LAST — and this understated the price
      // until 5 Nov 2026.
      //
      // `tiers[tiers.length - 1]` was right while a Growth plan had exactly one
      // overage band. SNF's new $99 rung mirrors the Volume ladder so that
      // pay-as-you-go can never overtake it, which gives it THREE bands above
      // the included five ($25 to 25 cases, $20 to 60, $16 beyond). The last
      // one is the deepest-volume rate, so the page rendered "then $16 a case"
      // for a customer whose sixth case costs $25.
      //
      // The first paid band is the rate the next case actually costs, which is
      // the only one a reader can act on. The full ladder is on the pricing
      // page; this is the one-line summary.
      : `${plan.includedCases} cases included each month, then $${
          (plan.tiers.find((t) => t.perCaseUsd > 0) ?? plan.tiers[plan.tiers.length - 1]).perCaseUsd
        } a case.`;
  return `    <div class="tier">
      <h3>${plan.label}</h3>
      <p class="price">${price}</p>
      <p>${detail}</p>
    </div>`;
}

function pricingHtml(lane) {
  const plans = pricing.lanes[lane];
  if (!plans) throw new Error(`[generate] unknown pricing lane "${lane}" — check scripts/pricing.json`);
  const { unit } = LANE_LABELS[lane];
  const cards = plans.map((p) => planCard(p, unit)).join("\n");
  // THE TRAILING SENTENCE DEPENDS ON WHETHER A MONTHLY PLAN EXISTS TO MOVE TO.
  //
  // Found by the Oct 2 site audit: the hospice page spent a whole section
  // explaining, deliberately, that there is NO monthly plan for hospice — and
  // then this shared sentence promised "you can move to a monthly plan whenever
  // your volume makes it cheaper" directly underneath it. Copy-pasted from the
  // lanes that do have Standard/Growth tiers.
  //
  // Keyed off the DATA (does this lane have a plan with a monthly fee?) rather
  // than special-cased to hospice, so any future single-plan lane is correct the
  // day it is added instead of inheriting the same contradiction.
  const hasMonthlyPlan = plans.some((p) => p.monthlyUsd > 0);

  // THE FREE-PERIOD SENTENCE IS APPEALS' WORDS, NOT OURS.
  //
  // It arrives in pricing.json from `freePeriodSentence()` over there, and the
  // hub prints it verbatim. This file used to write its own — "Your first
  // ${n} cases are free, whichever plan you're on" — around a number it
  // interpolated from the same file. So the NUMBER tracked the product and the
  // PROSE did not, which is the worst of both: it stayed grammatical while
  // becoming false.
  //
  // Measured 29 Oct 2026: the three free cases were replaced by thirty free
  // days on the 28th, the exporter was still sending the raw constant, and
  // /appeals/facilities/skilled-nursing/ was telling facilities "Your first 3
  // cases are free" a day later. Peter read it on the live page: *"this does
  // not read right in that spot ... confusing!"*
  //
  // AND IT CARRIES THE CLOCK SENTENCE WITH IT, because on this page the offer
  // is the reason to act today: the thirty days start at the first letter, so
  // an account opened now and first used in March still gets all thirty.
  // Without it a time box reads as a deadline to open an account, which is the
  // opposite of the intent.
  const freePeriod = `<strong>${pricing.freePeriodSentence}</strong> ${pricing.freePeriodStartsWhenYouUseIt}`;

  // AFTER THAT — and only this half is lane-specific. It describes which plan
  // a new customer lands on, which is a fact about the TIERS above, so it is
  // keyed off the data (does this lane have a plan with a monthly fee?) rather
  // than special-cased to hospice. Found by the Oct 2 audit: the hospice page
  // spent a section explaining there is no monthly plan and then promised one
  // directly underneath.
  const trial = hasMonthlyPlan
    ? `  <p class="trial-note">${freePeriod} After that, new ${LANE_LABELS[lane].noun} stay on ${plans[0].label} — there is no plan to pick up front, and you can move to a monthly plan whenever your volume makes it cheaper.</p>`
    : `  <p class="trial-note">${freePeriod} After that, every ${LANE_LABELS[lane].noun.replace(/s$/, "")} runs on the same ${plans[0].label} pricing above — there is no monthly plan to switch to (see why, above).</p>`;

  // THE SIX MECHANICAL CLAIMS — added 19 Nov 2026, Peter's instruction, right
  // below the trial note. Read from pricing.json's own `mechanicalClaims`,
  // exported from the SAME appeals-repo module
  // (src/lib/outreach/mechanical-claims.ts) the app's own /pricing page reads
  // for the identical six, below its Stages table — one source, two renders,
  // never a third copy typed here. Comments are allowed in this generator
  // (see the note above `function stripComments`); they are stripped from
  // every built page before it is written.
  //
  // FACILITY LANES ONLY — `pricingHtml` also renders for `advocate`
  // (appeals-advocates.html, appeals-care-managers.html), and claim 4 of the
  // six says "every case YOUR FACILITY has open", which is simply wrong for
  // an independent advocate. Gated on `unit`, the same data already used two
  // lines up to decide the trailing trial sentence, rather than a second
  // lane-name check that could disagree with it.
  const mechanicalClaims = unit === "per site" && Array.isArray(pricing.mechanicalClaims) && pricing.mechanicalClaims.length > 0
    ? `  <ul class="checklist">\n${pricing.mechanicalClaims.map((c) => `    <li>${c}</li>`).join("\n")}\n  </ul>`
    : "";
  // AND THE FULL LADDER, WHICH LIVES IN ONE PLACE AND IS NOT HERE.
  //
  // Peter, 13 Nov 2026: *"the pricing link should be it's own url accesable
  // from anywhere and should be the single version of the truth"*. That page is
  // appeals.casewhy.com/pricing, built 13 Nov: five tabs, every band of every
  // plan, and the only full price table anywhere in the product.
  //
  // THE HUB KEEPS ITS CARDS AND GAINS A LINK. The cards are a landing-page
  // summary — one line a cold reader can act on — and they are already
  // generated from the same `pricing.json` this file reads, with verify.mjs
  // failing on any number not in it. So they cannot contradict the pricing
  // page; they are simply shorter than it. What the hub must NOT grow is a
  // second full table, which is the thing that drifts.
  //
  // THE SLUG IS READ, NOT TYPED. It arrives in pricing.json from the appeals
  // repo's own lane list, because a mistyped slug fails SILENTLY — the page
  // loads and shows the wrong lane, which no check here would catch.
  const slug = pricing.laneSlugs?.[lane];
  if (!slug) throw new Error(`[generate] no pricing-page slug for lane "${lane}" — re-run export-desk-pricing.ts in the appeals repo`);
  const fullTable = `  <p class="tiers-more"><a href="https://appeals.casewhy.com/pricing?lane=${slug}&amp;utm_source=hub&amp;utm_medium=pricing" target="_blank" rel="noopener noreferrer">See every plan and every band</a> — the full table, on one page.</p>`;

  // AND THE LADDER, NAMED — 13 Nov 2026. Peter asked whether the roadmap could
  // be reached from the hub and it could not: every link here pointed at a
  // priced lane, so the five stages were two clicks away and mentioned
  // nowhere on this site.
  //
  // A SEPARATE LINE FROM THE ONE ABOVE, because they answer different
  // questions. The price link answers "what does it cost"; this answers "what
  // am I committing to" — and the row that makes it worth reading is the one a
  // price table has no column for: what we keep at each stage. For a facility
  // weighing a compliance review before a purchase order, that is the question
  // underneath the price.
  const ladder = `  <p class="tiers-more"><a href="https://appeals.casewhy.com/pricing?lane=how-it-works&amp;utm_source=hub&amp;utm_medium=pricing" target="_blank" rel="noopener noreferrer">The five stages, start to finish</a> — what you give us, what you get back, what we keep and what it costs at each step.</p>`;

  return `  <div class="tiers">\n${cards}\n  </div>\n${trial}\n${mechanicalClaims}\n${fullTable}\n${ladder}`;
}

// OPEN GRAPH AND TWITTER CARD TAGS — on every page, from the generator.
//
// Without these, a hub link pasted into Slack, LinkedIn, iMessage or an email
// client previews as a bare URL. That matters most for exactly the pages the
// October campaign points at.
//
// LIVES HERE FOR THE SAME REASON AS FORWARD_UTM_SCRIPT. These tags were lost
// in the /uscis + /appeals restructure and restored Oct 2 by hand-editing all
// 24 built pages. The source was never touched, so the next regeneration
// would have deleted them again and nobody would have noticed until a link
// previewed bare somewhere public. Third instance of the same mistake on this
// site; the diagram-styles note from Sep 30 was the first.
//
// og:image defaults to the site card and is overridden per page by an
// `ogImage` entry in pages.json — a page with its own screenshot should
// preview with it.
// ---------------------------------------------------------------------------
// EVERY INTERNAL LINK IS A FULL LINK. Peter, 1 Nov 2026: *"i said before a rule
// links must be the full link"* — a rule he had given before and I had not
// written down anywhere, which is why it had to be given twice.
//
// WHY IT MATTERS HERE MORE THAN ON MOST SITES: these pages are the destination
// of cold outreach. A reader forwards one to a colleague, pastes it into a
// procurement email, or saves it — and a relative href survives none of that
// once the HTML leaves the browser. The canonical, the og:url and the sitemap
// were already absolute; the links a human clicks were not.
//
// One constant, so the day the domain changes there is one place to change.
const ORIGIN = "https://casewhyhub.com";

const DEFAULT_OG = { url: "https://casewhyhub.com/og-default.png", width: 1200, height: 630 };

/** Attribute-safe. The titles in pages.json contain "&" ("Patient Advocates &
 *  Aging Life Care Managers"), and a bare ampersand inside an attribute is
 *  invalid HTML even where parsers forgive it. The Oct 2 hand-written tags
 *  wrote "&amp;", so escaping here also keeps the regenerated output
 *  byte-identical to what was verified live rather than quietly changing 8
 *  pages. (`<title>` has always emitted a raw "&"; left alone — not a
 *  regression either way, and not this change's business.) */
function escAttr(v) {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function socialMeta({ path, titleTag, description, ogImage }) {
  const img = ogImage ?? DEFAULT_OG;
  titleTag = escAttr(titleTag);
  description = escAttr(description);
  return [
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${titleTag}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="https://casewhyhub.com${path}">`,
    `<meta property="og:site_name" content="CaseWhy Hub">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:image" content="${img.url}">`,
    `<meta property="og:image:width" content="${img.width}">`,
    `<meta property="og:image:height" content="${img.height}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${titleTag}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${img.url}">`,
  ].join("\n");
}

// `draft: true` on a page in pages.json publishes it at its real URL so it can
// be READ and reviewed, while keeping it out of the sitemap and asking search
// engines not to index it. Added 14 Oct 2026 for the families page: Peter asked
// for it up now — "put it up now for me to review" — and chat's spec says
// nothing links to it until he has. `inLineNav: false` already keeps it out of
// the nav and the cards, but every page path went into sitemap.xml regardless,
// so "unlinked" would still have meant "offered to Google". Drop the flag when
// he approves the copy and it becomes an ordinary page.
// The portfolio bands, rendered from pricing.json's `portfolio` block, which
// `appeals scripts/export-desk-pricing.ts` writes from `portfolio-pricing.ts`.
// `test:hub-pricing-drift` fails if this file goes stale against it.
//
// NO PRICE IS TYPED IN THIS FUNCTION and none should be. The bands, the
// percentages and the per-site figures all arrive from the export; the only
// strings here are column headings.
// ---------------------------------------------------------------------------
// THE PRICING CALCULATOR.
//
// Peter, 1 Nov 2026, pointing at the sentence on the pricing page that reads
// "An interactive calculator is being built so you need not ask at all":
// *"need to build this"*.
//
// That sentence was a promise on a page cold outreach points at, which makes
// it KNOWN work under his standing rule — build it now rather than in a rush
// when somebody finally asks.
//
// ---------------------------------------------------------------------------
// EVERY FIGURE COMES FROM THE PRICE BOOK. NONE IS TYPED HERE.
//
// The section this replaces hand-typed seventeen of them, including a worked
// example whose arithmetic (324 x 60 = 19,440) would have survived any price
// change in silence. That is the defect this file's own comments warn about
// twice — "a hand-typed $424 survives a change to $499 and nobody sees it" —
// and the new pricing page committed it in full while passing every check,
// because the check that would have caught it only read the overview page.
//
// So the calculator is handed scripts/pricing.json and computes. A price
// change flows: pricing.ts -> export-desk-pricing.ts -> pricing.json -> here.
//
// ---------------------------------------------------------------------------
// IT MIRRORS portfolioQuote() IN THE APPEALS REPO, AND THAT IS THE RISK.
//
// Two implementations of one rule disagree eventually. Three things hold them
// together: the bands now carry numeric minFacilities/maxFacilities so neither
// side parses a display label, the arithmetic is one multiply per care
// setting, and hub-pricing-drift.test.ts over there goes red if this file's
// copy of the price book falls behind. The rule is small enough to state in a
// sentence: count the PAID facilities across all settings, pick the band that
// contains that count, apply that band's per-site price to each setting.
//
// NON-PROFIT SKILLED NURSING IS NOT PRICED, AND NOT COUNTED. Both halves
// matter, and the second is the one that is easy to get wrong: counting those
// locations toward the band would hand a portfolio a discount earned by
// facilities nobody pays for. portfolioQuote excludes them before choosing a
// tier, and so does this. The price book states it as data
// (nonprofitCountsTowardBand: false), not only as prose.

function pricingCalculatorHtml() {
  const p = pricing.portfolio;
  if (!p || !Array.isArray(p.bands) || p.bands.length === 0) return "";

  // The price book travels to the browser as data. "</" is escaped so that a
  // label containing a tag could never close the script element early.
  const data = JSON.stringify({
    bands: p.bands.map((b) => ({
      label: b.label,
      discountPercent: b.discountPercent,
      minFacilities: b.minFacilities,
      maxFacilities: b.maxFacilities,
      perSiteUsd: b.perSiteUsd,
    })),
    termMonths: p.termMonths,
    minimumFacilities: p.minimumFacilities,
    freePeriodShort: pricing.freePeriodShort,
    // THE POOLED LADDER, WITHOUT WHICH THE CALCULATOR QUOTED $0. Peter found
    // it on the live page: 5 skilled nursing, 3 home health, 2 hospice at 5
    // cases each — "You pay 10 locations, 50 cases, $0".
    //
    // The quote function reads `BOOK.pooledCases.bands` and falls back to an
    // empty list, so with the ladder absent every case priced at nothing,
    // `Math.min(pooled, license)` took the zero, and the page told a reader
    // their portfolio was free. The right answer for that footprint is $700.
    //
    // THE LADDER WAS IN pricing.json THE WHOLE TIME — exported, verified, and
    // used by the table two sections down. It was never put in the object the
    // calculator is handed, which is why the arithmetic and the published
    // table disagreed with each other on the same page.
    pooledCases: p.pooledCases,
    licenseIsACap: p.licenseIsACap,
  }).replace(/</g, "\\u003c");

  const field2 = (id, label, hint, value) =>
    '      <div class="calc-field">\n' +
    '        <label for="' + id + '">' + label + '</label>\n' +
    '        <input type="number" id="' + id + '" min="0" step="1" value="' + value + '" inputmode="numeric">\n' +
    '        <span class="calc-hint">' + hint + '</span>\n' +
    '      </div>';

  const field = (id, label, hint) =>
    '      <div class="calc-field">\n' +
    '        <label for="' + id + '">' + label + '</label>\n' +
    '        <input type="number" id="' + id + '" min="0" step="1" value="0" inputmode="numeric">\n' +
    '        <span class="calc-hint">' + hint + '</span>\n' +
    '      </div>';

  return [
    '<div class="calc" id="pricing-calc">',
    '  <form id="calc-form" autocomplete="off">',
    '    <div class="calc-fields">',
    field("calc-snf", "Skilled nursing", "Facilities you would pay for"),
    field("calc-hha", "Home health", "Locations"),
    field("calc-hospice", "Hospice", "Locations"),
    field("calc-nonprofit", "Non-profit skilled nursing", "Never charged, never counted"),
    // CASES A MONTH, PER LOCATION — added 5 Nov 2026, because a per-case price
    // cannot be quoted from a location count. PREFILLED WITH 10 AND SAID SO:
    // that is the median across 14,680 real facilities' certified bed counts,
    // and a reader who leaves it alone gets a figure grounded in the market
    // rather than in zero. A default of 0 would have shown every portfolio a
    // $0 bill, which reads as broken.
    field2("calc-cases", "Cases a month, per location", "About 10 for a typical building", 10),
    '    </div>',
    '  </form>',
    '  <div class="calc-out" id="calc-out" role="status" aria-live="polite"></div>',
    '</div>',
    '<script>',
    '(function () {',
    '  var BOOK = ' + data + ';',
    '  var form = document.getElementById("calc-form");',
    '  var out = document.getElementById("calc-out");',
    '  if (!form || !out) return;',
    '',
    '  var SETTINGS = [',
    '    { id: "calc-snf", key: "snf", label: "Skilled nursing" },',
    '    { id: "calc-hha", key: "home_health", label: "Home health" },',
    '    { id: "calc-hospice", key: "hospice", label: "Hospice" }',
    '  ];',
    '',
    '  function whole(id) {',
    '    var el = document.getElementById(id);',
    '    var n = el ? Math.floor(Number(el.value)) : 0;',
    '    return isFinite(n) && n > 0 ? n : 0;',
    '  }',
    '',
    '  function money(n) { return "$" + n.toLocaleString("en-US"); }',
    '',
    '  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }',
    '',
    '  // ---- QUOTE RULE (extracted and tested by verify.mjs) ----',
    '  // ONE PURE FUNCTION, no DOM, so the arithmetic can be run and checked',
    '  // outside a browser. The fence comments are how verify.mjs finds it;',
    '  // renaming them turns the test into a no-op, so it fails if they go.',
    '  //',
    '  // IT PRICES PER POOLED CASE SINCE 5 NOV 2026, and the license it replaced is',
    '  // now the ceiling. Peter: "fix the chains pricing to per-case not per-site".',
    '  //',
    '  // THIS IS A SECOND IMPLEMENTATION OF portfolioQuote() AND THAT IS STILL THE',
    '  // RISK — it just stopped being a risk anybody has to remember. The pooled',
    '  // arithmetic needs graduated bands and largest-remainder apportionment',
    '  // across the care settings, which is far more than the four lines of',
    '  // multiplication the license needed. So the appeals repo exports',
    '  // `pooledCases.checkpoints` — nine case mixes chosen to bite, with the',
    '  // authoritative answer for each — and verify.mjs fails this build if the',
    '  // function below disagrees with any of them. Change a rate over there,',
    '  // re-export, and the hub cannot build until this matches.',
    '  function quote(BOOK, counts, nonprofit, casesPerLocation) {',
    '    var keys = ["snf", "home_health", "hospice"];',
    '    var paid = 0;',
    '    for (var k = 0; k < keys.length; k++) paid += Math.max(0, Math.floor(counts[keys[k]] || 0));',
    '    // NON-PROFIT LOCATIONS ARE NOT ADDED. Counting them would hand a',
    '    // portfolio a discount earned by facilities nobody pays for.',
    '    var band = BOOK.bands[BOOK.bands.length - 1];',
    '    for (var i = 0; i < BOOK.bands.length; i++) {',
    '      var b = BOOK.bands[i];',
    '      if (paid >= b.minFacilities && (b.maxFacilities === null || paid <= b.maxFacilities)) { band = b; break; }',
    '    }',
    '',
    '    // THE LICENSE, WHICH IS NOW THE CEILING RATHER THAN THE PRICE.',
    '    var license = 0, listTotal = 0, std = BOOK.bands[0].perSiteUsd;',
    '    for (var j = 0; j < keys.length; j++) {',
    '      var n0 = Math.max(0, Math.floor(counts[keys[j]] || 0));',
    '      if (n0 === 0) continue;',
    '      license += band.perSiteUsd[keys[j]] * n0;',
    '      listTotal += std[keys[j]] * n0;',
    '    }',
    '',
    '    // ---- THE POOLED PRICE ------------------------------------------------',
    '    var per = Math.max(0, Math.floor(casesPerLocation || 0));',
    '    var cases = {};',
    '    var pooledCases = 0;',
    '    for (var c = 0; c < keys.length; c++) {',
    '      cases[keys[c]] = Math.max(0, Math.floor(counts[keys[c]] || 0)) * per;',
    '      pooledCases += cases[keys[c]];',
    '    }',
    '',
    '    // LARGEST REMAINDER, so the band\'s capacity is handed out in whole cases',
    '    // and the shares add up. Rounding each share would lose or invent cases,',
    '    // and a lost case is a wrong price.',
    '    function apportion(total, weights) {',
    '      var out = {}, sum = 0, ks = Object.keys(weights).sort(), x;',
    '      for (x = 0; x < ks.length; x++) sum += weights[ks[x]];',
    '      if (total <= 0 || sum <= 0) {',
    '        for (x = 0; x < ks.length; x++) out[ks[x]] = 0;',
    '        return out;',
    '      }',
    '      var rows = [], given = 0;',
    '      for (x = 0; x < ks.length; x++) {',
    '        var exact = (total * weights[ks[x]]) / sum, fl = Math.floor(exact);',
    '        out[ks[x]] = fl; given += fl;',
    '        rows.push({ key: ks[x], rem: exact - fl });',
    '      }',
    '      // TIES BREAK ON THE KEY, not on position, so the answer cannot depend on',
    '      // the order the caller happened to hold the settings in.',
    '      rows.sort(function (a, b) { return b.rem - a.rem || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0); });',
    '      for (var y = 0; given < total; y++, given++) out[rows[y % rows.length].key] += 1;',
    '      return out;',
    '    }',
    '',
    '    var bands = (BOOK.pooledCases && BOOK.pooledCases.bands) || [];',
    '    var placed = { snf: 0, home_health: 0, hospice: 0 };',
    '    var perSetting = { snf: 0, home_health: 0, hospice: 0 };',
    '    // Known before the rows are built, because each row has to choose',
    '    // between a real cost and a ceiling.',
    '    var knowCasesEarly = Math.max(0, Math.floor(casesPerLocation || 0)) > 0;',
    '    var pooled = 0, remaining = pooledCases, lower = 0, deepest = 0;',
    '    for (var bi = 0; bi < bands.length && remaining > 0; bi++) {',
    '      var upTo = bands[bi].upTo;',
    '      var capacity = upTo === null ? remaining : Math.min(remaining, upTo - lower);',
    '      if (capacity > 0) {',
    '        deepest = bi;',
    '        var w = {};',
    '        for (var z = 0; z < keys.length; z++) w[keys[z]] = Math.max(0, cases[keys[z]] - placed[keys[z]]);',
    '        var share = apportion(capacity, w);',
    '        for (var z2 = 0; z2 < keys.length; z2++) {',
    '          var give = share[keys[z2]] || 0;',
    '          placed[keys[z2]] += give;',
    '          var cost = give * bands[bi].perCaseUsd[keys[z2]];',
    '          pooled += cost;',
    '          // PER SETTING TOO. Peter: "why is the last column is a ceiling".',
    '          // The table used to show each setting\'s LICENSE, which is a',
    '          // ceiling, beside a total that was the real price — so the column',
    '          // heading was false for its own total row and the rows did not add',
    '          // up to it. These are what each setting actually costs, and they',
    '          // sum to the figure below them.',
    '          perSetting[keys[z2]] += cost;',
    '        }',
    '        remaining -= capacity;',
    '      }',
    '      if (upTo !== null) lower = upTo;',
    '    }',
    '',
    '    // THE CAP IS CHARGED WHEN IT IS CHEAPER. Without this a busy portfolio',
    '    // would be quoted above the license it was promised as a ceiling.',
    '    var knowCases = per > 0;',
    '    var total = !knowCases ? license : Math.min(pooled, license);',
    '    var lines = [];',
    '    for (var L = 0; L < keys.length; L++) {',
    '      var nL = Math.max(0, Math.floor(counts[keys[L]] || 0));',
    '      if (nL === 0) continue;',
    '      lines.push({ key: keys[L], n: nL, cases: cases[keys[L]], per: band.perSiteUsd[keys[L]],',
    '                   ceiling: band.perSiteUsd[keys[L]] * nL,',
    '                   // What this setting costs on the pooled ladder. `sub` keeps',
    '                   // its name because the renderer and verify.mjs both read it;',
    '                   // what changed is WHICH number it is.',
    '                   sub: knowCasesEarly ? perSetting[keys[L]] : band.perSiteUsd[keys[L]] * nL });',
    '    }',
    '    return { paid: paid, nonprofit: Math.max(0, Math.floor(nonprofit || 0)),',
    '             band: band, lines: lines, total: total, license: license,',
    '             pooled: pooled, pooledCases: pooledCases, deepestBand: deepest,',
    '             knowCases: knowCases, cappedOut: knowCases && pooled > license,',
    '             perCase: pooledCases > 0 ? total / pooledCases : 0,',
    '             saving: listTotal - total };',
    '  }',
    '  // ---- END QUOTE RULE ----',
    '',
    '  var knowCasesHeading = false;',
    '  function table(rows, totalRow) {',
    '    return "<div class=\'table-scroll\'><table class=\'price-table\'><thead><tr>" +',
    '      "<th>Care setting</th><th>Locations</th><th>Cases a month</th><th>" +',
    '      (knowCasesHeading ? "Monthly" : "Ceiling") + "</th>" +',
    '      "</tr></thead><tbody>" + rows + totalRow + "</tbody></table></div>";',
    '  }',
    '',
    '  function render() {',
    '    var nonprofit = whole("calc-nonprofit");',
    '    var casesPer = whole("calc-cases");',
    '    var counts = SETTINGS.map(function (s) { return { s: s, n: whole(s.id) }; });',
    '    var paid = counts.reduce(function (t, c) { return t + c.n; }, 0);',
    '',
    '    if (paid === 0 && nonprofit === 0) {',
    '      out.innerHTML = "<p class=\'calc-empty\'>Enter how many facilities of each kind and the monthly figure appears here.</p>";',
    '      return;',
    '    }',
    '',
    '    var byKey = {};',
    '    counts.forEach(function (c) { byKey[c.s.key] = c.n; });',
    '    var q = quote(BOOK, byKey, nonprofit, casesPer);',
    '    var band = q.band;',
    '    var total = q.total;',
    '    var LABELS = { snf: "Skilled nursing", home_health: "Home health", hospice: "Hospice" };',
    '    var rows = "";',
    '    q.lines.forEach(function (l) {',
    '      rows += "<tr><td>" + LABELS[l.key] + "</td><td>" + l.n + "</td><td>" + l.cases +',
    '              "</td><td>" + money(l.sub) + "</td></tr>";',
    '    });',
    '',
    '    // NON-PROFIT GETS A ROW WITH NO PRICE IN IT. Showing $0 would be a',
    '    // quote, and showing nothing would read as a forgotten number.',
    '    if (nonprofit > 0) {',
    '      rows += "<tr class=\'calc-free\'><td>Non-profit skilled nursing</td><td>" + nonprofit +',
    '              "</td><td>Not charged</td><td>Not charged</td></tr>";',
    '    }',
    '',
    '    if (paid === 0) {',
    '      out.innerHTML = table(rows, "") +',
    '        "<p class=\'calc-note\'>Nothing to price. A non-profit skilled nursing facility is not " +',
    '        "charged, and is never quoted a price.</p>";',
    '      return;',
    '    }',
    '',
    '    var saving = q.saving;',
    '    var note;',
    '    if (band.discountPercent > 0) {',
    '      note = "<strong>" + esc(band.label) + "</strong> — your cases pool across all " +',
    '        paid + " locations, and the " + band.discountPercent + "% band sets the ceiling. " +',
    '        "A " + BOOK.termMonths + "-month agreement applies.";',
    '    } else {',
    '      var need = BOOK.minimumFacilities - paid;',
    '      note = "Standard rates. Portfolio pricing starts at " + BOOK.minimumFacilities +',
    '        " paid locations, which is " + need + " more" +',
    '        (nonprofit > 0 ? " — non-profit locations do not count toward that" : "") + ".";',
    '    }',
    '',
    '    var totalRow = "<tr><td><strong>You pay</strong></td><td><strong>" + paid +',
    '      "</strong></td><td><strong>" + q.pooledCases + "</strong></td><td><strong>" +',
    '      money(total) + "</strong></td></tr>";',
    '',
    '    var free = BOOK.freePeriodShort;',
    '    free = free.charAt(0).toUpperCase() + free.slice(1);',
    '',
    '    // THE HEADLINE IS THE BLENDED PER-CASE RATE, because that is the',
    '    // number a reader checks against what they pay today. The monthly',
    '    // total alone is what this page used to lead with, and it invited the',
    '    // arithmetic instead of doing it.',
    '    var lead;',
    '    if (!q.knowCases) {',
    '      lead = "Enter cases a month to see what you would pay. Until then this is the ceiling: " +',
    '        money(q.license) + " a month.";',
    '    } else if (q.cappedOut) {',
    '      lead = "At " + q.pooledCases + " cases a month, paying per case would come to " +',
    '        money(q.pooled) + ", so you pay the site license instead: " + money(total) +',
    '        " a month, which is " + money(Math.round((total / q.pooledCases) * 100) / 100) + " a case.";',
    '    } else {',
    '      lead = money(total) + " a month for " + q.pooledCases + " cases, which is " +',
    '        money(Math.round(q.perCase * 100) / 100) + " a case \\u2014 and never more than " +',
    '        money(q.license) + ".";',
    '    }',
    '    knowCasesHeading = q.knowCases;',
    '    out.innerHTML = table(rows, totalRow) +',
    '      "<p class=\'calc-note\'><strong>" + lead + "</strong></p>" +',
    '      "<p class=\'calc-note\'>" + note + "</p>" +',
    '      "<p class=\'calc-note\'>" + esc(free) + ", before any of this is charged.</p>";',
    '  }',
    '',
    '  form.addEventListener("input", render);',
    '  render();',
    '})();',
    '</' + 'script>',
    '',
  ].join("\n");
}

function portfolioPricingHtml() {
  const p = pricing.portfolio;
  if (!p || !Array.isArray(p.bands) || p.bands.length === 0) {
    // A MISSING BLOCK PRINTS NOTHING RATHER THAN AN EMPTY TABLE. An empty
    // pricing table on a sales page reads as "no pricing", which is worse than
    // the section being absent — and verify.mjs fails the build on it, so this
    // branch is a safety net rather than an expected state.
    return "";
  }
  // THE PER-CASE LADDER LEADS AND THE LICENSE FOLLOWS AS A CEILING — Peter,
  // 5 Nov 2026: *"fix the chains pricing to per-case not per-site"*.
  //
  // THE ORDER IS THE WHOLE POINT, not a layout preference. This page used to
  // open with "$374 per site, every case included at any volume", and a reader
  // with a calculator worked out that at the volume their buildings actually
  // run it came to about $37 a case against our own $25 walk-up price. 58
  // facilities reached this page and opened zero accounts. The ceiling is a
  // real guarantee and worth printing; printing it FIRST is what was costing
  // us the reader.
  const caseRow = (b) =>
    `<tr><td>${b.label}</td><td>$${b.perCaseUsd.snf}</td>` +
    `<td>$${b.perCaseUsd.home_health}</td><td>$${b.perCaseUsd.hospice}</td></tr>`;
  // THE DISCOUNT COLUMN IS GONE — see `capHeading` for why. The band NAME rides
  // along in the size cell because a customer in a contract will see it on their
  // paperwork, but it is no longer a row heading competing with the real price.
  const siteRow = (b) =>
    `<tr><td>${b.label}</td>` +
    `<td>$${b.perSiteUsd.snf}</td><td>$${b.perSiteUsd.home_health}</td><td>$${b.perSiteUsd.hospice}</td></tr>`;

  const pooled = p.pricedPerCase && p.pooledCases && Array.isArray(p.pooledCases.bands)
    ? `<div class="table-scroll">\n<table class="price-table">\n  <thead><tr><th>Cases a month, across your portfolio</th>` +
      `<th>Skilled nursing</th><th>Home health</th><th>Hospice</th></tr></thead>\n  <tbody>\n    ` +
      p.pooledCases.bands.map(caseRow).join("\n    ") +
      `\n  </tbody>\n</table>\n</div>\n` +
      `<p>Per case, pooled across every location you enrol. Each band prices only the cases inside ` +
      `it, so your bill never jumps \u2014 and bringing home health or hospice in alongside skilled ` +
      `nursing deepens the rate on all of them. Portfolio pricing starts at ` +
      `${p.minimumFacilities} paid locations. A ${p.termMonths}-month term applies, billed monthly ` +
      `or annually, with locations added mid-term pro rata.</p>\n`
    : "";

  // ONE SENTENCE, NOT A TABLE. Peter, 6 Nov 2026: *"I thought the $499 is
  // gone"* — then, given the measured cost of actually removing it, he chose
  // to keep the cap and shrink it to a line.
  //
  // WHY NOT REMOVE IT. The ceiling is not decoration: without it a 60-case
  // building pays $1,040 instead of $499 and a busy 40-site chain $17,500
  // instead of $14,960. Deleting it would have been a price RISE on the
  // heaviest users — the ones most worth having, and the ones who ask what
  // their worst month costs. Keeping it costs us almost nothing because it
  // binds above about 28 cases a building, which under 2% reach.
  //
  // WHY NOT THE TABLE. Four rows of license prices with a discount ladder read
  // as the old per-site model surviving next to the new one, which is exactly
  // what Peter saw. A guarantee needs one sentence; a price list needs a table,
  // and this is no longer a price list.
  //
  // WHAT IS NO LONGER PUBLISHED, stated because it is a real reduction: nine of
  // the twelve per-site ceilings and all three discount percentages. The
  // sentence carries the list ceiling for each care setting and the deepest
  // portfolio ceiling, which is what a reader needs to know the bound. Exact
  // portfolio ceilings belong in a contract, and the calculator still computes
  // the right figure for any footprint.
  //
  // GENERATED FROM THE BANDS, so it cannot drift from the data the calculator
  // uses — the whole reason this page reads pricing.json.
  const capHeading = (() => {
    if (!p.licenseIsACap || !p.bands?.length) return "";
    const list = p.bands[0].perSiteUsd;
    const deepest = p.bands[p.bands.length - 1].perSiteUsd;
    return (
      `<h3>The most you could ever pay</h3>\n` +
      `<p>If a building is busy enough that per-case would come to more than an unlimited license for ` +
      `it, you pay the license instead &mdash; $${list.snf} a month for a skilled nursing facility, ` +
      `$${list.home_health} for home health, $${list.hospice} for hospice, falling to $${deepest.snf} ` +
      `a site across a large portfolio. Under 2% of facilities run the volume to reach it, so for ` +
      `almost everybody this is a guarantee rather than a bill.</p>\n`
    );
  })();

  return pooled + capHeading;
}

function pageHtml({ path, titleTag, description, contentId, body: bodyOverride, currentLineId, currentSharedId, extraJsonLd, ogImage, draft, siteLink }) {
  let body = bodyOverride !== undefined ? bodyOverride : readFileSync(join(__dirname, "content", `${contentId}.html`), "utf8");
  // THE {{FAMILY_PRICE}} TOKEN IS GONE, 6 Nov 2026, and so is the mechanism.
  //
  // I added it when the six family prices on that page were hand-typed and went
  // stale after Peter moved the ladder down. It worked. It was also the wrong
  // fix: the APPEALS repo already generates that page from the packs — "Prices:
  // read from each pack's priceUsd, never hand-typed" — and its generator now
  // writes this repository's copy directly, so the literals arrive correct and
  // cannot drift.
  //
  // DELETED RATHER THAN LEFT SWITCHED OFF. A handler no content file uses is
  // dead code with a confident comment attached, which is a shape that bit me
  // twice today already. The guard that matters survives in verify.mjs: every
  // price on that page must be one the export knows, whether it got there as a
  // literal or any other way.

  for (const m of [...body.matchAll(/\{\{PRICING:([a-z_:]+)\}\}/g)]) {
    body = body.replace(m[0], pricingHtml(m[1]));
  }
  // {{FREE_PERIOD}} — the offer, in appeals' own words, for PROSE pages.
  //
  // The pricing tables got this right (see `pricingHtml`); hand-written content
  // did not. On 29 Oct 2026 three pages — the attorney page, the press page and
  // the NOMNC cheat sheet — still promised "Your first 3 cases are free" a day
  // after the three free cases were replaced by thirty free days, because each
  // had been typed out by hand and nothing connected them to the product.
  //
  // A LITERAL IN A CONTENT FILE CANNOT TRACK ANYTHING, so the token exists to
  // make the correct thing the easy thing: write {{FREE_PERIOD}} and the offer
  // is right for ever. `the-offer-is-never-typed-by-hand` in verify.mjs fails
  // the build if a content file spells one out instead.
  body = body.replaceAll("{{FREE_PERIOD}}", pricing.freePeriodSentence);
  body = body.replaceAll("{{FREE_PERIOD_CLOCK}}", pricing.freePeriodStartsWhenYouUseIt);
  body = body.replaceAll("{{FREE_PERIOD_SHORT}}", pricing.freePeriodShort);
  // {{PORTFOLIO_PRICING}} — the Group/Enterprise/Strategic bands, from the
  // price book rather than typed.
  //
  // THE DISCOUNTED FIGURES ARE DERIVED, which is why they must not be written
  // here: $499 at 15% off is $424, and a hand-typed $424 survives a change to
  // $499 without anybody noticing. The per-site table above already learned
  // this lesson the hard way; this is the same indirection for the same reason.
  if (body.includes("{{PORTFOLIO_PRICING}}")) {
    body = body.replace("{{PORTFOLIO_PRICING}}", portfolioPricingHtml());
  }
  if (body.includes("{{STAGES}}")) {
    body = body.replace("{{STAGES}}", stagesHtml());
  }
  if (body.includes("{{PRICING_CALCULATOR}}")) {
    body = body.replace("{{PRICING_CALCULATOR}}", pricingCalculatorHtml());
  }
  // {{PORTFOLIO_EXAMPLE}} IS GONE. Peter removed the worked example on 30 Oct
  // 2026 — "For 110 skilled nursing locations that is the difference between
  // $54,890 a month and $35,640". His call; it is a sales judgement, not a
  // correctness one. The renderer went with it rather than being left in place
  // unused, because an unreferenced token is something a later session wires
  // back up without knowing it was taken out on purpose. The band table above
  // still carries every figure, so nothing is lost but the arithmetic.
  if (body.includes("{{FACILITY_PRIVACY}}")) {
    body = body.replace("{{FACILITY_PRIVACY}}", facilityPrivacyHtml);
  }
  if (body.includes("{{PARTNER_KIT}}")) {
    body = body.replace("{{PARTNER_KIT}}", partnerKit.replaceAll("{{PAGE_ID}}", contentId));
  }
  const needsCopyScript = body.includes("copy-btn") || partnerKit.includes("copy-btn");
  // BREADCRUMBS, FOR PAGES BELOW THE TOP LEVEL — added 4 Nov 2026.
  //
  // Peter: *"do a SEO catchup for the new links / pages added since the initial
  // SEO"*. The audit found the metadata complete — every page had a title, a
  // description, a self-referential canonical, the four og tags, a twitter card
  // and WebPage structured data, with no duplicates. What NO page had was a
  // breadcrumb trail, and 29 of the 35 sit two or three levels deep.
  //
  // WHAT IT BUYS, specifically: a result for
  // /appeals/facilities/skilled-nursing/admission currently shows the raw URL.
  // With this it can show "CaseWhy Hub > Appeals > Facilities > Skilled
  // nursing > Admission". That is the whole gain — not ranking, legibility of
  // the result — and these are the deepest pages on the site.
  //
  // BUILT FROM THE PATH, so it cannot drift from where the page actually
  // lives. The names come from the page registry when the ancestor is a real
  // page, and fall back to the slug titled-cased — an ancestor segment with no
  // page of its own still needs a readable name, and inventing one here is
  // better than emitting a URL fragment as a label.
  //
  // TOP-LEVEL PAGES GET NO BREADCRUMB. A trail with one step is noise, and
  // Google ignores it.
  const crumbTrail = (() => {
    const segs = path.split("/").filter(Boolean);
    if (segs.length < 2) return null;
    const names = new Map(
      [...lines, ...pages, ...companyPages].map((x) => [x.path, x.navLabel || x.title || null])
    );
    const items = [{ name: "CaseWhy Hub", url: "https://casewhyhub.com/" }];
    let acc = "";
    for (const seg of segs) {
      acc += `/${seg}`;
      const label =
        names.get(acc) ||
        seg.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
      items.push({ name: label, url: `https://casewhyhub.com${acc}` });
    }
    return items;
  })();
  const breadcrumbLd = crumbTrail
    ? `  <script type="application/ld+json">
  ${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbTrail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  })}
  </script>\n`
    : "";
  const jsonLd =
    (extraJsonLd === false
      ? ""
      : `  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"WebPage","name":${JSON.stringify(titleTag)},"url":"https://casewhyhub.com${path}","isPartOf":{"@type":"WebSite","name":"CaseWhy Hub","url":"https://casewhyhub.com"}}
  </script>\n`) + breadcrumbLd;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${titleTag}</title>
<meta name="description" content="${description}">
${draft ? `<meta name="robots" content="noindex,nofollow">\n` : ""}<link rel="canonical" href="https://casewhyhub.com${path}">
${socialMeta({ path, titleTag, description, ogImage })}
<link rel="icon" href="/brand/icon-192.png">
<link rel="icon" href="/brand/icon-512.png" sizes="512x512">
<link rel="apple-touch-icon" href="/brand/apple-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<style>${CSS}</style>
${jsonLd}</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>

${header(currentLineId, currentSharedId, siteLink, path)}

<main class="wrap" id="main" tabindex="-1">
${body}
</main>

${footer()}
${needsCopyScript ? "\n" + COPY_SCRIPT : ""}
${GA4_SCRIPT}
${FORWARD_UTM_SCRIPT}
${REPORT_CLICK_SCRIPT}
</body>
</html>
`;
}

function homePage() {
  const body = `  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"Organization","name":"CaseWhy","url":"https://casewhyhub.com","logo":"https://casewhyhub.com/brand/mark.svg","founder":{"@type":"Person","name":"Peter"},"foundingDate":"2026","email":"peter@casewhy.com","address":{"@type":"PostalAddress","streetAddress":"7901 4th St N, Ste 300","addressLocality":"St. Petersburg","addressRegion":"FL","postalCode":"33702","addressCountry":"US"}}
  </script>
  <h1>Navigate complex decisions with clarity</h1>
  <p class="sub">CaseWhy helps individuals, families and organizations understand and prepare for important immigration, Medicare appeals, disability and Social Security benefits processes.</p>

  <p class="free-line"><a class="cta" href="${ORIGIN}/products">Explore our solutions</a> <a class="cta" href="${ORIGIN}/organizations">For organizations</a></p>

  <div class="cards products">
    <a class="card" href="${ORIGIN}/immigration" data-cta-id="home-immigration" data-event-type="hub_product_click" data-product="immigration" data-placement="home-card" data-destination-host="casewhyhub.com">
      <h2>CaseWhy Immigration</h2>
      <p>Understand immigration case information, track progress and explore guidance.</p>
      <p class="arrow">Learn more →</p>
    </a>
    <a class="card" href="${ORIGIN}/appeals" data-cta-id="home-appeals" data-event-type="hub_product_click" data-product="appeals" data-placement="home-card" data-destination-host="casewhyhub.com">
      <h2>CaseWhy Appeals</h2>
      <p>Understand Medicare denials, check deadlines and prepare appeal next steps.</p>
      <p class="arrow">Learn more →</p>
    </a>
    <a class="card" href="${ORIGIN}/disability" data-cta-id="home-disability" data-event-type="hub_product_click" data-product="disability" data-placement="home-card" data-destination-host="casewhyhub.com">
      <h2>CaseWhy Disability</h2>
      <p>Prepare for SSDI and SSI disability applications and appeals.</p>
      <p class="arrow">Learn more →</p>
    </a>
    <a class="card" href="${ORIGIN}/benefits" data-cta-id="home-benefits" data-event-type="hub_product_click" data-product="benefits" data-placement="home-card" data-destination-host="casewhyhub.com">
      <h2>CaseWhy Benefits</h2>
      <p>Explore Social Security benefits and plan the next steps for your household.</p>
      <p class="arrow">Learn more →</p>
    </a>
  </div>

  <h2>Find your path</h2>
  <div class="cards">
    <a class="card" href="${ORIGIN}/individuals" data-cta-id="home-individuals" data-event-type="hub_audience_select" data-audience="individual" data-placement="home-audience">
      <h2>Individuals and families</h2>
      <p>Find the tools that match your situation.</p>
      <p class="arrow">Learn more →</p>
    </a>
    <a class="card" href="${ORIGIN}/organizations" data-cta-id="home-organizations" data-event-type="hub_audience_select" data-audience="organization" data-placement="home-audience">
      <h2>Organizations</h2>
      <p>Explore facility solutions and professional or community partnership opportunities.</p>
      <p class="arrow">Learn more →</p>
    </a>
  </div>

  <p class="free-line">Guided preparation. Clear next steps. Transparent service limitations.</p>
  <p class="disclaimer">CaseWhy is an independent service, not a government agency. Tools provide information and preparation support; official agencies make decisions.</p>`;
  return pageHtml({
    path: "/",
    titleTag: "CaseWhy | Immigration, Appeals, Disability & Benefits",
    description:
      "CaseWhy helps individuals, families and organizations understand and prepare for immigration, Medicare appeals, disability and Social Security benefits.",
    body,
    currentLineId: null,
    currentSharedId: null,
  });
}

// Peter, 20 Oct 2026: "audience group nav".
//
// WHY GROUPED AND NOT JUST SHORTER. The eight destinations were a flat list, and
// the value proposition genuinely differs between them: a family needs
// reassurance and speed, a professional needs caseload workflow, a nonprofit
// needs free access, a facility needs licensing and staff access. A flat list
// makes a visitor read all eight to find which sentence is about them.
//
// THE GROUP CARRIES NO PRICE, deliberately, and that is not a style choice.
// Ownership decides price, not audience: as of 20 Oct a NON-PROFIT skilled
// nursing facility is permanently free, so it sits in "Healthcare Providers"
// and pays nothing, while a for-profit one in the same group pays. A grouping
// that advertised a price per group would have been wrong the day it shipped,
// and wrong again the next time a segment changes tier — which has now happened
// twice in two weeks.
//
// THE ORDER IS PETER'S, from his own table: individuals, advocates, nonprofits,
// providers. Anything ungrouped (/appeals/press) falls through to the end
// rather than being dropped — a page silently missing from this list is the
// failure mode, so the fallback is "show it", not "skip it".
/**
 * THE ORDER THE GROUPS APPEAR IN, and it is ordered by WHO ACTUALLY ARRIVES.
 *
 * Peter, 20 Oct 2026: *"maybe the Healthcare Providers bloc should come after
 * Individuals & Families ... logically makes more sense"*. Agreed, and the
 * numbers are one-sided — measured the same evening:
 *
 *   every letter ever sent        200, all skilled nursing
 *   every click ever recorded     31 clicks, 22 people, all skilled nursing
 *   landings by real campaign     facility 39 · families 4 · ombudsman 1
 *
 * (Two larger rows in that table are NOT readers and are excluded on purpose:
 * one is our own logging of unverified click codes, the other a scanner's
 * mangled tag. A machine's traffic has been mistaken for a reader's here
 * before.)
 *
 * So the group most likely to be the REASON somebody is on this page was
 * fourth of five. It is second now.
 *
 * FAMILIES STAY FIRST, and not merely because they were first. A family inside
 * a 48-hour fast-appeal window is the most time-critical reader this site has,
 * and nothing that serves the business may sit above the instruction that
 * serves them.
 */
const AUDIENCE_GROUP_ORDER = [
  // FAMILIES LAST — Peter, 4 Nov 2026: *"move the familes to the last block but
  // before 'Press'"*. The ungrouped pages (Press, Resources) render after every
  // group, so putting families at the end of this list puts it exactly there
  // without touching the renderer.
  //
  // WHY IT IS NOT A DEMOTION. /appeals is read by somebody deciding which page
  // is theirs, and the three professional groups are who this hub exists to
  // reach — a family arriving here is usually sent by one of them, and the
  // whole product has a consumer front door of its own. The band above the
  // directory now addresses operators, so the order reads: operators, the
  // professionals who refer, the programmes that advise, then families.
  "Healthcare Providers",
  "Advocates & Professionals",
  "Nonprofits & Public Programs",
  "Individuals & Families",
];

function linePage(line) {
  const audiencePages = pages.filter((p) => p.line === line.id && p.inLineNav);
  // `groupLead` puts one card on its own centred row ABOVE the rest of its
  // group — Peter, 20 Oct 2026, for the Healthcare Providers group: the
  // provider-side card in "the middle card position" with skilled nursing, home
  // health and hospice on the row beneath, left to right.
  /** The note a group carries, from whichever of its pages declares one.
   *
   *  A SECOND ONE THROWS. Only one line is rendered, so a second declaration
   *  would vanish silently — which is the same class of fault as a navGroup
   *  nobody listed. Ampersands only for escaping: the text is ours, and this
   *  file has no escapeHtml (I reached for one earlier and the generator
   *  refused to run, which is how that was caught).
   */
  const noteFor = (group) => {
    const withNote = group.filter((p) => p.groupNote);
    if (withNote.length > 1) {
      throw new Error(
        `[generate] ${withNote.length} pages in one group declare a groupNote ` +
          `(${withNote.map((p) => p.path).join(", ")}). Only one is rendered, so the others would ` +
          "vanish silently — put it on the group lead and remove the rest."
      );
    }
    return withNote[0] ? withNote[0].groupNote.replace(/&/g, "&amp;") : "";
  };

  const cardHtml = (p) => `    <a class="card${p.groupLead ? " lead" : ""}" href="${ORIGIN}${p.path}">
      <h2>${p.cardTitle}</h2>
      <p>${p.cardDesc}</p>
      <p class="arrow">Learn more →</p>
    </a>`;

  // Ungrouped pages keep the old flat behaviour, so a line with no groups at
  // all (USCIS today) renders exactly as it did.
  const grouped = audiencePages.filter((p) => p.navGroup);
  const ungrouped = audiencePages.filter((p) => !p.navGroup);
  const seen = new Set();
  const blocks = [];
  // A CONTENT BLOCK CAN PRECEDE A GROUP. Peter, 4 Nov 2026: *"move the Seats
  // (pricing) bloc just before 'Families & caregivers'"* — a position INSIDE
  // the directory, between the professional groups and Individuals & Families.
  //
  // The directory renders as one blob, so a block cannot be moved there by
  // editing the content file; it needs a seam. This is that seam, keyed by
  // group name, and it is a map rather than a special case so the next one does
  // not need another mechanism.
  const BLOCK_BEFORE_GROUP = {
    "Individuals & Families": line.id === "appeals" ? "appeals-seats" : null,
  };
  for (const groupName of AUDIENCE_GROUP_ORDER) {
    const inGroup = grouped.filter((p) => p.navGroup === groupName);
    if (inGroup.length === 0) continue;
    inGroup.forEach((p) => seen.add(p.path));
    const precede = BLOCK_BEFORE_GROUP[groupName];
    if (precede) {
      // Read at emit time, like every other content file, so the one copy on
      // disk is the one that ships.
      blocks.push(readFileSync(join(__dirname, "content", `${precede}.html`), "utf8"));
    }
    blocks.push(
      // Only `&` needs escaping in these four names, and they are literals in
      // AUDIENCE_GROUP_ORDER rather than anything a visitor supplies. The
      // comparison above uses the RAW name, so escaping here cannot break the
      // match — I reached for an escapeHtml() this file does not have, and the
      // generator refused to run, which is how that was caught.
      `  <h3 class="audience-group">${groupName.replace(/&/g, "&amp;")}</h3>\n` +
        // A GROUP NOTE BELONGS TO THE GROUP, NOT TO A CARD. Peter, 20 Oct 2026,
        // asked for one line about the non-profit free tier here rather than a
        // fifth card: a non-profit skilled nursing facility is not a separate
        // AUDIENCE, it is the same audience on a different price, decided by
        // ownership. A card would have had to sit either in this group (making
        // it five, which breaks the layout he specified) or under "Nonprofits &
        // Public Programs" beside counsellors and ombudsman, which misdescribes
        // a nursing home.
        //
        // Carried on the group's LEAD page, so there is one obvious place to put
        // it and no second mechanism to keep in step.
        (noteFor(inGroup) ? `  <p class="group-note">${noteFor(inGroup)}</p>\n` : "") +
        `  <div class="cards grouped">\n${inGroup.map(cardHtml).join("\n")}\n  </div>`
    );
  }
  // A group name nobody listed in AUDIENCE_GROUP_ORDER would otherwise vanish.
  // Throwing is right: a destination missing from the only page that links to
  // it is invisible, and invisible is how /appeals/forms shipped unreviewed.
  const orphans = grouped.filter((p) => !seen.has(p.path));
  if (orphans.length > 0) {
    throw new Error(
      `[generate] navGroup not in AUDIENCE_GROUP_ORDER: ${orphans
        .map((p) => `${p.path} -> "${p.navGroup}"`)
        .join(", ")}`
    );
  }
  // AN UNGROUPED BLOCK NEEDS ITS OWN HEADING ONCE GROUPS EXIST. Without one it
  // renders directly under the LAST group's cards and reads as a member of it —
  // /appeals/press appeared under "Healthcare Providers", and a press page is
  // not a healthcare provider. Caught by reading the rendered page rather than
  // the template.
  //
  // Press stays in the list rather than being removed: it is a real destination
  // and verify.mjs asserts the audience cards. It is just not an audience, so it
  // gets a neutral heading instead of a fifth audience group, which would have
  // changed the four Peter asked for.
  if (ungrouped.length > 0) {
    if (blocks.length > 0) blocks.push(`  <h3 class="audience-group">More from CaseWhy Appeals</h3>`);
    blocks.push(`  <div class="cards${blocks.length ? " grouped" : ""}">\n${ungrouped.map(cardHtml).join("\n")}\n  </div>`);
  }
  const cards = blocks.join("\n");
  let body = readFileSync(join(__dirname, "content", `${line.content}.html`), "utf8");
  // CONSUME THE PLACEHOLDER'S OWN INDENTATION. The templates write
  // "  {{AUDIENCE_CARDS}}" and every block below already carries two spaces, so
  // replacing the bare token left the cards div indented by four — a whitespace
  // change on every line page, which makes a real content diff indistinguishable
  // from a reformat. Match the indentation too and the blocks own it alone.
  body = body.replace("  {{AUDIENCE_CARDS}}", cards);
  return pageHtml({
    path: line.path,
    titleTag: line.titleTag,
    description: line.description,
    body,
    currentLineId: line.id,
    currentSharedId: null,
  });
}

// --- write everything ---

// THE REASONING STAYS IN THE SOURCE AND OUT OF THE BUILD.
//
// HTML comments ship to the browser. Measured 30 Oct 2026: the enterprise page
// carried 9 comments totalling 8,408 of its 56,214 bytes — 14% of the page —
// and two pages quoted Peter by name in them, all of it readable in view-source
// on a public marketing site. One comment explained that the copy it sat above
// had been wrong until that morning.
//
// Those comments are worth having. The content files are where a later session
// finds out WHY a sentence is worded the way it is, and stripping them there
// would throw that away to fix a leak that belongs at the output. So they are
// removed on the way out instead.
//
// SAFE BECAUSE NOTHING ON THIS SITE DISPLAYS MARKUP: checked across every built
// page, 0 <pre> or <code> blocks contain a comment marker, so there is no
// sample of HTML whose own comment would be eaten. If one is ever added, this
// is the line that will quietly change it — hence the assertion in verify.mjs
// rather than a note here.
function stripComments(html) {
  return html.replace(/<!--(?!\[if )[\s\S]*?-->/g, "");
}

function writePage(relPath, html) {
  const dir = join(ROOT, relPath.replace(/^\//, ""));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), stripComments(html));
  console.log("wrote", relPath);
}

writePage("/", homePage());

for (const line of lines) {
  writePage(line.path, linePage(line));
}

for (const p of pages) {
  // `line: null` is a real, deliberate value (G-H1, Dec 2026) — one of the new
  // corporate-site top-level pages (/immigration, /products, /about, ...)
  // that isn't nested under either partner line. `lineOf(null)` finds
  // nothing, which used to crash on `.id`; standalone pages pass through
  // with no line context instead.
  const line = p.line ? lineOf(p.line) : null;
  writePage(
    p.path,
    pageHtml({
      path: p.path,
      titleTag: p.titleTag,
      description: p.description,
      contentId: p.content,
      currentLineId: line ? line.id : null,
      currentSharedId: null,
      ogImage: p.ogImage,
      draft: p.draft,
      siteLink: p.siteLink,
      extraJsonLd: p.content !== "press" && p.content !== "appeals-press", // Organization JSON-LD is inline in those content files themselves
    })
  );
}

for (const p of companyPages) {
  writePage(
    p.path,
    pageHtml({
      path: p.path,
      titleTag: p.titleTag,
      description: p.description,
      contentId: p.content,
      currentLineId: null,
      currentSharedId: p.id,
      ogImage: p.ogImage,
    })
  );
}

const allUrls = [
  "/",
  ...lines.map((l) => l.path),
  // A `draft` page is published at its real URL but NOT advertised here —
  // see the note on pageHtml(). Without this filter "nothing links to it"
  // would still have handed the URL to every search engine.
  ...pages.filter((p) => !p.draft).map((p) => p.path),
  ...companyPages.map((p) => p.path),
];
// LASTMOD, AND IT COMES FROM GIT — not from the clock.
//
// The sitemap carried a bare <loc> for every URL and nothing else, so a crawler
// had no freshness signal at all for a site that gains pages most weeks.
//
// STAMPING `new Date()` ON EVERY URL WOULD BE A LIE, and the expensive kind: it
// tells a crawler all thirty-five pages changed today, every time the generator
// runs, which is exactly how a site teaches Google to stop believing its
// sitemap. The honest answer is the last commit that touched the page's own
// content file, which is what this reads.
//
// FALLS BACK TO THE REGISTRY'S OWN LAST COMMIT when a URL has no content file
// of its own (a line index, a company page). Falls back to omitting lastmod
// entirely if git cannot answer — a missing signal is better than a wrong one.
const contentFileFor = new Map(
  [...lines, ...pages, ...companyPages]
    .filter((x) => x.content)
    .map((x) => [x.path, join(__dirname, "content", `${x.content}.html`)])
);
const gitDate = (file) => {
  try {
    const out = execSync(`git log -1 --format=%cI -- ${JSON.stringify(file)}`, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out ? out.slice(0, 10) : null;
  } catch {
    return null;
  }
};
const registryDate = gitDate(join(__dirname, "pages.json"));
const sitemapUrls = allUrls
  .map((u) => {
    const file = contentFileFor.get(u);
    const when = (file && gitDate(file)) || registryDate;
    return when
      ? `  <url><loc>https://casewhyhub.com${u}</loc><lastmod>${when}</lastmod></url>`
      : `  <url><loc>https://casewhyhub.com${u}</loc></url>`;
  })
  .join("\n");
// THE FIVE ENGAGEMENT STAGES, RENDERED FROM stages.json.
//
// Each stage card shows what the reader gives us, what we give back, what it
// costs, what we keep, and a start link — all read from the appeals repo's
// engagement-stages.ts via scripts/export-stages.ts. Nothing is hand-typed
// here, so a stage price change in appeals flows straight to the hub.
function stageCard(stage) {
  const statusBadge = stage.status === "live"
    ? '<span class="badge badge-live">Live</span>'
    : '<span class="badge badge-planned">Planned</span>';
  return `    <div class="stage">
      <h3>${stage.name} <span class="stage-num">Stage ${stage.n}</span> ${statusBadge}</h3>
      <p><strong>You provide:</strong> ${stage.youProvide}</p>
      <p><strong>We provide:</strong> ${stage.weProvide}</p>
      <p><strong>Value:</strong> ${stage.value}</p>
      <p><strong>We keep:</strong> ${stage.weKeep}</p>
      <p><strong>Free offer:</strong> ${stage.freeOffer}</p>
      <p><strong>After free offer:</strong> ${stage.afterFree}</p>
      <p><strong>Approval:</strong> ${stage.approval}</p>
      <p><strong>Experience:</strong> ${stage.experience}</p>
      <p><a href="https://appeals.casewhy.com${stage.start}" target="_blank" rel="noopener noreferrer">Start here &rarr;</a></p>
    </div>`;
}

function stagesHtml() {
  const top = stages.slice(0, 2).map((s) => {
    const text = `${s.freeOffer}. ${s.value} ${s.experience}.`;
    return `    <div><strong>Stage ${s.n} · ${s.name}</strong> ${text} <a href="https://appeals.casewhy.com${s.start}" target="_blank" rel="noopener noreferrer">Start here &rarr;</a></div>`;
  }).join("\n");
  const bottom = stages.slice(2).map((s) => {
    const text = `${s.freeOffer}. ${s.value} ${s.experience}.`;
    return `    <div><strong>Stage ${s.n} · ${s.name}</strong> ${text} <a href="https://appeals.casewhy.com${s.start}" target="_blank" rel="noopener noreferrer">Start here &rarr;</a></div>`;
  }).join("\n");
  return `  <section class="ent-band">
    <p class="eyebrow">Five stages</p>
    <h2>Every appeal, stage by stage</h2>
    <p class="sub">Each stage adds capability on top of the last.</p>
    <div class="reasons">
${top}
    </div>
    <div class="reasons">
${bottom}
    </div>
    <div class="act">
      <a class="cta" href="https://appeals.casewhy.com/pricing?lane=how-it-works" target="_blank" rel="noopener noreferrer">See all five stages &rarr;</a>
    </div>
  </section>`;
}

writeFileSync(
  join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`
);
console.log("wrote sitemap.xml");

// vercel.json's redirects, generated from the same registry so the table
// tested in scripts/verify.mjs and the table actually serving 301s can't
// drift apart.
const vercelJson = {
  // `permanent` defaults to true, and a redirect may opt out with
  // `"permanent": false`. The four campaign short links do: they are the
  // addresses printed in the outreach letters, they have always served 307,
  // and a campaign link has to stay changeable.
  //
  // THEY LIVE IN pages.json BECAUSE THIS FILE REWRITES vercel.json. They were
  // hand-added to vercel.json for D149, so the first `node scripts/generate.mjs`
  // after that deleted all four -- which would have pointed every link in
  // tomorrow's 28 letters at a 404. Caught 12 Oct by diffing vercel.json
  // before and after a regeneration rather than trusting it.
  redirects: redirects.map((r) => ({
    source: r.from,
    destination: r.to,
    permanent: r.permanent !== false,
  })),
};
writeFileSync(join(ROOT, "vercel.json"), JSON.stringify(vercelJson, null, 2) + "\n");
console.log("wrote vercel.json");
