# MCCIA Applied AI Studio Landing Page

A minimal, clean, modern rebuild of the **MCCIA AI Studio page** (`/initiatives/ai-studio/`) for the Mahratta Chamber of Commerce, Industries and Agriculture (MCCIA).

Designed with the **Minimal Professional (Blue & Slate)** theme inspired by modern SaaS aesthetics (e.g. clean split hero, frosted product-style visual, structured MSME success cards).

---

## ⚡ Key Highlights

- **Pure Static Architecture**: 100% HTML5, CSS3, and vanilla JavaScript (no frameworks, no build step, no backend, no database, and no API calls).
- **Runs Directly From Disk**: Uses classic `<script defer>` so the page can be previewed simply by double-clicking `index.html` in your file explorer (`file:///`).
- **Removable Preview Chrome**: The thin preview header and footer are wrapped between `<!-- PREVIEW-ONLY START -->` and `<!-- PREVIEW-ONLY END -->`, allowing one-cut removal when dropping `<main id="ai-studio">` into the existing MCCIA CMS.
- **Strict CSS Scoping**: All classes use the `.aistudio-` prefix with design tokens as CSS variables.
- **Fluid & Accessible Interactions**:
  - Interactive hero product visual with floating dashboard mock card.
  - MCCIA Connect with Us form posts consultation details to the MCCIA `/api/contact` endpoint.
  - Animated stat counters with Indian numbering formatting (`toLocaleString('en-IN')`) and cubic ease-out.
  - Accessible accordion with ARIA attributes and smooth height animation.
  - Staggered scroll reveal using `IntersectionObserver`.
  - Full support for `prefers-reduced-motion` and responsive from 375px mobile to 1440px desktop.

---

## 📁 File Structure

```
├── initiatives/
│   └── ai-studio/
│       └── index.html          # Core AI Studio landing page
├── assets/
│   ├── css/
│   │   └── aistudio.css        # Scoped CSS (.aistudio-) with Blue & Slate palette
│   └── js/
│       └── aistudio.js         # Vanilla JS (counters, accordion, reveal, nav)
├── index.html                  # Root convenience redirect to /initiatives/ai-studio/
└── README.md                   # Documentation & guide
```

---

## 🚀 How to Open and View

### Option 1: Open Directly From Disk
Simply double-click:
`initiatives/ai-studio/index.html`
or right-click and open in Chrome, Edge, Safari, or Firefox. No web server is required.

### Option 2: Run a Local Static Server
If you prefer viewing via `http://localhost`:
```bash
# Using Python
python -m http.server 3000

# Or using Node.js
npx serve .
```
Navigate to `http://localhost:3000/initiatives/ai-studio/index.html`.

### Option 3: Deploy Anywhere
Upload the repository or files to:
- **GitHub Pages**: Set source to root or `/docs`.
- **Netlify / Vercel**: Deploy as a static site (no build command, output directory `.`).
- **Existing MCCIA Site**: Copy `/initiatives/ai-studio/index.html` (cut out preview markers) and include `assets/css/aistudio.css` and `assets/js/aistudio.js`.

---

## 🔗 Action Links Summary

| Element | Destination | Behavior |
| :--- | :--- | :--- |
| **Hero Button** "Book Consultation" | `https://mccia-connect.vercel.app/book/ai-consultation` | External, new tab |
| **CTA Button** "Book Your Free Consultation" | `https://mcciapune.com/initiatives/bookking-ai-studio/` | External, new tab |
| **CTA Button** "Speak to Our Team" | `mailto:aistudio@mcciapune.com` | `mailto:` link |
| **Contact Line** | `mailto:aistudio@mcciapune.com` | `mailto:` link |
| **Connect with Us** | `https://mcciapune.com/api/contact` | MCCIA consultation form submission |
| **FAQ Items** | Interactive accordion toggles | Smooth height expand/collapse, no navigation |

---

## 📋 Project Notes

1. **Hero Counters**: Set to live verified values:
   - *MSMEs Sensitized*: `1,700+`
   - *Total Participants*: `1,115+`
   - *Districts Covered*: `12+`
   - *AI Applications Build*: `100+`
2. **Contact Email**: Connected to `aistudio@mcciapune.com` with one-click copy helper and toast.
3. **Integration Mode**: Self-contained `<main id="ai-studio">` ready to drop into CMS; preview chrome can be removed by deleting content between `<!-- PREVIEW-ONLY START -->` and `<!-- PREVIEW-ONLY END -->`.
