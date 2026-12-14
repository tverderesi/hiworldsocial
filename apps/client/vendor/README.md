# Tessellate

This folder pins the npm pack output from [Tessellate](https://github.com/tverderesi/tessellate).
HiWorld owns its Semantic UI compatibility components, app styles, layouts, and
product behavior. Do not import the app-specific layout entry point from Tessellate.

Update the pinned tarball and pnpm lock together when adopting a new Tessellate
build. Verify a frozen install and the browser paths that use the changed UI.

HiWorld consumes the neutral `@tverderesi/tessellate/field` contract for labeled
fields and accessible validity, `@tverderesi/tessellate/input` for native inputs,
`@tverderesi/tessellate/textarea` for multiline composers, and the unstyled `@tverderesi/tessellate/button`
for ordinary buttons and router links. Plain-text tooltips and popup selects use
the SDK-compatible Tessellate subpaths and HiWorld's existing SDK peers.
Semantic styles, icons, counted labels, translation and selection state, and
dialog composition remain app-owned.
