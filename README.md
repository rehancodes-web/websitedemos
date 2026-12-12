# EB for Development

[Open the interactive gallery](https://rehancodes-web.github.io/websitedemos/)

Nine interactive examples for Executive Board. Open a preview, try the controls, and choose **Details** to see what a similar project could include. The gallery URL updates as you browse so you can share a specific example.

| Websites | Automations | AI Agent Development |
| --- | --- | --- |
| [Product tour](https://rehancodes-web.github.io/websitedemos/#demo/board) | [Invoice reminders](https://rehancodes-web.github.io/websitedemos/#demo/reminders) | [The Crown](https://rehancodes-web.github.io/websitedemos/#demo/crown) |
| [Careers portal](https://rehancodes-web.github.io/websitedemos/#demo/careers) | [Expense routing](https://rehancodes-web.github.io/websitedemos/#demo/expenses) | [Cash runway](https://rehancodes-web.github.io/websitedemos/#demo/cfo) |
| [Finance dashboard](https://rehancodes-web.github.io/websitedemos/#demo/ledger) | [rwrapper skill routing](https://rehancodes-web.github.io/websitedemos/#demo/router) | [Campaign studio](https://rehancodes-web.github.io/websitedemos/#demo/cmo) |

## Demo scope

These are interactive concepts based on [Executive Board](https://executiveboard.in), [HigherUp.AI](https://rehancodes-web.github.io/HigherUp.AI/) and [rwrapper](https://github.com/rehancodes-web/rwrapper). Roles, amounts, policies and scenarios are illustrative. Agent examples use local calculations, sample text and rules. They make no model calls. No message is sent and no accounting entry is posted. Project enquiries open your email app.

## Development

Serve the repository root with any static server. For example, run `python -m http.server 8080` and open `http://localhost:8080/`. GitHub Pages serves the root of `main`.

- The gallery lives in `index.html`, `gallery.css`, `gallery.js` and `sculpture.js`.
- Each site has a separate HTML page in `demos/`. The demos share `demos.css` and `demos.js`.
- Preview images are 1200 × 800 browser captures of the demos. Replace the matching JPEG when you change a layout.
- The project followed rwrapper’s web playbook. The showcase has no runtime dependencies, analytics scripts or API credentials.

## Assets

The EB mark and the looping line sculpture use SVG and Canvas. Illustrative [mountain](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b) and [studio](https://images.unsplash.com/photo-1522071820081-009f0129c71c) photographs come from [Unsplash](https://unsplash.com/license). The studio photo does not depict EB staff. DM Sans, Instrument Serif and Space Grotesk are self-hosted with licenses in `assets/`.
