# Website locales

The website's text is stored in one JSON file per locale (`en.json`, `am.json`).
To add a language:

1. Copy `en.json` to a new file named with the locale code, such as `fr.json`.
2. Translate the values while keeping the existing keys and placeholders such as `{name}` unchanged.
3. Add a `.language-option` item inside `#language-menu` in `index.html`. Set `data-language` and `lang` to the locale code, add its native display name in `.language-option-name`, and include an inline SVG flag.
4. Add a font fallback in `index.html` if the current font stack does not support the script.

The language selector loads `./locales/<code>.json` and saves the chosen code in browser storage.
