# Tessellate

This folder pins the npm pack output from [Tessellate](https://github.com/tverderesi/tessellate).
It uses the `@tverderesi/tessellate/hiworld/layout` compatibility entry point.
HiWorld owns its Semantic UI CSS, app styles, and all product behavior.

Update the pinned tarball and pnpm lock together when adopting a new Tessellate
build. Verify a frozen install and the browser paths that use the changed UI.

Button and form markup comes from `@tverderesi/tessellate/hiworld/controls`. The local controls adapter owns UI SDK state, tooltip and select primitives, and React Router links.
