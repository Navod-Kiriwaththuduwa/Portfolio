# Navod Kiriwaththuduwa

[View the portfolio](https://navod-kiriwaththuduwa.github.io/Portfolio/)

A static portfolio covering production engineering, community leadership, projects, awards and research. The site runs directly from the root of the main branch on GitHub Pages. It requires no build, external JavaScript or third-party font requests.

## Editing

- `index.html` contains the profile, career record, leadership roles, awards, gallery captions and report links.
- `styles.css` defines the responsive layout, typography, light and dark palettes, reduced motion and print presentation.
- `portfolio.js` controls the navigation, portrait slider, profile tabs, organisation selectors, gallery, keyboard shortcuts and theme preference.
- `assets/` holds the photographs, original banner collages, organisation marks and locally hosted typefaces. The font licences are in `assets/fonts/`.
- `documents/` contains the original CV and five unmodified report PDFs. Update the page count and file size shown next to a report if replacing its PDF.

Each organisation in Leadership and Awards has a `milestones` article in `index.html`. Its `data-label` and logo appear in the selector. The article marked `data-default` opens first. Awards keeps one entry visible with its own photo, awards and supporting material. The photo and the list sit side by side on wide screens and stack on phones. Leadership returns to the forum cover when you close the selected entry.

To replace a photo, update the link, image source, description and caption in the article’s `figure`. Use a unique `data-photo` name within each list. The Kegalu and IEEE views frame portions of the original banners. The Leo awards photo shows Jeewana Yathra 2017 in Hambantota. The 2019 entry refers to the year the project received recognition.

To preview locally, run `python -m http.server 8080` from the repository root and open [localhost](http://localhost:8080/). The original [NavodK](https://github.com/Navod-Kiriwaththuduwa/NavodK) portfolio remains separate.

Photographs, reports, logos and other materials remain the property of their respective owners.
