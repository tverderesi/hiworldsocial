# Language preferences

The navigation and profile pickers expose English (`en`), Brazilian Portuguese
(`pt`), and Spanish (`es`). [The locale boundary](../i18n.ts) normalizes regional
browser tags, chooses a saved choice before the operating-system preferred
language on startup, and updates relative timestamps and the document's
language with the visible UI. A guest choice stays in the browser. For an
authenticated account, the navigation picker saves immediately and the profile
picker saves with the form; the returned account preference is the saved value.

## Invariants

- Keep catalog keys alphabetical at every level, with matching keys and
  interpolation placeholders in all three languages.
- Persist only the existing canonical identifiers. Fall back to English for
  unsupported operating-system languages or missing translations.
- Reset mail uses the account's Spanish preference when saved; existing English
  delivery remains unchanged for other accounts. The public response does not
  disclose account existence or stored language.

## Verify

Run `pnpm --filter @hiworld/client test src/i18n.test.tsx` to verify the language
picker on the login route, persistence, catalog parity, plural labels, and
relative timestamp locale. The server fixture tests cover both account
preference mutations and mail without sending it.
