# EB for Development

[Open the interactive gallery](https://rehancodes-web.github.io/websitedemos/)

47 interactive examples for Executive Board. Open a preview and choose **Details** to see what a similar project could include. Copy the gallery URL to share the demo you’re viewing.

## [Types of websites](https://rehancodes-web.github.io/websitedemos/#types)

Choose a category to compare approaches. **Featured** shows a selection from across the gallery. **All 36** opens the complete collection. Use **Next** to browse your selection and Escape to return to the gallery.

| Category | Interactive examples |
| --- | --- |
| [Effects](https://rehancodes-web.github.io/websitedemos/#effects) | [Action spiral](https://rehancodes-web.github.io/websitedemos/#demo/spiral), [Dynamic hand](https://rehancodes-web.github.io/websitedemos/#demo/hand), [Infinite gallery](https://rehancodes-web.github.io/websitedemos/#demo/infinite), [Zero gravity](https://rehancodes-web.github.io/websitedemos/#demo/gravity), [3D environment](https://rehancodes-web.github.io/websitedemos/#demo/room), [Dust hologram](https://rehancodes-web.github.io/websitedemos/#demo/dust) |
| Scroll | [Scroll storytelling](https://rehancodes-web.github.io/websitedemos/#demo/story), [Horizontal showcase](https://rehancodes-web.github.io/websitedemos/#demo/horizontal), [Parallax landing page](https://rehancodes-web.github.io/websitedemos/#demo/layers), [Stacking cards](https://rehancodes-web.github.io/websitedemos/#demo/stack), [Kinetic typography](https://rehancodes-web.github.io/websitedemos/#demo/type) |
| Interactive | [3D product explorer](https://rehancodes-web.github.io/websitedemos/#demo/orbit), [Before & after](https://rehancodes-web.github.io/websitedemos/#demo/compare), [Creative portfolio](https://rehancodes-web.github.io/websitedemos/#demo/portfolio), [Interactive map](https://rehancodes-web.github.io/websitedemos/#demo/network), [Audio experience](https://rehancodes-web.github.io/websitedemos/#demo/sound) |
| Business | [Service agency](https://rehancodes-web.github.io/websitedemos/#demo/agency), [Corporate website](https://rehancodes-web.github.io/websitedemos/#demo/company), [SaaS pricing](https://rehancodes-web.github.io/websitedemos/#demo/plans), [Appointment booking](https://rehancodes-web.github.io/websitedemos/#demo/booking), [Lead generation](https://rehancodes-web.github.io/websitedemos/#demo/quote) |
| Commerce | [Online store](https://rehancodes-web.github.io/websitedemos/#demo/shop), [Marketplace](https://rehancodes-web.github.io/websitedemos/#demo/market), [Product configurator](https://rehancodes-web.github.io/websitedemos/#demo/bundle), [Membership portal](https://rehancodes-web.github.io/websitedemos/#demo/member), [Crowdfunding](https://rehancodes-web.github.io/websitedemos/#demo/fund) |
| Publishing | [Editorial magazine](https://rehancodes-web.github.io/websitedemos/#demo/journal), [Documentation hub](https://rehancodes-web.github.io/websitedemos/#demo/docs), [E-learning platform](https://rehancodes-web.github.io/websitedemos/#demo/academy), [Newsletter archive](https://rehancodes-web.github.io/websitedemos/#demo/news), [Event website](https://rehancodes-web.github.io/websitedemos/#demo/event) |
| Web apps | [Community forum](https://rehancodes-web.github.io/websitedemos/#demo/forum), [Project management](https://rehancodes-web.github.io/websitedemos/#demo/tasks), [Data storytelling](https://rehancodes-web.github.io/websitedemos/#demo/report), [Client portal](https://rehancodes-web.github.io/websitedemos/#demo/vault), [Interactive quiz](https://rehancodes-web.github.io/websitedemos/#demo/quiz) |

## EB projects

| Websites | Automations | AI Agent Development |
| --- | --- | --- |
| [Product tour](https://rehancodes-web.github.io/websitedemos/#demo/board) | [Invoice reminders](https://rehancodes-web.github.io/websitedemos/#demo/reminders) | [The Crown](https://rehancodes-web.github.io/websitedemos/#demo/crown) |
| [Careers portal](https://rehancodes-web.github.io/websitedemos/#demo/careers) | [Expense routing](https://rehancodes-web.github.io/websitedemos/#demo/expenses) | [Cash runway](https://rehancodes-web.github.io/websitedemos/#demo/cfo) |
| [Finance dashboard](https://rehancodes-web.github.io/websitedemos/#demo/ledger) | [rwrapper skill routing](https://rehancodes-web.github.io/websitedemos/#demo/router) | [Campaign studio](https://rehancodes-web.github.io/websitedemos/#demo/cmo) |

### Customer service

Use EB-1042, EB-1138 or EB-1260 in the [package tracker](https://rehancodes-web.github.io/websitedemos/#demo/tracking) and [AI customer care demo](https://rehancodes-web.github.io/websitedemos/#demo/care). Try EB-1138 for a delayed delivery. The tracker drafts an update for review. The assistant uses local rules and the same sample shipments to answer follow-up questions. A handoff downloads a summary and conversation without contacting a carrier or creating a ticket.

## Demo scope

These are interactive concepts based on [Executive Board](https://executiveboard.in), [HigherUp.AI](https://rehancodes-web.github.io/HigherUp.AI/) and [rwrapper](https://github.com/rehancodes-web/rwrapper). Roles, amounts, policies and scenarios are illustrative. Agent examples use local calculations, sample text and rules. They make no model calls. No message is sent and no accounting entry is posted. Project enquiries open your email app.

The team page uses EB’s public leadership information. Prices, partner listings, calendar availability, jobs and transactions are examples. Bookings, checkout and pledges are simulations. Replies, votes and lists last only for the current demo session. Downloads are generated in the browser.

## Development

Serve the repository root with any static server. For example, run `python -m http.server 8080` and open `http://localhost:8080/`. GitHub Pages serves the root of `main`.

- The gallery lives in `index.html`, `gallery.css`, `gallery.js`, `glass-dust.js` and `stack.js`. Brush or swipe across the glass title to transfer momentum to its particles. Reduced motion keeps the lettering intact. Hover over the software stack or tap it to separate the browser, backend API and database.
- The boardroom source lives in `source/boardroom.js`. To rebuild it locally, install three@0.187.0 and esbuild@0.28.2 and run `npx esbuild source/boardroom.js --bundle --minify --outfile=demos/boardroom.js` from the root. The compiled script is included for Pages. Three.js is distributed under the MIT license in `assets/three-LICENSE.txt`.
- Each demo has a separate HTML page in `demos/`. The original nine use `demos.css` and `demos.js`. The website types use `exhibit.css`, `exhibit.js` and a stylesheet and script for their category.
- Preview images are 1200 × 800 browser captures of the demos. Replace the matching JPEG when you change a layout.
- All pages were reviewed using rwrapper’s web playbook and Codex skill routing. Deployment requires no build step, analytics, credentials or external scripts.

## Assets

The footer links to [Executive Board](https://www.executiveboard.in/) for product information, account services, security and policies. Its dark-background mark comes from the [official EB site](https://www.executiveboard.in/assets/images/logo-on-dark.png).

Scroll experiences use locally hosted [GSAP and ScrollTrigger](https://gsap.com/standard-license/) with reduced-motion alternatives. Archivo, IBM Plex Sans, Barlow Condensed, Manrope, Public Sans and Source Serif 4 are self-hosted with their licenses under `assets/fonts/`.

Additional illustrative photos from Unsplash show [a team](https://images.unsplash.com/photo-1521737711867-e3b97375f902), [sunrise](https://images.unsplash.com/photo-1470252649378-9c29740c9fa8), [architecture](https://images.unsplash.com/photo-1511818966892-d7d671e672a2), [buildings](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab), [a workspace](https://images.unsplash.com/photo-1497366216548-37526070297c), [paperwork](https://images.unsplash.com/photo-1450101499163-c8848c66ca85) and [a microphone](https://images.unsplash.com/photo-1475721027785-f74eccf877e2). They are illustrative and do not represent EB’s staff or premises.

The EB mark and interactive software stack use SVG. The title uses a glass render of Archivo. Canvas particles sample the colour of each fragment, drift under drag and gravity, then return on damped springs. Illustrative [mountain](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b) and [studio](https://images.unsplash.com/photo-1522071820081-009f0129c71c) photographs come from [Unsplash](https://unsplash.com/license). The studio photo does not depict EB staff. DM Sans, Instrument Serif and Space Grotesk are self-hosted with licenses in `assets/`.
