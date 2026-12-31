# Navod Kiriwaththuduwa

[View the portfolio](https://navod-kiriwaththuduwa.github.io/Portfolio/)

A static portfolio covering production engineering, community leadership, projects, awards and research. The site runs directly from the root of the main branch on GitHub Pages. It requires no build, external JavaScript or third-party font requests.

## Editing

- `index.html` contains the profile, career record, leadership roles, awards, gallery captions and report links.
- `styles.css` defines the responsive layout, typography, light and dark palettes, reduced motion and print presentation.
- `portfolio.js` controls the navigation, portrait slider, profile tabs, gallery, keyboard shortcuts and theme preference.
- `assets/` holds the photographs, original banner collages, organisation marks and locally hosted typefaces. The font licences are in `assets/fonts/`.
- `documents/` contains the original CV and five unmodified report PDFs. Update the page count and file size shown next to a report if replacing its PDF.

Each organisation in Leadership and Awards has a `figure` inside its `details` element in `index.html`. On wide screens the selected photograph moves beside the list. On phones it appears under the selected heading. To replace a photo, update the image link, image source, description and caption in that figure. Use a unique `data-photo` name within each list. The Kegalu and IEEE views frame portions of the original banners. The Leo award image comes from page 109 of the Leo of the Year report.

To preview locally, run `python -m http.server 8080` from the repository root and open [localhost](http://localhost:8080/). The original [NavodK](https://github.com/Navod-Kiriwaththuduwa/NavodK) portfolio remains separate.

Photographs, reports, logos and other materials remain the property of their respective owners.
