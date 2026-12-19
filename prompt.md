THE CODE IS THE SOURCE OF TRUTH
- Below are the page's own HTML and CSS, read from the live page by Sitepeel. Copy them; don't redesign or "improve" anything.
- styles.css: use it exactly as it is, as one global stylesheet. Never retype it, convert it to Tailwind or rename its classes: that is where copies stop being exact.
- layout.html: the page's frame. Each <!-- SECTION NN: sections/NN-name.html --> comment is where that section's file goes, in order.
- drawings/: 1 large SVG drawing. Each <svg data-sitepeel-file="drawings/…"> in the HTML is a stand-in: put that file's SVG markup in its place, inline (the CSS styles shapes inside it).
- Keep every element, class name, attribute, inline style and word of text. Images, videos and fonts load from the full links in the code: keep them, or download them into the project and point to the copies.
- Don't retype big files by hand: copy them with a command, and convert markup with a small script. Retyping is where text, classes and links get lost.
- In a component framework (React, Next.js, Vue, Svelte): one component per section file, converted with a script (class to className, tabindex to tabIndex and other attributes to their framework names, style strings to objects with custom properties like --x as string keys, HTML entities decoded, void tags self-closed) and nothing else changed; styles.css imported once, globally.
- Never add wrapper elements around a section or inside the frame: an extra <div> breaks flex and grid layouts. If your framework needs a wrapper to place raw HTML, give it style="display:contents".

NOT IN THE CODE
- Scripts are not included, so menus, sliders, tabs, carousels, video players and scroll animations are frozen in the state the page showed. Open the source page, see how each one behaves, and add that behaviour with your own small scripts without changing how anything looks at rest.
- Hover and focus styles, breakpoints, keyframe animations and the rules for open states ([data-open], [aria-expanded] and the like) are already in styles.css: a script only needs to set those attributes.
- Some text may have been caught mid-animation (letters at opacity 0.001 or moved out of place). Show it in its finished state.
- Fonts: styles.css loads this font file from the source site's servers, which usually refuse to serve other sites (the text then falls back to another font and wraps differently). Download each file into the project and point its @font-face src to the copy, if the font's license allows it; otherwise use the closest free font:
  Urbanist 400 700: https://demo.codeandchill.store/clivo/fonts/urbanist/urbanist-latin.woff2
- Canvas and WebGL drawings can't be copied: where the code has a still picture of one, keep it; where a canvas is blank, show a fallback image the code already has next to it, or a screenshot of the source page.

CHECK IT
- Open the source page and your copy side by side at 1440 px and 390 px wide and compare them section by section. Fix every difference until they match.
- In the browser's network panel, every font, image and video should load. A font that fails is the usual reason headings wrap differently.

SECTIONS, TOP TO BOTTOM
- sections/01-part.html (1 KB)
- sections/02-header.html (4 KB)
- sections/03-header.html (8 KB)
- sections/04-hero.html: "Good morning, Maya" (35 KB)
- sections/05-part.html (1 KB)

FILES

(The same files as one ZIP, for a coding agent: https://sitepeel.dev/api/tools/clone-zip?page=https%3A%2F%2Fdemo.codeandchill.store%2Fclivo%2Foverview, kept for a day.)

=== layout.html ===
```html
<!doctype html>
<html lang="en" class="js" style="--accent-l: #2c4ff0; --accent-hover-l: #526ff3; --accent-tint-l: rgba(44, 79, 240, 0.12); --on-accent-l: #ffffff; --accent-text-l: #2c4ff0; --accent2-text-l: #736e0d; --accent2-l: #ebe44c; --accent2-tint-l: rgba(235, 228, 76, 0.12); --on-accent2-l: #111316; --rail-l: #1c1c11; --accent-rail-l: #3355f1; --on-accent-rail-l: #ffffff; --accent-d: #6d8cff; --accent-hover-d: #96acff; --accent-tint-d: rgba(109, 140, 255, 0.2); --on-accent-d: #111316; --accent-text-d: #6d8cff; --accent2-text-d: #e3dc55; --accent2-d: #e3dc55; --accent2-tint-d: rgba(227, 220, 85, 0.2); --on-accent2-d: #111316; --rail-d: #0b0a07; --accent-rail-d: #6d8cff; --on-accent-rail-d: #111316; --text-scale: 1; --glow: 0; --radius: 22px; --radius-sm: 11px; --ring-w: 2px; --font-head: var(--font); --accent: #2c4ff0;" data-theme="light" data-surface="solid" data-density="comfortable">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Overview — Clivo</title>
<link rel="icon" href="https://demo.codeandchill.store/favicon.ico">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<!-- SECTION 01: sections/01-part.html -->
  <div id="root">
      <div class="app">
        <!-- SECTION 02: sections/02-header.html -->
        <!-- SECTION 03: sections/03-header.html -->
        <!-- SECTION 04: sections/04-hero.html -->
        <div class="toasts"></div>
      </div>
    </div>
  
<!-- SECTION 05: sections/05-part.html -->
</body>
</html>
```

=== sections/01-part.html ===
```html
<a class="skip" href="#main">Skip to content</a>
```

=== sections/02-header.html ===
```html
<header class="top">
          <a class="brand" href="https://demo.codeandchill.store/clivo/overview" aria-label="Clivo — overview">
            <span class="mark">
              <svg class="ico" viewBox="0 0 24 24"><path d="M17.5 7.2A7 7 0 1 0 17.5 16.8"></path><path d="M14.6 9.6a3.4 3.4 0 1 0 0 4.8"></path></svg>
            </span>
            <b>clivo</b>
            <span class="top__page">Overview</span>
          </a>
          <nav class="pnav" aria-label="Main">
            <span class="pnav__row">
              <a href="https://demo.codeandchill.store/clivo/overview" aria-current="page">
                <span>Overview</span>
              </a>
              <a href="https://demo.codeandchill.store/clivo/accounts">
                <span>Accounts</span>
              </a>
              <a href="https://demo.codeandchill.store/clivo/revenue">
                <span>Revenue</span>
              </a>
              <a href="https://demo.codeandchill.store/clivo/contacts">
                <span>Contacts</span>
              </a>
              <a href="https://demo.codeandchill.store/clivo/pipeline">
                <span>Pipeline</span>
              </a>
              <a href="https://demo.codeandchill.store/clivo/inbox">
                <span>Inbox</span>
              </a>
              <a href="https://demo.codeandchill.store/clivo/projects">
                <span>Projects</span>
              </a>
            </span>
            <span class="pnav__pill" style="opacity: 1; clip-path: inset(4px 507px 4px 4px round 99px);">
              <span class="pnav__copy">
                <span>
                  <span>Overview</span>
                </span>
                <span>
                  <span>Accounts</span>
                </span>
                <span>
                  <span>Revenue</span>
                </span>
                <span>
                  <span>Contacts</span>
                </span>
                <span>
                  <span>Pipeline</span>
                </span>
                <span>
                  <span>Inbox</span>
                </span>
                <span>
                  <span>Projects</span>
                </span>
              </span>
            </span>
          </nav>
          <div class="tools">
            <a class="rbtn d-only" href="https://demo.codeandchill.store/clivo/inbox" aria-label="Messages, 3 unread">
              <svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"></rect><path d="m4 7 8 6 8-6"></path></svg>
              <i class="rbtn__dot"></i>
            </a>
            <button type="button" class="rbtn" aria-label="Notifications, 3 unread"><svg class="ico" viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"></path><path d="M10 20.5a2 2 0 0 0 4 0"></path></svg><i class="rbtn__dot"></i></button>
            <button type="button" class="rbtn thm" role="switch" aria-checked="false" aria-label="Dark mode"><svg class="ico" viewBox="0 0 24 24" style="translate: none; rotate: none; scale: none; opacity: 1; transform: translate(0px, 0px);"><circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"></path></svg><svg class="ico" viewBox="0 0 24 24" style="translate: none; rotate: none; scale: none; opacity: 0; transform: translate(0%, -120%) rotate(-60deg);"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"></path></svg></button>
            <a class="rbtn" href="https://demo.codeandchill.store/clivo/settings/appearance" aria-label="Settings and appearance">
              <svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M12 2.8l2 2.1 2.9-.4.7 2.8 2.6 1.4-1 2.8 1 2.8-2.6 1.4-.7 2.8-2.9-.4-2 2.1-2-2.1-2.9.4-.7-2.8-2.6-1.4 1-2.8-1-2.8 2.6-1.4.7-2.8 2.9.4Z"></path></svg>
            </a>
            <button type="button" class="me" aria-label="Maya Lindqvist — account"><span class="av">
                <img alt="" width="36" height="36" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg">
              </span></button>
            <button type="button" class="rbtn top__menu" aria-label="All pages"><svg class="ico" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"></path></svg></button>
          </div>
        </header>
```

=== sections/03-header.html ===
```html
<nav class="rail" aria-label="Tools">
          <div class="rail__nav">
            <span class="rail__row">
              <button class="rail__it" type="button" aria-label="Search"><span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path></svg>
                </span><span class="rail__lbl">Search</span><span class="rail__kbd">⌘K</span></button>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/data/integrations" aria-label="Integrations">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><circle cx="17.5" cy="6" r="2.5"></circle><circle cx="6.5" cy="12" r="2.5"></circle><circle cx="17.5" cy="18" r="2.5"></circle><path d="m8.7 10.8 6.6-3.6M8.7 13.2l6.6 3.6"></path></svg>
                </span>
                <span class="rail__lbl">Integrations</span>
              </a>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/data/import" aria-label="Import">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><path d="M12 15.5V4M7 8.5l5-5 5 5M5 14.5v3.5A2 2 0 0 0 7 20h10a2 2 0 0 0 2-2v-3.5"></path></svg>
                </span>
                <span class="rail__lbl">Import</span>
              </a>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/starred" aria-label="Starred">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"></path></svg>
                </span>
                <span class="rail__lbl">Starred</span>
              </a>
              <button class="rail__it" type="button" aria-label="New"><span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"></path></svg>
                </span><span class="rail__lbl">New</span><span class="rail__kbd">N</span></button>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/calls" aria-label="Calls">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"></path></svg>
                </span>
                <span class="rail__lbl">Calls</span>
              </a>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/data/records" aria-label="Data health">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7.5" ry="2.8"></ellipse><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"></path></svg>
                  <i class="rail__badge"></i>
                </span>
                <span class="rail__lbl">Data health</span>
              </a>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/calendar" aria-label="Calendar">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path></svg>
                </span>
                <span class="rail__lbl">Calendar</span>
              </a>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/campaigns" aria-label="Campaigns">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><path d="M20.5 3.5 3.5 10.6l6.6 2.8 2.8 6.6z"></path><path d="m10.1 13.4 4.2-4.2"></path></svg>
                </span>
                <span class="rail__lbl">Campaigns</span>
              </a>
              <a class="rail__it" href="https://demo.codeandchill.store/clivo/activity" aria-label="Activity">
                <span class="rail__ico">
                  <svg class="ico" viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"></circle><path d="M3.5 20a6.5 6.5 0 0 1 11-4.7"></path><path d="M18.5 13v3.5M18.5 19.5h.01"></path></svg>
                </span>
                <span class="rail__lbl">Activity</span>
              </a>
            </span>
            <span class="rail__pill" style="opacity: 0;">
              <span class="rail__copy">
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path></svg>
                  </span>
                  <span class="rail__lbl">Search</span>
                  <span class="rail__kbd">⌘K</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><circle cx="17.5" cy="6" r="2.5"></circle><circle cx="6.5" cy="12" r="2.5"></circle><circle cx="17.5" cy="18" r="2.5"></circle><path d="m8.7 10.8 6.6-3.6M8.7 13.2l6.6 3.6"></path></svg>
                  </span>
                  <span class="rail__lbl">Integrations</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><path d="M12 15.5V4M7 8.5l5-5 5 5M5 14.5v3.5A2 2 0 0 0 7 20h10a2 2 0 0 0 2-2v-3.5"></path></svg>
                  </span>
                  <span class="rail__lbl">Import</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"></path></svg>
                  </span>
                  <span class="rail__lbl">Starred</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"></path></svg>
                  </span>
                  <span class="rail__lbl">New</span>
                  <span class="rail__kbd">N</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"></path></svg>
                  </span>
                  <span class="rail__lbl">Calls</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7.5" ry="2.8"></ellipse><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"></path></svg>
                  </span>
                  <span class="rail__lbl">Data health</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path></svg>
                  </span>
                  <span class="rail__lbl">Calendar</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><path d="M20.5 3.5 3.5 10.6l6.6 2.8 2.8 6.6z"></path><path d="m10.1 13.4 4.2-4.2"></path></svg>
                  </span>
                  <span class="rail__lbl">Campaigns</span>
                </span>
                <span class="rail__it">
                  <span class="rail__ico">
                    <svg class="ico" viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"></circle><path d="M3.5 20a6.5 6.5 0 0 1 11-4.7"></path><path d="M18.5 13v3.5M18.5 19.5h.01"></path></svg>
                  </span>
                  <span class="rail__lbl">Activity</span>
                </span>
              </span>
            </span>
          </div>
          <span class="rail__sep"></span>
          <button type="button" class="rail__it rail__toggle" aria-label="Expand sidebar"><span class="rail__ico">
              <svg class="ico" viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6"></path></svg>
            </span><span class="rail__lbl">Collapse</span><span class="rail__kbd">[</span></button>
        </nav>
```

=== sections/04-hero.html ===
```html
<div class="scroll">
          <main class="content" id="main">
            <div class="view">
              <div class="page ov">
                <header class="phead">
                  <div class="phead__text">
                    <span class="phead__eyebrow">Thursday, December 3</span>
                    <h1 aria-label="Good morning, Maya"><span class="word"><span class="ch">G</span><span class="ch">o</span><span class="ch">o</span><span class="ch">d</span></span> <span class="word"><span class="ch">m</span><span class="ch">o</span><span class="ch">r</span><span class="ch">n</span><span class="ch">i</span><span class="ch">n</span><span class="ch">g</span><span class="ch">,</span></span> <span class="word"><span class="ch">M</span><span class="ch">a</span><span class="ch">y</span><span class="ch">a</span></span></h1>
                    <p>Here is where the quarter stands and what is on today.</p>
                  </div>
                  <div class="phead__actions">
                    <button type="button" class="btn"><svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path></svg>Schedule</button>
                    <button type="button" class="btn btn--primary magnetic"><svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"></path></svg>New deal</button>
                  </div>
                </header>
                <div class="sigs">
                  <a class="sig dtile--blue" href="https://demo.codeandchill.store/clivo/revenue">
                    <span class="sig__top">
                      <span>Won this quarter</span>
                      <span class="sig__go">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg>
                      </span>
                    </span>
                    <b class="sig__v"><span>$735,730</span></b>
                    <small class="sig__foot"><svg class="ico ico--sm" viewBox="0 0 24 24"><circle cx="12" cy="9" r="5.5"></circle><path d="m8.5 13.3-1.5 7.2 5-2.5 5 2.5-1.5-7.2"></path></svg>13 deals since Oct 1</small>
                  </a>
                  <a class="sig dtile--teal" href="https://demo.codeandchill.store/clivo/pipeline">
                    <span class="sig__top">
                      <span>Weighted pipeline</span>
                      <span class="sig__go">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg>
                      </span>
                    </span>
                    <b class="sig__v"><span>$1,273,520</span></b>
                    <small class="sig__foot"><svg class="ico ico--sm" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5v5.5l-4 1.5v-7z"></path></svg>35 open deals · $2.9M total</small>
                  </a>
                  <a class="sig dtile--ink" href="https://demo.codeandchill.store/clivo/revenue/forecast">
                    <span class="sig__top">
                      <span>Win rate, 6 months</span>
                      <span class="sig__go">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg>
                      </span>
                    </span>
                    <b class="sig__v"><span>89%</span></b>
                    <small class="sig__foot"><svg class="ico ico--sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"></circle><circle cx="12" cy="12" r="4.5"></circle><circle cx="12" cy="12" r=".8"></circle></svg>34 won of 38 closed</small>
                  </a>
                  <a class="sig dtile--lemon" href="https://demo.codeandchill.store/clivo/revenue/quotas">
                    <span class="sig__top">
                      <span>Your quota</span>
                      <span class="sig__go">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg>
                      </span>
                    </span>
                    <b class="sig__v"><span>126%</span></b>
                    <small class="sig__foot"><svg class="ico ico--sm" viewBox="0 0 24 24"><path d="M3.5 16.5 9.5 10.5l3.5 3.5 7.5-7.5"></path><path d="M20.5 12V6.5H15"></path></svg>$457,540 of $363k this quarter</small>
                  </a>
                </div>
                <div class="ov__row ov__row--a">
                  <section class="card">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Won against target</h2>
                        <small>2 of 12 months over the $420k target</small>
                      </div>
                      <div class="seg " role="radiogroup" aria-label="Range">
                        <span class="seg__thumb" style="opacity: 1; clip-path: inset(3px 4px 3px 47px round 99px);"></span>
                        <button type="button" role="radio" aria-checked="false">6M</button>
                        <button type="button" role="radio" aria-checked="true">12M</button>
                      </div>
                      <button type="button" class="ibtn" aria-label="Open revenue"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <div class="legend ov__legend">
                      <span><i class="dot"></i>Won</span>
                      <span><i class="dot dot--line"></i>Monthly target</span>
                    </div>
                    <div class="dchart" role="img" aria-label="Won value per month against the $420,000 target" style="height: 250px;">
                      <svg width="786" height="250" class="dchart__svg" data-sitepeel-file="drawings/drawing-01.svg"></svg>
                      <div class="dchart__tip" style="left: 0px; top: 0px; translate: none; rotate: none; scale: none; opacity: 1; transform: translate(638.455px, 23.85px);">
                        <b>Nov</b>
                        <span><i class="dot dot--a"></i>Won<em>$138,550</em></span>
                        <span><i class="dot dot--b"></i>Target<em>$420,000</em></span>
                      </div>
                    </div>
                  </section>
                  <section class="card agenda">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Today</h2>
                        <small>3 to go</small>
                      </div>
                      <button type="button" class="ibtn" aria-label="Schedule something"><svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"></path></svg></button>
                      <button type="button" class="ibtn" aria-label="Open the calendar"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <ul class="mini">
                      <li class="">
                        <span class="mtile mtile--sm" title="Call" data-h="4">
                          <svg class="ico" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Check-in call</b>
                          <small>9:30 AM · Kenji Mori</small>
                        </span>
                        <button type="button" class="check" role="checkbox" aria-checked="false" aria-label="Done: Check-in call"><svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></button>
                      </li>
                      <li class="">
                        <span class="mtile mtile--sm" title="Follow-up email" data-h="1">
                          <svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"></rect><path d="m4 7 8 6 8-6"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Send case study</b>
                          <small>12:30 PM · Kenji Mori</small>
                        </span>
                        <button type="button" class="check" role="checkbox" aria-checked="false" aria-label="Done: Send case study"><svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></button>
                      </li>
                      <li class="">
                        <span class="mtile mtile--sm" title="Call" data-h="4">
                          <svg class="ico" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Interconnect quote chase</b>
                          <small>3:30 PM · Valeria Ortega</small>
                        </span>
                        <button type="button" class="check" role="checkbox" aria-checked="false" aria-label="Done: Interconnect quote chase"><svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></button>
                      </li>
                    </ul>
                    <div class="section-label">Tomorrow</div>
                    <ul class="mini">
                      <li class="">
                        <span class="mtile mtile--sm" title="Meeting" data-h="0">
                          <svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.5"></circle><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5"></path><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.8c1.8.6 3 2.2 3.5 4.7"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Quarterly review with Valeria</b>
                          <small>10:00 AM · Valeria Ortega</small>
                        </span>
                        <button type="button" class="check" role="checkbox" aria-checked="false" aria-label="Done: Quarterly review with Valeria"><svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></button>
                      </li>
                      <li class="">
                        <span class="mtile mtile--sm" title="Meeting" data-h="0">
                          <svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.5"></circle><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5"></path><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.8c1.8.6 3 2.2 3.5 4.7"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Proposal walkthrough</b>
                          <small>12:00 PM · Lucía Navarro</small>
                        </span>
                        <button type="button" class="check" role="checkbox" aria-checked="false" aria-label="Done: Proposal walkthrough"><svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></button>
                      </li>
                      <li class="">
                        <span class="mtile mtile--sm" title="To-do" data-h="3">
                          <svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Update CRM notes</b>
                          <small>2:00 PM · Lena Fischer</small>
                        </span>
                        <button type="button" class="check" role="checkbox" aria-checked="false" aria-label="Done: Update CRM notes"><svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></button>
                      </li>
                    </ul>
                  </section>
                </div>
                <div class="ov__row ov__row--b">
                  <section class="card hot">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Closing soonest</h2>
                        <small>6 deals</small>
                      </div>
                      <button type="button" class="ibtn" aria-label="Open the pipeline list"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <button type="button" class="hot__row"><span class="mtile mtile--sm" title="Rooftop array" data-h="0">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M4.5 12.5h15l2 7.5h-19zM3.5 16.2h17M9.5 12.5 8.5 20M14.5 12.5l1 7.5"></path><path d="M12 3v2.5M6.5 5.2l1.4 1.4M17.5 5.2l-1.4 1.4M8.8 10a3.4 3.4 0 0 1 6.4 0"></path></svg>
                      </span><span class="cell__text">
                        <b>Rooftop array · Plant 2</b>
                        <small>Brightwater Foods · Dec 10</small>
                      </span><span class="pill pill--warn">Negotiation</span><b class="hot__v">$113k</b></button>
                    <button type="button" class="hot__row"><span class="mtile mtile--sm" title="Rooftop array" data-h="0">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M4.5 12.5h15l2 7.5h-19zM3.5 16.2h17M9.5 12.5 8.5 20M14.5 12.5l1 7.5"></path><path d="M12 3v2.5M6.5 5.2l1.4 1.4M17.5 5.2l-1.4 1.4M8.8 10a3.4 3.4 0 0 1 6.4 0"></path></svg>
                      </span><span class="cell__text">
                        <b>Rooftop array</b>
                        <small>Tanaka Precision · Dec 11</small>
                      </span><span class="pill pill--warn">Negotiation</span><b class="hot__v">$210k</b></button>
                    <button type="button" class="hot__row"><span class="mtile mtile--sm" title="Carport canopy" data-h="5">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5"></path><path d="M3.5 12h17v4.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1zM6.5 17.5v1.5M17.5 17.5v1.5M7.5 14.5h.01M16.5 14.5h.01"></path></svg>
                      </span><span class="cell__text">
                        <b>Staff car park canopy</b>
                        <small>Tanaka Precision · Dec 14</small>
                      </span><span class="pill pill--info">Qualified</span><b class="hot__v">$173k</b></button>
                    <button type="button" class="hot__row"><span class="mtile mtile--sm" title="Energy audit" data-h="4">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M4 16.5a8 8 0 1 1 16 0"></path><path d="m12 16.5 4-5M7 16.5h.01M17 16.5h.01"></path></svg>
                      </span><span class="cell__text">
                        <b>Energy audit</b>
                        <small>Alder Brewing Co. · Dec 23</small>
                      </span><span class="pill pill--warn">Negotiation</span><b class="hot__v">$9.8k</b></button>
                    <button type="button" class="hot__row"><span class="mtile mtile--sm" title="Service plan" data-h="3">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M12 3.5 4.5 6v5.5c0 4.6 3.2 7.8 7.5 9 4.3-1.2 7.5-4.4 7.5-9V6z"></path><path d="m9 12 2 2 4-4"></path></svg>
                      </span><span class="cell__text">
                        <b>Service plan</b>
                        <small>Marshall Auto Group · Dec 23</small>
                      </span><span class="pill pill--info">Site survey</span><b class="hot__v">$15k</b></button>
                    <button type="button" class="hot__row"><span class="mtile mtile--sm" title="Rooftop array" data-h="0">
                        <svg class="ico" viewBox="0 0 24 24"><path d="M4.5 12.5h15l2 7.5h-19zM3.5 16.2h17M9.5 12.5 8.5 20M14.5 12.5l1 7.5"></path><path d="M12 3v2.5M6.5 5.2l1.4 1.4M17.5 5.2l-1.4 1.4M8.8 10a3.4 3.4 0 0 1 6.4 0"></path></svg>
                      </span><span class="cell__text">
                        <b>Rooftop array · Plant 3</b>
                        <small>Brightwater Foods · Dec 28</small>
                      </span><span class="pill pill--plain">New lead</span><b class="hot__v">$97k</b></button>
                  </section>
                  <section class="card">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Pipeline by stage</h2>
                        <small>$2,898,110</small>
                      </div>
                      <button type="button" class="ibtn" aria-label="Open the pipeline board"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <div class="stg">
                      <a class="stg__row" href="https://demo.codeandchill.store/clivo/pipeline/list?stage=lead">
                        <span class="stg__l"><b>New lead</b><small>7 deals</small></span>
                        <span class="stg__bar stg__bar--0">
                          <i style="translate: none; rotate: none; scale: none; transform: scale(0.696, 1);"></i>
                        </span>
                        <b class="stg__v">$519k</b>
                      </a>
                      <a class="stg__row" href="https://demo.codeandchill.store/clivo/pipeline/list?stage=qualified">
                        <span class="stg__l"><b>Qualified</b><small>7 deals</small></span>
                        <span class="stg__bar stg__bar--1">
                          <i style="translate: none; rotate: none; scale: none; transform: scale(0.992, 1);"></i>
                        </span>
                        <b class="stg__v">$740k</b>
                      </a>
                      <a class="stg__row" href="https://demo.codeandchill.store/clivo/pipeline/list?stage=survey">
                        <span class="stg__l"><b>Site survey</b><small>7 deals</small></span>
                        <span class="stg__bar stg__bar--2">
                          <i style="translate: none; rotate: none; scale: none; transform: scale(0.645, 1);"></i>
                        </span>
                        <b class="stg__v">$481k</b>
                      </a>
                      <a class="stg__row" href="https://demo.codeandchill.store/clivo/pipeline/list?stage=proposal">
                        <span class="stg__l"><b>Proposal</b><small>7 deals</small></span>
                        <span class="stg__bar stg__bar--3">
                          <i style="translate: none; rotate: none; scale: none; transform: scale(0.554, 1);"></i>
                        </span>
                        <b class="stg__v">$413k</b>
                      </a>
                      <a class="stg__row" href="https://demo.codeandchill.store/clivo/pipeline/list?stage=negotiation">
                        <span class="stg__l"><b>Negotiation</b><small>7 deals</small></span>
                        <span class="stg__bar stg__bar--4">
                          <i style="translate: none; rotate: none; scale: none; transform: translate(0px, 0px);"></i>
                        </span>
                        <b class="stg__v">$746k</b>
                      </a>
                    </div>
                  </section>
                  <section class="card">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Quota race</h2>
                        <small>this quarter</small>
                      </div>
                      <button type="button" class="ibtn" aria-label="Open quotas"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <ul class="race">
                      <li class="is-me">
                        <span class="race__n">1</span>
                        <span class="av av--sm">
                          <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg">
                        </span>
                        <span class="race__main">
                          <span class="race__top">
                            <b>Maya</b>
                            <small>126%</small>
                          </span>
                          <span class="race__track">
                            <i class="race__fill" style="translate: none; rotate: none; scale: none; transform: translate(0px, 0px);"></i>
                          </span>
                        </span>
                      </li>
                      <li class="">
                        <span class="race__n">2</span>
                        <span class="av av--sm">
                          <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/jonas.jpg">
                        </span>
                        <span class="race__main">
                          <span class="race__top">
                            <b>Jonas</b>
                            <small>59%</small>
                          </span>
                          <span class="race__track">
                            <i class="race__fill" style="translate: none; rotate: none; scale: none; transform: scale(0.587, 1);"></i>
                          </span>
                        </span>
                      </li>
                      <li class="">
                        <span class="race__n">3</span>
                        <span class="av av--sm">
                          <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/priya.jpg">
                        </span>
                        <span class="race__main">
                          <span class="race__top">
                            <b>Priya</b>
                            <small>29%</small>
                          </span>
                          <span class="race__track">
                            <i class="race__fill" style="translate: none; rotate: none; scale: none; transform: scale(0.288, 1);"></i>
                          </span>
                        </span>
                      </li>
                      <li class="">
                        <span class="race__n">4</span>
                        <span class="av av--sm">
                          <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/kwame.jpg">
                        </span>
                        <span class="race__main">
                          <span class="race__top">
                            <b>Kwame</b>
                            <small>12%</small>
                          </span>
                          <span class="race__track">
                            <i class="race__fill" style="translate: none; rotate: none; scale: none; transform: scale(0.118, 1);"></i>
                          </span>
                        </span>
                      </li>
                      <li class="">
                        <span class="race__n">5</span>
                        <span class="av av--sm">
                          <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/theo.jpg">
                        </span>
                        <span class="race__main">
                          <span class="race__top">
                            <b>Theo</b>
                            <small>9%</small>
                          </span>
                          <span class="race__track">
                            <i class="race__fill" style="translate: none; rotate: none; scale: none; transform: scale(0.091, 1);"></i>
                          </span>
                        </span>
                      </li>
                    </ul>
                  </section>
                </div>
                <div class="ov__row ov__row--c">
                  <section class="card">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Latest activity</h2>
                      </div>
                      <button type="button" class="ibtn" aria-label="Open activity"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <ul class="feed">
                      <li>
                        <span class="feed__ico feed__ico--email">
                          <svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"></rect><path d="m4 7 8 6 8-6"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Valeria Ortega replied</b>
                          <small>Plant 2 — interconnect timing</small>
                        </span>
                        <span class="feed__who">
                          <span class="av av--sm">
                            <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg">
                          </span>
                          <small>2 h ago</small>
                        </span>
                      </li>
                      <li>
                        <span class="feed__ico feed__ico--contact">
                          <svg class="ico" viewBox="0 0 24 24"><circle cx="10" cy="8.5" r="3.8"></circle><path d="M3 20c.8-3.8 3.4-6 7-6 1.7 0 3.2.5 4.3 1.4M18 13v6M15 16h6"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>New lead: Aiko Tanaka</b>
                          <small>Website form · Tanaka Precision</small>
                        </span>
                        <span class="feed__who">
                          <span class="av av--sm">
                            <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/jonas.jpg">
                          </span>
                          <small>10 h ago</small>
                        </span>
                      </li>
                      <li>
                        <span class="feed__ico feed__ico--call">
                          <svg class="ico" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Call with Valeria Ortega</b>
                          <small>Valeria wants a phased Plant 2 option before the January board.</small>
                        </span>
                        <span class="feed__who">
                          <span class="av av--sm">
                            <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg">
                          </span>
                          <small>Yesterday, 9:45 PM</small>
                        </span>
                      </li>
                      <li>
                        <span class="feed__ico feed__ico--deal">
                          <svg class="ico" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5v5.5l-4 1.5v-7z"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Battery retrofit moved to Proposal</b>
                          <small>$213,000 · Brightwater Foods</small>
                        </span>
                        <span class="feed__who">
                          <span class="av av--sm">
                            <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg">
                          </span>
                          <small>Yesterday, 3:10 PM</small>
                        </span>
                      </li>
                      <li>
                        <span class="feed__ico feed__ico--task">
                          <svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>EV hub survey debrief done</b>
                        </span>
                        <span class="feed__who">
                          <span class="av av--sm">
                            <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/priya.jpg">
                          </span>
                          <small>Yesterday, 1:40 PM</small>
                        </span>
                      </li>
                      <li>
                        <span class="feed__ico feed__ico--invoice">
                          <svg class="ico" viewBox="0 0 24 24"><path d="M6 3.5h12v17l-2.2-1.4-1.9 1.4-1.9-1.4-1.9 1.4-1.9-1.4L6 20.5z"></path><path d="M9 8h6M9 11.5h6M9 15h3.5"></path></svg>
                        </span>
                        <span class="cell__text">
                          <b>Invoice NL-2310 paid</b>
                          <small>Casa Verde Hotels</small>
                        </span>
                        <span class="feed__who">
                          <span class="av av--sm">
                            <img alt="" width="28" height="28" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg">
                          </span>
                          <small>Yesterday, 10:04 AM</small>
                        </span>
                      </li>
                    </ul>
                  </section>
                  <section class="card mailp">
                    <div class="chead">
                      <div class="chead__text">
                        <h2>Inbox</h2>
                        <small>3 unread</small>
                      </div>
                      <button type="button" class="ibtn" aria-label="Open the inbox"><svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"></path></svg></button>
                    </div>
                    <ul>
                      <li>
                        <a href="https://demo.codeandchill.store/clivo/inbox?t=m1" class="is-unread">
                          <span class="av">
                            <img alt="" width="36" height="36" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/valeria.jpg">
                          </span>
                          <span class="cell__text">
                            <b>Valeria Ortega</b>
                            <small>Plant 2 — interconnect timing</small>
                            <span class="mailp__body">Thanks Maya. If the dates slip past February our board would rather phase the array. Can Jonas price a 220 kW first phase so we have both options on the table for the review?</span>
                          </span>
                          <small class="mailp__t">2 h ago</small>
                        </a>
                      </li>
                      <li>
                        <a href="https://demo.codeandchill.store/clivo/inbox?t=m2" class="is-unread">
                          <span class="av">
                            <img alt="" width="36" height="36" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/daniel.jpg">
                          </span>
                          <span class="cell__text">
                            <b>Daniel Okoye</b>
                            <small>Harborline — warehouse 4 roof report</small>
                            <span class="mailp__body">Morning. Our structural engineer signed off warehouse 4. Report attached. Next step on your side?</span>
                          </span>
                          <small class="mailp__t">2 h ago</small>
                        </a>
                      </li>
                      <li>
                        <a href="https://demo.codeandchill.store/clivo/inbox?t=m4" class="is-unread">
                          <span class="av">
                            <img alt="" width="36" height="36" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/amara.jpg">
                          </span>
                          <span class="cell__text">
                            <b>Amara Nwosu</b>
                            <small>Corwin Health — sustainability report data</small>
                            <span class="mailp__body">Could you export the generation figures for our three live clinics, January to November? We publish our ESG report on the 15th.</span>
                          </span>
                          <small class="mailp__t">Yesterday, 11:05 AM</small>
                        </a>
                      </li>
                      <li>
                        <a href="https://demo.codeandchill.store/clivo/inbox?t=m3" class="">
                          <span class="av">
                            <img alt="" width="36" height="36" src="https://demo.codeandchill.store/clivo/photos/356-clivo/people/lucia.jpg">
                          </span>
                          <span class="cell__text">
                            <b>Lucía Navarro</b>
                            <small>Casa Verde — invoice NL-2291</small>
                            <span class="mailp__body">Of course — reissued with PO CV-7781, it is in your inbox now.</span>
                          </span>
                          <small class="mailp__t">Yesterday, 5:02 PM</small>
                        </a>
                      </li>
                    </ul>
                  </section>
                </div>
              </div>
            </div>
          </main>
        </div>
        <nav class="tabbar" aria-label="Quick">
          <span class="tabbar__row"><a href="https://demo.codeandchill.store/clivo/overview" aria-current="page"><svg class="ico" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"></rect><rect x="13" y="4" width="7" height="7" rx="2"></rect><rect x="4" y="13" width="7" height="7" rx="2"></rect><rect x="13" y="13" width="7" height="7" rx="2"></rect></svg>Overview</a><a href="https://demo.codeandchill.store/clivo/contacts"><svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.5"></circle><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5"></path><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.8c1.8.6 3 2.2 3.5 4.7"></path></svg>Contacts</a><a href="https://demo.codeandchill.store/clivo/pipeline"><svg class="ico" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5v5.5l-4 1.5v-7z"></path></svg>Pipeline</a><a href="https://demo.codeandchill.store/clivo/inbox"><svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"></rect><path d="m4 7 8 6 8-6"></path></svg>Inbox</a><button type="button" class="tabbar__more"><svg class="ico" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.3"></circle><circle cx="12" cy="12" r="1.3"></circle><circle cx="18.5" cy="12" r="1.3"></circle></svg>More</button></span>
          <span class="tabbar__pill" style="opacity: 0;"><span class="tabbar__copy"><span><svg class="ico" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"></rect><rect x="13" y="4" width="7" height="7" rx="2"></rect><rect x="4" y="13" width="7" height="7" rx="2"></rect><rect x="13" y="13" width="7" height="7" rx="2"></rect></svg>Overview</span><span><svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.5"></circle><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5"></path><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.8c1.8.6 3 2.2 3.5 4.7"></path></svg>Contacts</span><span><svg class="ico" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5v5.5l-4 1.5v-7z"></path></svg>Pipeline</span><span><svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"></rect><path d="m4 7 8 6 8-6"></path></svg>Inbox</span><span><svg class="ico" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.3"></circle><circle cx="12" cy="12" r="1.3"></circle><circle cx="18.5" cy="12" r="1.3"></circle></svg>More</span></span></span>
        </nav>
```

=== sections/05-part.html ===
```html
<a class="cc-preview-pill" href="https://codeandchill.store/checkout?item=clivo&amp;ref=preview" rel="noopener" aria-label="Buy the Clivo template on Code and Chill">
      <span class="cc-preview-pill__long">Buy this template →</span>
      <span class="cc-preview-pill__short">Buy it →</span>
    </a>
```

=== styles.css ===
```css
@font-face{font-family: Urbanist;src: url("https://demo.codeandchill.store/clivo/fonts/urbanist/urbanist-latin.woff2") format("woff2");font-weight: 400 700;font-style: normal;font-display: swap}
:root{--font: "Urbanist", system-ui, -apple-system, "Segoe UI", sans-serif;--font-head: var(--font);--text-scale: 1;--fs-2xs: calc(11px * var(--text-scale));--fs-xs: calc(12px * var(--text-scale));--fs-sm: calc(12.5px * var(--text-scale));--fs-md: calc(13.5px * var(--text-scale));--fs-base: calc(14px * var(--text-scale));--fs-lg: calc(15px * var(--text-scale));--fs-xl: calc(17px * var(--text-scale));--fs-4xl: calc(26px * var(--text-scale));--fs-display: calc(34px * var(--text-scale));--fs-title: calc(clamp(28px, 2.6vw, 38px) * var(--text-scale));--radius: 22px;--pad: 18px;--gap: 14px;--ring-w: 2px;--glow: 0;--top-h: 78px;--rail-w: 62px;--rail-btn: 48px;--rail-pad: 7px;--rail-open: 228px;--rail-space: var(--rail-w);--maxw: 1500px;--side: 26px;--h0: oklch(90% .05 250);--h1: oklch(90% .05 200);--h2: oklch(92% .06 100);--h3: oklch(90% .05 150);--h4: oklch(90% .045 60);--h5: oklch(90% .03 280);--hi0: oklch(42% .1 255);--hi1: oklch(42% .07 205);--hi2: oklch(45% .08 100);--hi3: oklch(42% .08 150);--hi4: oklch(45% .09 60);--hi5: oklch(42% .05 260);--mono-ink: #111316;--ground: var(--bg-l,#dfe5ec);--card: var(--card-l,#e9edf1);--card-2: var(--card-2-l,#f3f5f7);--card-3: #1113160e;--card-glass: var(--card-glass-l,#f0f3f69e);--edge: #ffffffb3;--ink: #111316;--ink-2: #33383e;--muted: var(--muted-l,#5c636a);--line: #11131614;--line-2: #11131626;--shadow: 0 1px 2px #1e2d3c0a, 0 12px 30px -22px #1e2d3c38;--shadow-lg: 0 2px 8px #11131614, 0 34px 70px -26px #1e2d3c57;--action: #111316;--action-ink: #f6f7f8;--rail: var(--rail-l,#1c1b10);--accent-rail: var(--accent-rail-l,#3355f1);--accent-rail-ink: var(--on-accent-rail-l,#fff);--accent: var(--accent-l,#2c4ff0);--accent-soft: var(--accent-tint-l,#2c4ff01f);--accent-ink: var(--on-accent-l,#fff);--accent2: var(--accent2-l,#ebe44c);--accent2-soft: var(--accent2-tint-l,#ebe44c4d);--accent2-ink: var(--on-accent2-l,#111316);--t-blue: var(--accent);--t-blue-ink: var(--accent-ink);--t-lemon: var(--accent2);--t-lemon-ink: var(--accent2-ink);--t-teal: color-mix(in oklab, var(--accent) 16%, #367584);--t-teal-ink: #fff;--t-sand: color-mix(in oklab, var(--accent2) 30%, #d4cfba);--t-sand-ink: #111316;--t-ink: #0f1012;--t-ink-ink: #f4f5f6;--bad: #b8362a;--warn: #94560a;--info: #2d5f8f;--warn-soft: #c47a1426;--info-soft: #2d5f8f1f;color-scheme: light}
[data-theme="dark"]{--ground: var(--bg-d,#0e1114);--card: var(--card-d,#181c20);--card-2: var(--card-2-d,#21262b);--card-3: #e8eef412;--card-glass: var(--card-glass-d,#181c20b3);--edge: #e8eef40f;--ink: #eef1f4;--ink-2: #c9d0d7;--muted: var(--muted-d,#98a1a9);--line: #e8eef414;--line-2: #e8eef429;--shadow: 0 1px 2px #0000004d, 0 14px 34px -18px #000c;--shadow-lg: 0 2px 8px #0006, 0 40px 80px -28px #000000e6;--action: #eef1f4;--action-ink: #111316;--rail: var(--rail-d,#050505);--accent-rail: var(--accent-rail-d,#6d8cff);--accent-rail-ink: var(--on-accent-rail-d,#111316);--accent: var(--accent-d,#6d8cff);--accent-soft: var(--accent-tint-d,#6d8cff2e);--accent-ink: var(--on-accent-d,#0b1230);--accent2: var(--accent2-d,#e3dc55);--accent2-soft: var(--accent2-tint-d,#e3dc5529);--accent2-ink: var(--on-accent2-d,#111316);--t-teal: color-mix(in oklab, var(--accent) 14%, #2f6b79);--t-sand: color-mix(in oklab, var(--accent2) 24%, #b9b399);--t-ink: #e8ecef;--t-ink-ink: #111316;--bad: #ff8b7e;--warn: #f2b25e;--info: #9cc0e6;--warn-soft: #f2b25e26;--info-soft: #9cc0e624;--h0: oklch(34% .05 250);--h1: oklch(34% .045 200);--h2: oklch(36% .05 100);--h3: oklch(34% .045 150);--h4: oklch(36% .05 60);--h5: oklch(34% .03 280);--hi0: oklch(86% .08 250);--hi1: oklch(86% .06 200);--hi2: oklch(88% .08 100);--hi3: oklch(86% .07 150);--hi4: oklch(87% .08 60);--hi5: oklch(86% .04 280);--mono-ink: #eef1f4;color-scheme: dark}
[data-density="compact"]{--pad: 14px;--gap: 10px}
*,::before,::after{box-sizing: border-box}
html{text-size-adjust: 100%;background: var(--ground)}
body{background: var(--ground);color: var(--ink);font-variant-numeric: tabular-nums;-webkit-font-smoothing: antialiased;margin: 0px}
button{font: inherit;color: inherit}
button{cursor: pointer;background: 0px 0px;border: 0px;padding: 0px}
a{color: inherit;text-decoration: none}
img{max-width: 100%;display: block}
svg{flex: 0 0 auto}
h1,h2,p{margin: 0px}
h1{font-family: var(--font-head)}
small{font-size: var(--fs-xs)}
[hidden]{display: none !important}
::selection{background: var(--accent-soft)}
:focus{outline: none}
:focus-visible{outline: var(--ring-w) solid var(--accent);outline-offset: 2px;border-radius: 8px}
.skip{z-index: 100;background: var(--action);color: var(--action-ink);border-radius: 10px;padding: 10px 14px;font-weight: 600;position: fixed;top: -60px;left: 12px}
.skip:focus{top: 12px}
.ico{fill: none;stroke: currentcolor;stroke-width: 1.7px;stroke-linecap: round;stroke-linejoin: round;width: 20px;height: 20px}
.ico--sm{width: 16px;height: 16px}
.word{vertical-align: top;margin-bottom: -0.08em;padding-bottom: 0.08em;display: inline-block;overflow: hidden}
.ch{display: inline-block}
.dot{background: var(--accent);border-radius: 50%;flex: 0 0 auto;width: 9px;height: 9px;display: inline-block}
.dot--b{background: var(--accent2)}
.app{isolation: isolate;background: var(--ground);flex-direction: column;height: 100dvh;display: flex;position: relative}
.scroll{scrollbar-gutter: stable;overscroll-behavior: contain;flex: 1 1 0%;min-height: 0px;position: relative;overflow: clip auto}
.content{width: 100%;max-width: calc(var(--maxw) + var(--rail-space) + 60px);padding: 4px var(--side) 34px calc(var(--rail-space) + var(--side) + 30px);min-width: 0px;margin: 0px auto}
@media (width >= 1200px){html[data-rail="open"]{--rail-space: calc(var(--rail-open) - 10px)}
}
.top{z-index: 20;height: var(--top-h);padding: 0 max(var(--side), calc((100% - var(--maxw) - var(--rail-w) - 60px) / 2 + var(--side)));flex: 0 0 auto;grid-template-columns: minmax(0px, 1fr) auto minmax(0px, 1fr);align-items: center;gap: 14px;display: grid;position: relative}
.brand{border-radius: 99px;justify-self: start;align-items: center;gap: 12px;min-width: 0px;padding: 4px 10px 4px 4px;display: inline-flex}
.brand:hover{background: var(--card-3)}
.brand b{font-family: var(--font-head);font-size: calc(21px * var(--text-scale));letter-spacing: -0.02em;white-space: nowrap;font-weight: 700}
.mark{background: var(--action);width: 38px;height: 38px;color: var(--action-ink);border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid}
.mark .ico{stroke-width: 2.6px;width: 22px;height: 22px}
.tools{justify-self: end;align-items: center;gap: 8px;display: flex}
.rbtn{width: 40px;height: 40px;color: var(--ink);background: var(--card-3);box-shadow: inset 0 0 0 1px var(--line);border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid;position: relative}
.rbtn:hover{background: var(--card);box-shadow: inset 0 0 0 1px var(--line-2)}
.rbtn .ico{width: 18px;height: 18px}
.rbtn__dot{background: var(--bad);width: 7px;height: 7px;box-shadow: 0 0 0 2px var(--ground);border-radius: 50%;position: absolute;top: 9px;right: 10px}
.rbtn[aria-current="page"]{background: var(--action);color: var(--action-ink);box-shadow: none}
.me{border-radius: 50%;flex: 0 0 auto;place-items: center;width: 44px;height: 44px;display: grid}
.me .av{width: 40px;height: 40px;box-shadow: 0 0 0 2px var(--ground), 0 0 0 3px var(--line-2)}
.top .top__menu,.top__page{display: none}
.thm{overflow: hidden}
.thm .ico{margin: -9px 0px 0px -9px;position: absolute;top: 50%;left: 50%}
.pnav{border-radius: 99px;padding: 4px;display: flex;position: relative}
.pnav__row{gap: 2px;display: flex}
.pnav a,.pnav__copy > span{height: 40px;font-size: var(--fs-md);white-space: nowrap;color: var(--ink-2);border-radius: 99px;justify-content: center;align-items: center;gap: 8px;padding: 0px 17px;font-weight: 600;display: inline-flex}
.pnav a:not([aria-current="page"]):hover{color: var(--ink);background: var(--card-3)}
.pnav__pill{pointer-events: none;opacity: 0;background: var(--action);box-shadow: 0 10px 20px -12px #0000008c, 0 0 calc(var(--glow) * 60px) color-mix(in srgb, var(--accent) 70%, transparent);position: absolute;inset: 0px}
.pnav__copy{gap: 2px;padding: 4px;display: flex;position: absolute;inset: 0px}
.pnav__copy > span{color: var(--action-ink)}
.rail{z-index: 25;left: max(16px, calc((100vw - var(--maxw) - var(--rail-w) - 60px) / 2 + 16px));top: calc(var(--top-h) + 4px);max-height: 780px;width: var(--rail-open);padding: var(--rail-pad);border-radius: calc(var(--rail-w) / 2);background: var(--rail);box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rail) 70%, #fff 9%);clip-path: inset(0 calc(var(--rail-open) - var(--rail-w)) 0 0 round calc(var(--rail-w) / 2));flex-direction: column;gap: 6px;margin-block: auto;display: flex;position: fixed;bottom: 18px}
html[data-rail="open"] .rail{clip-path: inset(0 0 0 0 round calc(var(--rail-w) / 2))}
.rail__nav{flex: 1 1 0%;min-height: 0px;display: flex;position: relative}
.rail__row,.rail__copy{flex-direction: column;flex: 1 1 0%;justify-content: space-between;gap: 4px;display: flex}
.rail__copy{position: absolute;inset: 0px}
.rail__it{width: 100%;height: var(--rail-btn);color: rgb(185, 189, 180);font-size: var(--fs-md);white-space: nowrap;text-align: left;border-radius: 99px;flex: 0 0 auto;align-items: center;gap: 8px;font-weight: 600;display: flex}
.rail__ico{width: var(--rail-btn);height: var(--rail-btn);border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid;position: relative}
.rail .ico{width: 21px;height: 21px}
.rail__lbl{opacity: 0}
html:not([data-rail="open"]) .rail__it{width: var(--rail-btn);overflow: hidden}
html[data-rail="open"] .rail__lbl{opacity: 1}
html:not([data-rail="open"]) .rail__it:not([aria-current="page"]):hover .rail__ico,html[data-rail="open"] .rail__it:not([aria-current="page"]):hover{color: rgb(255, 255, 255);background: rgba(255, 255, 255, 0.09)}
html:not([data-rail="open"]) .rail__it:hover{color: rgb(255, 255, 255)}
.rail__pill{z-index: 2;pointer-events: none;opacity: 0;background: var(--accent-rail);position: absolute;inset: 0px}
.rail__copy .rail__it{color: var(--accent-rail-ink)}
.rail__sep{height: 1px;margin: 0 calc(var(--rail-btn) * .22);width: calc(var(--rail-btn) * .56);background: rgba(255, 255, 255, 0.12);flex: 0 0 auto}
html[data-rail="open"] .rail__sep{width: auto}
.rail__toggle .ico{transition: none}
.rail__badge{background: var(--accent2);width: 8px;height: 8px;box-shadow: 0 0 0 2px var(--rail);border-radius: 50%;position: absolute;top: 9px;right: 9px}
.rail__kbd{opacity: 0.55;font-size: var(--fs-2xs);margin-left: auto;margin-right: 12px}
.ibtn{width: 38px;height: 38px;color: var(--ink);box-shadow: inset 0 0 0 1px var(--line-2);background: 0px 0px;border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid;position: relative}
.ibtn:hover{background: var(--card-2)}
.ibtn .ico{width: 17px;height: 17px}
.ibtn[aria-pressed="true"]{background: var(--action);color: var(--action-ink);box-shadow: none}
.btn{height: 40px;font-size: var(--fs-md);white-space: nowrap;color: var(--ink);box-shadow: inset 0 0 0 1px var(--line-2);background: 0px 0px;border-radius: 99px;justify-content: center;align-items: center;gap: 8px;padding: 0px 16px;font-weight: 600;display: inline-flex}
.btn:hover{background: var(--card-2)}
.btn svg{width: 17px;height: 17px}
.btn--primary{background: var(--action);color: var(--action-ink);box-shadow: 0 10px 22px -14px #0009, 0 0 calc(var(--glow) * 60px) color-mix(in srgb, var(--accent) 70%, transparent)}
.btn--primary:hover{background: color-mix(in srgb, var(--action) 84%, var(--ground))}
.btn:disabled{opacity: 0.45;cursor: not-allowed}
.card{background: var(--card);border-radius: var(--radius);min-width: 0px;box-shadow: inset 0 0 0 1px var(--edge), var(--shadow);padding: var(--pad);position: relative}
[data-surface="glass"] .card{background: var(--card-glass);backdrop-filter: blur(18px) saturate(1.3)}
.chead{align-items: center;gap: 8px;min-height: 38px;margin-bottom: 14px;display: flex}
.chead__text{flex-wrap: wrap;flex: 1 1 0%;align-items: baseline;gap: 8px;min-width: 0px;display: flex}
.chead h2{font-family: var(--font-head);font-size: var(--fs-lg);letter-spacing: -0.005em;font-weight: 600;line-height: 1.25}
.chead small{color: var(--muted);font-size: var(--fs-sm);font-weight: 500}
.page{min-width: 0px;container: page / inline-size}
.pill{height: 24px;font-size: var(--fs-xs);white-space: nowrap;background: var(--card-3);color: var(--ink-2);border-radius: 99px;align-items: center;gap: 6px;padding: 0px 9px;font-weight: 600;display: inline-flex}
.pill::before{content: "";background: currentcolor;border-radius: 50%;width: 6px;height: 6px}
.pill--plain::before{display: none}
.pill--warn{background: var(--warn-soft);color: var(--warn)}
.pill--info{background: var(--info-soft);color: var(--info)}
.av{width: 36px;height: 36px;font-size: var(--fs-xs);color: var(--mono-ink);background: var(--h0);border-radius: 50%;flex: 0 0 auto;place-items: center;font-weight: 700;display: grid;position: relative}
.av img{object-fit: cover;border-radius: inherit;width: 100%;height: 100%}
.av--sm{width: 28px;height: 28px;font-size: var(--fs-2xs)}
.mtile{background: var(--h0);width: 40px;height: 40px;color: var(--hi0);border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid}
.mtile svg{stroke-width: 1.9px;width: 19px;height: 19px}
.mtile--sm{width: 32px;height: 32px}
.mtile--sm svg{width: 16px;height: 16px}
.mtile[data-h="1"]{background: var(--h1);color: var(--hi1)}
.mtile[data-h="2"]{background: var(--h2);color: var(--hi2)}
.mtile[data-h="3"]{background: var(--h3);color: var(--hi3)}
.mtile[data-h="4"]{background: var(--h4);color: var(--hi4)}
.mtile[data-h="5"]{background: var(--h5);color: var(--hi5)}
.seg{background: var(--card-3);box-shadow: inset 0 0 0 1px var(--line);border-radius: 99px;justify-self: start;padding: 3px;display: inline-flex;position: relative}
.seg__thumb{background: var(--card-2);pointer-events: none;opacity: 0;filter: drop-shadow(rgba(20, 30, 40, 0.16) 0px 1px 3px);position: absolute;inset: 0px}
[data-theme="dark"] .seg__thumb{background: rgb(52, 59, 66)}
.seg button{z-index: 1;height: 30px;font-size: var(--fs-sm);color: var(--muted);white-space: nowrap;border-radius: 99px;justify-content: center;align-items: center;gap: 6px;padding: 0px 13px;font-weight: 600;display: inline-flex;position: relative}
.seg button[aria-checked="true"]{color: var(--ink)}
.cell__text{min-width: 0px}
.cell__text b{white-space: nowrap;text-overflow: ellipsis;font-weight: 600;display: block;overflow: hidden}
.cell__text small{color: var(--muted);white-space: nowrap;text-overflow: ellipsis;font-weight: 500;display: block;overflow: hidden}
.check{width: 22px;height: 22px;box-shadow: inset 0 0 0 1.5px var(--line-2);background: 0px 0px;border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid}
.check svg{stroke-width: 2.6px;opacity: 0;width: 13px;height: 13px}
.check[aria-checked="true"]{background: var(--accent);color: var(--accent-ink);box-shadow: none}
.check[aria-checked="true"] svg{opacity: 1}
.toasts{z-index: 80;pointer-events: none;flex-direction: column;gap: 8px;width: min(440px, -24px + 100vw);margin-left: max(-220px, 12px - 50vw);display: flex;position: fixed;bottom: 22px;left: 50%}
.btn[aria-busy="true"]{cursor: progress;opacity: 0.85}
.tabbar{display: none}
.legend{font-size: var(--fs-sm);color: var(--muted);flex-wrap: wrap;gap: 6px 14px;font-weight: 600;display: flex}
.legend span{align-items: center;gap: 6px;display: inline-flex}
.legend i{background: var(--accent);border-radius: 50%;width: 10px;height: 10px}
.dchart{touch-action: pan-y;border-radius: 12px;width: 100%;position: relative}
.dchart:focus-visible{outline-offset: 4px}
.dchart__svg{display: block;overflow: visible}
.dchart__grid{stroke: var(--line-2);stroke-width: 1px;stroke-dasharray: 3, 5}
.dchart__y,.dchart__x{fill: var(--muted);font-size: var(--fs-2xs);font-weight: 600}
.dchart__area--a{fill: var(--accent);fill-opacity: 0.14}
.dchart__area--b{fill: var(--accent2);fill-opacity: 0}
.dchart__line{fill: none;stroke-width: 2.6px;stroke-linecap: round;stroke-linejoin: round}
.dchart__line--a{stroke: var(--accent)}
.dchart__line--b{stroke: var(--ink);stroke-dasharray: 2, 6;stroke-width: 2.2px}
.dchart__cursor{stroke: var(--ink);stroke-width: 1.2px;stroke-dasharray: 3, 4;opacity: 0.45}
.dchart__dot{fill: var(--card);stroke-width: 3px}
.dchart__dot--a{stroke: var(--accent)}
.dchart__dot--b{stroke: var(--ink)}
.dchart__tip{background: var(--card-2);box-shadow: var(--shadow-lg), 0 0 0 1px var(--line);pointer-events: none;white-space: nowrap;font-size: var(--fs-xs);transform-origin: 50% 100%;border-radius: 12px;gap: 3px;padding: 9px 12px;display: grid;position: absolute}
.dchart__tip b{font-size: var(--fs-xs);color: var(--muted);font-weight: 700}
.dchart__tip span{align-items: center;gap: 6px;font-weight: 600;display: flex}
.dchart__tip em{margin-left: auto;padding-left: 10px;font-style: normal;font-weight: 700}
.dchart__tip .dot{width: 8px;height: 8px}
.dchart__tip .dot--b{background: var(--ink)}
.section-label{font-size: var(--fs-2xs);letter-spacing: 0.08em;text-transform: uppercase;color: var(--muted);margin: 18px 0px 8px;font-weight: 700}
.phead{flex-wrap: wrap;align-items: center;gap: 18px;margin: 4px 0px 18px;display: flex;position: relative}
.phead__text{flex: 1 1 260px;min-width: 0px}
.phead__eyebrow{font-size: var(--fs-sm);color: var(--muted);margin: 0px 0px 4px;font-weight: 600;display: block}
.phead h1{font-family: var(--font-head);font-size: var(--fs-title);letter-spacing: -0.025em;max-width: 20ch;font-weight: 600;line-height: 1.04}
.phead p{color: var(--muted);font-size: var(--fs-base);max-width: 70ch;margin-top: 6px}
.phead__actions{flex-wrap: wrap;align-items: center;gap: 8px;display: flex}
@media (width <= 760px){.d-only{display: none !important}
.chead{flex-wrap: wrap}
.phead__actions{width: 100%}
.phead__actions > .btn{flex: 1 1 auto}
}
@media (hover: none), (pointer: coarse){.seg button{min-height: 40px}
.ibtn,.rbtn{width: 44px;height: 44px}
.check{position: relative}
.check::after{content: "";position: absolute;inset: -11px}
}
@media (width >= 1800px){:root{--maxw: 1800px;--gap: 18px;--pad: 22px;--top-h: 88px;--side: 34px}
[data-density="compact"]{--gap: 13px;--pad: 16px}
.pnav a,.pnav__copy > span{height: 44px;padding: 0px 22px}
}
@media (width >= 2300px){:root{--maxw: 2200px;--gap: 22px;--pad: 26px;--top-h: 96px;--side: 40px;--rail-w: 70px;--rail-btn: 56px;--rail-open: 252px}
[data-density="compact"]{--gap: 15px;--pad: 18px}
.pnav a,.pnav__copy > span{height: 48px;font-size: var(--fs-lg);padding: 0px 26px}
.rail .ico{width: 23px;height: 23px}
.rbtn{width: 48px;height: 48px}
.me,.me .av{width: 50px;height: 50px}
}
@media (width <= 1360px){.pnav a,.pnav__copy > span{padding: 0px 12px}
}
@media (width <= 1180px){.brand b{display: none}
.pnav a,.pnav__copy > span{font-size: var(--fs-sm);padding: 0px 10px}
}
@media (width <= 999px){:root{--side: 16px}
.top{gap: 8px}
.pnav a,.pnav__copy > span{height: 36px;padding: 0px 9px}
.tools .me{display: none}
}
@media (width <= 900px) and (width >= 761px){.top{grid-template-columns: minmax(0px, 1fr) auto;row-gap: 8px;height: auto;padding-top: 12px;padding-bottom: 6px}
.top .pnav{scrollbar-width: none;grid-area: 2 / 1 / auto / -1;justify-self: center;max-width: 100%;overflow-x: auto}
.brand b{display: inline}
}
@media (width <= 760px){:root{--gap: 12px;--pad: 15px;--side: 14px}
[data-density="compact"]{--gap: 10px;--pad: 13px}
.app{height: auto;min-height: 100dvh}
.scroll{scrollbar-gutter: auto;overflow: visible}
.content{padding: 4px var(--side) calc(98px + env(safe-area-inset-bottom))}
.rail{display: none}
.top{height: auto;min-height: 62px;padding: env(safe-area-inset-top) 10px 0 12px;background: var(--ground);box-shadow: 0 1px 0 var(--line);gap: 6px;display: flex;position: sticky;top: 0px}
.top .pnav{display: none}
.brand{flex: 1 1 0%;min-width: 0px}
.brand b{display: none}
.top__page{font-family: var(--font-head);font-size: var(--fs-xl);letter-spacing: -0.015em;white-space: nowrap;text-overflow: ellipsis;font-weight: 600;display: block;overflow: hidden}
.mark{width: 36px;height: 36px}
.tools{gap: 4px}
.rbtn{width: 44px;height: 44px}
.top .top__menu{display: grid}
.tabbar{z-index: 40;left: 10px;right: 10px;bottom: calc(10px + env(safe-area-inset-bottom));background: var(--rail);border-radius: 26px;grid-template-columns: repeat(5, minmax(0px, 1fr));padding: 6px;display: grid;position: fixed;box-shadow: rgba(10, 12, 14, 0.5) 0px 14px 30px -12px}
.tabbar__row{display: contents}
.tabbar a,.tabbar button{z-index: 1;height: 54px;font-size: var(--fs-2xs);color: rgb(181, 185, 176);border-radius: 20px;flex-direction: column;justify-content: center;align-items: center;gap: 3px;min-width: 0px;font-weight: 600;display: flex;position: relative}
.tabbar__pill{z-index: 2;pointer-events: none;opacity: 0;background: var(--accent-rail);position: absolute;inset: 0px}
.tabbar__copy{grid-template-columns: repeat(5, minmax(0px, 1fr));padding: 6px;display: grid;position: absolute;inset: 0px}
.tabbar__copy span{height: 54px;font-size: var(--fs-2xs);color: var(--accent-rail-ink);flex-direction: column;justify-content: center;align-items: center;gap: 3px;font-weight: 700;display: flex}
.phead{gap: 12px;margin: 8px 0px 14px}
.card{border-radius: calc(var(--radius) * .85)}
.toasts{bottom: calc(86px + env(safe-area-inset-bottom))}
}
@media (width <= 400px){.tools .thm{display: none}
}
@media (height <= 640px) and (width >= 761px){:root{--top-h: 62px}
.pnav a,.pnav__copy > span{height: 34px}
:root{--rail-w: 52px;--rail-btn: 40px;--rail-pad: 6px}
.rail{bottom: 10px}
.rail .ico{width: 19px;height: 19px}
.rail__row,.rail__copy{gap: 2px}
}
@media (prefers-reduced-motion: reduce){html:not([data-motion="full"]) *,html:not([data-motion="full"]) ::before,html:not([data-motion="full"]) ::after{transition-duration: 0.001ms !important;animation-duration: 0.001ms !important}
}
html[data-motion="calm"] *,html[data-motion="calm"] ::before,html[data-motion="calm"] ::after{transition-duration: 0.001ms !important;animation-duration: 0.001ms !important}
.dtile--blue{background: var(--t-blue);color: var(--t-blue-ink);box-shadow: none}
.dtile--teal{background: var(--t-teal);color: var(--t-teal-ink);box-shadow: none}
.dtile--ink{background: var(--t-ink);color: var(--t-ink-ink);box-shadow: none}
.dtile--lemon{background: var(--t-lemon);color: var(--t-lemon-ink);box-shadow: none}
.mini{margin: 0px;padding: 0px;list-style: none;display: grid}
.mini li{border-bottom: 1px solid var(--line);align-items: center;gap: 10px;min-width: 0px;padding: 9px 2px;display: flex}
.mini li:last-child{border-bottom: 0px}
.mini li .cell__text{flex: 1 1 0%}
@media (prefers-contrast: more){:root{--muted: var(--ink-2);--line: #1113164d;--line-2: #1113168c;--glow: 0 !important}
[data-theme="dark"]{--muted: var(--ink-2);--line: #e8eef44d;--line-2: #e8eef48c}
[data-surface="glass"] .card{background: var(--card) !important;backdrop-filter: none !important}
:focus-visible{outline-offset: 3px;outline-width: 3px !important}
.card,.seg,.btn,.ibtn,.rbtn,.pill{box-shadow: inset 0 0 0 1.5px var(--line-2) !important}
.pnav a[aria-current="page"]{text-underline-offset: 4px;text-decoration: underline}
.sig__top,.sig__foot{opacity: 1 !important}
}
@media (forced-colors: active){.card,.rail,.tabbar,.sig{border: 1px solid canvastext;color: canvastext !important;background: canvas !important}
.btn,.ibtn,.rbtn,.seg,.check,.me{border: 1px solid buttontext}
.pnav__pill,.seg__thumb,.tabbar__pill,.rail__pill{forced-color-adjust: none;background: highlight !important}
.pnav__copy > span,.tabbar__copy span,.rail__copy > span{color: highlighttext;forced-color-adjust: none}
.seg button[aria-checked="true"]{forced-color-adjust: none;color: highlighttext !important}
.check[aria-checked="true"],.ibtn[aria-pressed="true"]{color: highlighttext;forced-color-adjust: none;background: highlight}
.dchart__line,.dchart__area,.mtile,.av,.dot,.stg__bar i,.race__fill{forced-color-adjust: none}
:focus-visible{outline: 3px solid highlight !important}
}
.cc-preview-pill{position: fixed;right: max(16px,env(safe-area-inset-right));bottom: var(--cc-lift,max(16px,env(safe-area-inset-bottom)));z-index: 2147483647;display: inline-flex;align-items: center;gap: 8px;min-height: 44px;padding: 0px 14px;box-sizing: border-box;background: rgb(255, 92, 61);color: rgb(22, 22, 22);font: 600 12px / 1 ui-monospace, SFMono-Regular, Menlo, monospace;letter-spacing: 0.06em;text-transform: uppercase;text-decoration: none;border: 2px solid rgb(255, 255, 255);box-shadow: rgba(0, 0, 0, 0.35) 4px 4px 0px}
.cc-preview-pill:hover{background: rgb(255, 122, 95)}
.cc-preview-pill:focus-visible{outline: 3px solid rgb(22, 22, 22);outline-offset: 2px;box-shadow: rgb(255, 255, 255) 0px 0px 0px 7px}
.cc-preview-pill__short{display: none}
@media (max-width: 480px){.cc-preview-pill{right: max(10px,env(safe-area-inset-right));bottom: var(--cc-lift,max(10px,env(safe-area-inset-bottom)));padding: 0px 12px;font-size: 11px}
.cc-preview-pill__long{display: none}
.cc-preview-pill__short{display: inline}
}
.sigs{gap: var(--gap);margin-bottom: var(--gap);grid-template-columns: repeat(4, minmax(0px, 1fr));display: grid}
.sig{border-radius: var(--radius);flex-direction: column;gap: 6px;min-width: 0px;min-height: 138px;padding: 14px 14px 14px 18px;display: flex;position: relative}
.sig__top{font-size: var(--fs-sm);opacity: 0.88;justify-content: space-between;align-items: center;gap: 8px;font-weight: 600;display: flex}
.sig__go{width: 34px;height: 34px;box-shadow: color-mix(in srgb, currentcolor 35%, transparent 65%) 0px 0px 0px 1px inset;border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid}
.sig__go .ico{width: 16px;height: 16px}
.sig:hover .sig__go{background: color-mix(in srgb, currentcolor 14%, transparent 86%)}
.dtile--ink.sig .sig__go{color: rgb(17, 19, 22);box-shadow: none;background: rgb(255, 255, 255)}
[data-theme="dark"] .dtile--ink.sig .sig__go{color: rgb(255, 255, 255);background: rgb(17, 19, 22)}
.sig__v{font-family: var(--font-head);font-size: var(--fs-display);letter-spacing: -0.025em;margin-top: auto;font-weight: 600;line-height: 1}
.sig__foot{opacity: 0.82;white-space: nowrap;text-overflow: ellipsis;align-items: center;gap: 6px;font-weight: 600;display: flex;overflow: hidden}
.ov__row{gap: var(--gap);margin-bottom: var(--gap);align-items: start;display: grid}
.ov__row--a{grid-template-columns: minmax(0px, 1.85fr) minmax(280px, 1fr)}
.ov__row--b{grid-template-columns: minmax(0px, 1.3fr) minmax(0px, 1fr) minmax(0px, 1fr)}
.ov__row--c{grid-template-columns: minmax(0px, 1.4fr) minmax(0px, 1fr)}
.ov__legend{margin: -6px 0px 8px}
.dot--line{border-top: 2px dotted var(--ink);background: 0px 0px;border-radius: 0px;width: 14px;height: 0px}
.agenda .mini li{padding: 8px 2px}
.hot__row{text-align: left;border-radius: 14px;align-items: center;gap: 10px;width: calc(100% + 16px);margin: 0px -8px;padding: 9px 8px;display: flex}
.hot__row:hover{background: var(--card-2)}
.hot__row .cell__text{flex: 1 1 0%}
.hot__v{text-align: right;min-width: 54px;font-weight: 700}
.stg{gap: 6px;display: grid}
.stg__row{border-radius: 12px;grid-template-columns: 104px minmax(0px, 1fr) 52px;align-items: center;gap: 10px;margin: 0px -8px;padding: 7px 8px;display: grid}
.stg__row:hover{background: var(--card-2)}
.stg__l b{font-size: var(--fs-md);font-weight: 600;display: block}
.stg__l small{color: var(--muted)}
.stg__bar{background: var(--card-3);border-radius: 99px;height: 26px;position: relative;overflow: hidden}
.stg__bar i{border-radius: inherit;transform-origin: 0px center;background: var(--t-blue);position: absolute;inset: 0px}
.stg__bar--1 i{background: var(--t-teal)}
.stg__bar--2 i{background: var(--t-sand)}
.stg__bar--3 i{background: var(--t-lemon)}
.stg__bar--4 i{background: var(--t-ink)}
.stg__v{text-align: right;font-weight: 700}
.race{gap: 4px;margin: 0px;padding: 0px;list-style: none;display: grid}
.race li{border-radius: 14px;align-items: center;gap: 10px;margin: 0px -8px;padding: 8px;display: flex}
.race li.is-me{background: var(--accent2-soft)}
.race__n{text-align: center;width: 20px;color: var(--muted);font-weight: 700}
.race__main{flex: 1 1 0%;gap: 6px;min-width: 0px;display: grid}
.race__top{justify-content: space-between;display: flex}
.race__top small{color: var(--ink-2);font-weight: 700}
.race__track{background: var(--card-3);border-radius: 99px;height: 8px;position: relative;overflow: hidden}
.race__fill{border-radius: inherit;background: var(--accent);transform-origin: 0px center;position: absolute;inset: 0px}
.feed{margin: 0px;padding: 0px;list-style: none;display: grid}
.feed li{border-bottom: 1px solid var(--line);align-items: center;gap: 12px;min-width: 0px;padding: 10px 0px;display: flex}
.feed li:last-child{border-bottom: 0px}
.feed li .cell__text{flex: 1 1 0%}
.feed__ico{background: var(--card-2);width: 34px;height: 34px;box-shadow: inset 0 0 0 1px var(--line);border-radius: 50%;flex: 0 0 auto;place-items: center;display: grid}
.feed__ico .ico{width: 16px;height: 16px}
.feed__ico--deal{background: var(--t-blue);color: var(--t-blue-ink);box-shadow: none}
.feed__ico--email{background: var(--t-teal);color: var(--t-teal-ink);box-shadow: none}
.feed__ico--call{background: var(--t-sand);color: var(--t-sand-ink);box-shadow: none}
.feed__ico--invoice{background: var(--t-ink);color: var(--t-ink-ink);box-shadow: none}
.feed__ico--contact{background: var(--t-lemon);color: var(--t-lemon-ink);box-shadow: none}
.feed__who{flex: 0 0 auto;align-items: center;gap: 8px;display: flex}
.feed__who small{color: var(--muted);white-space: nowrap}
.mailp ul{gap: 2px;margin: 0px;padding: 0px;list-style: none;display: grid}
.mailp a{border-radius: 14px;align-items: flex-start;gap: 12px;margin: 0px -8px;padding: 10px 8px;display: flex}
.mailp a:hover{background: var(--card-2)}
.mailp a .cell__text{flex: 1 1 0%}
.mailp__body{color: var(--muted);font-size: var(--fs-sm);-webkit-line-clamp: 1;-webkit-box-orient: vertical;display: -webkit-box;overflow: hidden}
.mailp a.is-unread b::after{content: "";background: var(--accent);vertical-align: middle;border-radius: 50%;width: 7px;height: 7px;margin-left: 6px;display: inline-block}
.mailp__t{color: var(--muted);white-space: nowrap}
@container page (width <= 1180px){.ov__row--b{grid-template-columns: repeat(2, minmax(0px, 1fr))}
.ov__row--b > :first-child{grid-column: 1 / -1}
}
@container page (width <= 980px){.sigs{grid-template-columns: repeat(2, minmax(0px, 1fr))}
.ov__row--a,.ov__row--c{grid-template-columns: minmax(0px, 1fr)}
}
@container page (width <= 640px){.ov__row--b{grid-template-columns: minmax(0px, 1fr)}
.sig{min-height: 118px}
.sig__v{font-size: var(--fs-4xl)}
.feed__who small,.hot__row .pill{display: none}
}
@container page (width <= 380px){.sigs{grid-template-columns: minmax(0px, 1fr)}
}
.mailp ul{grid-template-columns: minmax(0px, 1fr)}
.mailp a,.mailp a .cell__text{min-width: 0px}
.mailp__t{flex: 0 0 auto}
.mailp__body{word-break: break-word;max-width: 100%}
@container page (width <= 480px){.mailp__t{display: none}
}
```

=== drawings/drawing-01.svg ===
```svg
<svg width="786" height="250" class="dchart__svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g><line x1="44" x2="776" y1="222" y2="222" class="dchart__grid"></line><text x="0" y="226" class="dchart__y">$0</text></g><g><line x1="44" x2="776" y1="170.5" y2="170.5" class="dchart__grid"></line><text x="0" y="174.5" class="dchart__y">$200k</text></g><g><line x1="44" x2="776" y1="119" y2="119" class="dchart__grid"></line><text x="0" y="123" class="dchart__y">$400k</text></g><g><line x1="44" x2="776" y1="67.5" y2="67.5" class="dchart__grid"></line><text x="0" y="71.5" class="dchart__y">$600k</text></g><g><line x1="44" x2="776" y1="16" y2="16" class="dchart__grid"></line><text x="0" y="20" class="dchart__y">$800k</text></g><path d="M44.0,149.5 C55.1,146.6 88.4,135.8 110.5,132.0 C132.7,128.2 154.9,123.2 177.1,126.7 C199.3,130.2 221.5,149.3 243.6,153.1 C265.8,156.8 288.0,155.5 310.2,149.5 C332.4,143.4 354.5,113.8 376.7,116.8 C398.9,119.7 421.1,161.3 443.3,167.1 C465.5,172.8 487.6,161.8 509.8,151.4 C532.0,140.9 554.2,116.7 576.4,104.3 C598.5,91.8 620.7,62.9 642.9,76.6 C665.1,90.2 687.3,163.5 709.5,186.3 C731.6,209.2 764.9,209.1 776.0,213.7 L776.0,222 L44,222 Z" class="dchart__area dchart__area--a" style="opacity: 1;"></path><path d="M44.0,113.8 C55.1,113.8 88.4,113.8 110.5,113.8 C132.7,113.8 154.9,113.8 177.1,113.8 C199.3,113.8 221.5,113.8 243.6,113.8 C265.8,113.8 288.0,113.8 310.2,113.8 C332.4,113.8 354.5,113.8 376.7,113.8 C398.9,113.8 421.1,113.8 443.3,113.8 C465.5,113.8 487.6,113.8 509.8,113.8 C532.0,113.8 554.2,113.8 576.4,113.8 C598.5,113.8 620.7,113.8 642.9,113.8 C665.1,113.8 687.3,113.8 709.5,113.8 C731.6,113.8 764.9,113.8 776.0,113.8 L776.0,222 L44,222 Z" class="dchart__area dchart__area--b" style="opacity: 1;"></path><line x1="709.4545454545454" x2="709.4545454545454" y1="16" y2="222" class="dchart__cursor"></line><path d="M44.0,149.5 C55.1,146.6 88.4,135.8 110.5,132.0 C132.7,128.2 154.9,123.2 177.1,126.7 C199.3,130.2 221.5,149.3 243.6,153.1 C265.8,156.8 288.0,155.5 310.2,149.5 C332.4,143.4 354.5,113.8 376.7,116.8 C398.9,119.7 421.1,161.3 443.3,167.1 C465.5,172.8 487.6,161.8 509.8,151.4 C532.0,140.9 554.2,116.7 576.4,104.3 C598.5,91.8 620.7,62.9 642.9,76.6 C665.1,90.2 687.3,163.5 709.5,186.3 C731.6,209.2 764.9,209.1 776.0,213.7" class="dchart__line dchart__line--a"></path><path d="M44.0,113.8 C55.1,113.8 88.4,113.8 110.5,113.8 C132.7,113.8 154.9,113.8 177.1,113.8 C199.3,113.8 221.5,113.8 243.6,113.8 C265.8,113.8 288.0,113.8 310.2,113.8 C332.4,113.8 354.5,113.8 376.7,113.8 C398.9,113.8 421.1,113.8 443.3,113.8 C465.5,113.8 487.6,113.8 509.8,113.8 C532.0,113.8 554.2,113.8 576.4,113.8 C598.5,113.8 620.7,113.8 642.9,113.8 C665.1,113.8 687.3,113.8 709.5,113.8 C731.6,113.8 764.9,113.8 776.0,113.8" class="dchart__line dchart__line--b"></path><text x="44" y="244" class="dchart__x" text-anchor="start">Jan</text><text x="177.0909090909091" y="244" class="dchart__x" text-anchor="middle">Mar</text><text x="310.1818181818182" y="244" class="dchart__x" text-anchor="middle">May</text><text x="443.27272727272725" y="244" class="dchart__x" text-anchor="middle">Jul</text><text x="576.3636363636364" y="244" class="dchart__x" text-anchor="middle">Sep</text><text x="776" y="244" class="dchart__x" text-anchor="end">Dec</text><circle cx="709.4545454545454" cy="186.323375" r="5.5" class="dchart__dot dchart__dot--a"></circle><circle cx="709.4545454545454" cy="113.85" r="5.5" class="dchart__dot dchart__dot--b"></circle></svg>
```

DESIGN NOTES MEASURED FROM THE LIVE PAGE (background only; the code above wins)

OVERALL AESTHETIC
- light UI, soft layered shadows for depth, CSS grid sections, flexbox layout.

FONTS
- Font families: Urbanist, ui-monospace
- Body text: 14px / line-height 20.3px, weight 500
- H1: 37.44px, weight 600, color #111316
- H2: 15px, weight 600, color #111316
- Type scale in use: 14px, 13.5px, 12px, 12.5px, 37.44px, 11px, 34px, 15px

COLOR THEME (CSS custom properties)
The page defines these custom properties — reuse them verbatim:

:root {
  --font: "Urbanist", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-head: "Urbanist", system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-scale: 1;
  --fs-2xs: calc(11px * 1);
  --fs-xs: calc(12px * 1);
  --fs-sm: calc(12.5px * 1);
  --fs-md: calc(13.5px * 1);
  --fs-base: calc(14px * 1);
  --fs-lg: calc(15px * 1);
  --fs-xl: calc(17px * 1);
  --fs-2xl: calc(20px * 1);
  --fs-3xl: calc(22px * 1);
  --fs-4xl: calc(26px * 1);
  --fs-display: calc(34px * 1);
  --fs-title: calc(clamp(28px, 2.6vw, 38px) * 1);
  --radius: 22px;
  --radius-sm: 11px;
  --pad: 18px;
  --gap: 14px;
  --row-h: 44px;
  --ring-w: 2px;
  --glow: 0;
  --ease: cubic-bezier(.22, 1, .36, 1);
  --top-h: 78px;
  --rail-w: 62px;
  --rail-btn: 48px;
  --rail-pad: 7px;
  --rail-open: 228px;
  --rail-space: 62px;
  --maxw: 1500px;
  --side: 26px;
  --h0: #C6E1FF;
  --h1: #B8E9EB;
  --h2: #EDE6B9;
  --h3: #C8E8CD;
  --h4: #F5D8C1;
  --h5: #DADCF2;
  --hi0: #234E82;
  --hi1: #05585F;
  --hi2: #605619;
  --hi3: #295935;
  --hi4: #794819;
  --hi5: #3D4E69;
  --mono-ink: #111316;
  --ground: #dfe5ec;
  --bg: #dfe5ec;
  --card: #e9edf1;
  --card-2: #f3f5f7;
}

- Accent/brand colors: #2c4ff0, #ebe44c, #c47a1426, #94560a
- Surface colors: #C6E1FF, #1113160e, #2c4ff0, #e9edf1, #111316, #ebe44c
- Text colors: #111316, #ffffff, #b9bdb4, #5c636a, #f6f7f8

COMPONENT CSS (measured from the live page — reuse these blocks)

.button-primary {
  background: #111316;
  color: #F6F7F8;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 14px;
  font-weight: 600;
}

.card {
  background: #E9EDF1;
  color: #111316;
  border-radius: 22px;
  padding: 18px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: #FFFFFFB3 0px 0px 0px 1px inset, #1E2D3C0A 0px 1px 2px 0px, #1E2D3C38 0px 12px 30px -22px;
}

- Primary call to action (“Skip to content”): background #111316, text #F6F7F8, radius 10px, padding 10px 14px, font 14px/600
- Button style 2 (“New deal”): background #111316, text #F6F7F8, radius 99px, padding 0px 16px, font 13.5px/600, shadow: #00000099 0px 10px 22px -14px
- Button style 3 (“BUY THIS TEMPLATE →”): background #FF5C3D, text #161616, radius 0px, padding 0px 14px, font 12px/600, shadow: #00000059 4px 4px 0px 0px, border: 2px solid #FFFFFF
- Links: color #f6f7f8, no underline

ASSETS & MEDIA URLS
Logo: https://demo.codeandchill.store/clivo/photos/356-clivo/people/maya.jpg

SECTION-BY-SECTION BREAKDOWN
1. Header <header> — background: transparent, grid (3 columns), buttons: "clivo", "Overview", "Accounts", contains imagery
2. Hero (first screen) <div> — "Good morning, Maya" — supporting text: "Here is where the quarter stands and what is on today." — background: transparent, buttons: "Schedule", "New deal", "6M", contains imagery

PAGE CONTENT (top to bottom)
- Link “Skip to content” — 14px/600, #F6F7F8
- Link “clivo” — 14px/500, #111316
- Link “Overview” — 13.5px/600, #33383E
- Link “Accounts” — 13.5px/600, #33383E
- Link “Revenue” — 13.5px/600, #33383E
- Link “Contacts” — 13.5px/600, #33383E
- Link “Pipeline” — 13.5px/600, #33383E
- Link “Inbox” — 13.5px/600, #33383E
- Link “Projects” — 13.5px/600, #33383E
- BUTTON “Search ⌘K” — 13.5px/600, #B9BDB4
- Link “Integrations” — 13.5px/600, #B9BDB4
- Link “Import” — 13.5px/600, #B9BDB4
- Link “Starred” — 13.5px/600, #B9BDB4
- BUTTON “New N” — 13.5px/600, #B9BDB4
- Link “Calls” — 13.5px/600, #B9BDB4
- Link “Data health” — 13.5px/600, #B9BDB4
- Layout: about 1440px wide

SHAPE, DEPTH & SPACING
- Corner radii: 50%, 99px, 14px, 22px, 12px
- Shadows: #11131626 0px 0px 0px 1px inset, #11131614 0px 0px 0px 1px inset, #FFFFFFB3 0px 0px 0px 1px inset, #1E2D3C0A 0px 1px 2px 0px, #1E2D3C38 0px 12px 30px -22px
- Spacing scale (padding/gaps): 8px, 10px, 6px, 18px, 17px, 9px, 12px, 14px
- Content max-width: 1622px, 586.037px
- Structure: top navigation header, flexbox sections, grid sections

ANIMATION PATTERNS
- Hover/state transitions are used widely — add smooth 150-300ms transitions on interactive elements.
- Named keyframe animations defined on the page: flash, spin, breathe
