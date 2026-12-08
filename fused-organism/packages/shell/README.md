# @maataa/shell

Product-neutral app navigation and workspace frame. Product code supplies navigation/context data, initial server-resolved preferences, actions and storage callbacks. The shell does not fetch or authorize product data.

Import `@maataa/shell/styles.css` once from the host application's root stylesheet. This keeps layout styling in an external stylesheet for strict CSP deployments.

The package composes MAATAA UI concepts and follows the existing React peer range (`>=18.2 <20`). `AppShell`, `Sidebar`, `TopNav`, `CommandPalette`, `Drawer`, `Sheet` and `Breadcrumb` remain available in `@maataa/ui`; where their current implementation injects inline style elements or imperative inline styles, this first shell uses its external stylesheet instead of wrapping them into a second component API. A follow-up can replace those internals once they expose a CSP-safe styling contract.
