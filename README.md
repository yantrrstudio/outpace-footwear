# OUTPACE — Interactive Footwear Storefront

**An independent Yantrr Studio design and development concept.** OUTPACE is a responsive, motion-led footwear storefront built around an interactive 3D product experience. It is a fictional brand and a demonstration of frontend design, not a commissioned store or a functioning checkout.

[View the live website](https://yantrrstudio.vercel.app/demos/outpace/)

![OUTPACE City Runners campaign](dist/campaign.webp)

## Overview

The brief was to create a premium streetwear shopping experience that puts the sneaker itself at the center of the design. The Motion Lab introduces the shoe as a 3D object, followed by a campaign, product catalog and simulated shopping flow.

## Features

- **Interactive Motion Lab:** procedurally constructed 3D sneaker with free-hand orbit via pointer/touch, keyboard arrow controls and Home reset.
- **Three product hotspots:** upper and form, sculpted sole, and volt detailing.
- **Three colorways:** filter, sort, search and browse the sample product collection in grid, list or carousel layouts.
- **Demo shopping flow:** product details, size selection, shopping bag and sample inventory management. The bag and demo inventory are stored locally in the browser.
- **Campaign motion:** animated imagery, gallery controls, navigation transitions and scrolling effects.
- **Responsive and accessible interactions:** keyboard navigation, appropriate focus management, pause controls, reduced-motion support and a software-rendering or image fallback for 3D when available.

## Technology

| Layer | Implementation |
| --- | --- |
| Interface | Semantic HTML, CSS, vanilla JavaScript |
| 3D model | Three.js (vendored ES module), procedural mesh construction |
| Rendering fallback | Canvas-based software rendering, static product imagery |
| State | Browser localStorage for demo data only |
| Hosting | Vercel static deployment |

No build step, package installation, API keys or backend database are required.

## Run locally

Clone the repository and serve the static directory over HTTP:

```bash
git clone https://github.com/yantrrstudio/outpace-footwear.git
cd outpace-footwear
python -m http.server 8000 --directory dist
```

Open **http://localhost:8000** in a modern browser. Use a local HTTP server, rather than opening `index.html` with a file URL, so the JavaScript modules can load.

## Project structure

```
outpace-footwear/
├── README.md               # Project documentation
├── vercel.json             # Static Vercel deployment configuration
└── dist/
    ├── index.html          # Storefront, Motion Lab and shopping interface
    ├── style.css           # Main layout, catalog and responsive styles
    ├── lab.css             # Motion Lab and 3D product styling
    ├── app.js              # Product data, search, filter, bag, demo inventory
    ├── motion.js           # Campaign slideshow, navigation and motion
    ├── lab.js              # Product hotspots, orbit controls and rendering
    ├── shoe-model.js       # Procedural sneaker geometry
    ├── software-3d.js      # Canvas rendering fallback
    ├── three.module.min.js # Vendored Three.js runtime
    ├── three-license.txt   # Third-party MIT license
    └── *.webp              # Original campaign and product concept assets
```

## Try the experience

1. Drag the sneaker in the Motion Lab or focus it and use arrow keys to orbit.
2. Select any of the three numbered hotspots to inspect the associated design detail.
3. Browse the three colorways, filter or sort the collection, and open a product.
4. Select a size and add it to the demo shopping bag.
5. Explore the campaign and pause motion where desired.

The project is designed for phone, tablet, laptop/monitor and large-display aspect ratios. Test pointer and keyboard controls, menu/search, bag interactions, reduced motion and the 3D fallback when adapting it.

## Deployment

The repository includes `vercel.json`, configured to publish `dist/` as a static site without an installation or build command. It can also be hosted on any static HTTP server.

## Demo limitations

OUTPACE is a portfolio concept. Products, prices and stock are illustrative; inventory and bag state are client-side only. There is no real payment processing, authenticated admin system, order fulfillment or live inventory integration. A commercial storefront would require a secure backend, an e-commerce service, a payment integration and appropriate operational controls.

## Credits and licensing

Design and implementation by **Yantrr Studio**. Campaign/product visuals are original concept assets included in this repository. Three.js is distributed under its MIT license, included at [dist/three-license.txt](dist/three-license.txt). Fonts are served by Google Fonts.

**All rights reserved — portfolio inspection only.** The original project is available to review and run locally solely to evaluate Yantrr Studio's work. No further reuse, redistribution, commercial deployment or derivative works are licensed without written permission, subject to applicable law and GitHub's Terms of Service (including public-repository viewing and forking). See [LICENSE](LICENSE). Third-party licenses remain unchanged.

If you enjoyed the project, feel free to star it on GitHub.
