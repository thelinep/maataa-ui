import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export type ShellMode = "rail" | "top" | "compact";
export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
  requiredRole?: string;
  current?: boolean;
  /** Action item (for example the mobile More button) instead of a navigation link. */
  onSelect?: () => void;
  children?: NavItem[];
}
export interface NavGroup {
  id: string;
  /** Stable, untranslated name used for matching (for example a production group). Defaults to label. */
  key?: string;
  label?: string;
  items: NavItem[];
}
export interface NavArea {
  id: string;
  /** Stable, untranslated name used for matching (for example "Production"). Defaults to label. */
  key?: string;
  label: string;
  groups: NavGroup[];
  /** Marks the area as the one the current page belongs to, even when none of its items is that page. */
  current?: boolean;
}
export interface NavModel {
  areas: NavArea[];
  context?: { title: string; subtitle?: string };
  productionContext?: { name: string; role: string };
}
export interface ShellUser {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  roles?: string[];
}
export interface ShellWorkspace {
  id: string;
  name: string;
}
export interface ShellContextSwitch {
  workspaces: ShellWorkspace[];
  currentWorkspaceId?: string;
  contexts?: Array<{ id: string; name: string }>;
  currentContextId?: string;
  onWorkspaceChange?: (id: string) => void;
  onContextChange?: (id: string) => void;
}
export interface LayoutPreferences {
  mode: ShellMode;
  railCollapsed: boolean;
  helperOpen: boolean;
  pageIntrosEnabled: boolean;
}
export interface PreferenceStore {
  get(): LayoutPreferences;
  set(patch: Partial<LayoutPreferences>): void;
}
export interface PageIntro {
  id: string;
  kicker?: string;
  title: string;
  lead?: string;
  points?: string[];
  autoShow?: boolean;
}
export interface ShellAction {
  id: string;
  label: string;
  onSelect: () => void;
  primary?: boolean;
  disabled?: boolean;
}
/** Text the shell itself shows. Pass translations through ShellProvider's labels prop. */
export interface ShellLabels {
  skipToContent: string;
  openNavigation: string;
  closeNavigation: string;
  close: string;
  workspace: string;
  context: string;
  openCommandPalette: string;
  toggleHelperPanel: string;
  signOut: string;
  expandNavigation: string;
  collapseNavigation: string;
  helpForThisPage: string;
  primaryNavigation: string;
  productionNavigation: string;
  /** Accessible name of a production group's menu, for example "Plan modules". */
  groupModules: (group: string) => string;
  noModulesAvailable: string;
  breadcrumb: string;
  morePageActions: string;
  helperPanel: string;
  mobileNavigation: string;
  more: string;
  moreNavigation: string;
  commandPaletteTitle: string;
  searchCommands: string;
  commands: string;
  view: string;
  layoutMode: string;
  layoutModes: Record<ShellMode, string>;
  aboutThisPage: string;
  hidePageIntros: string;
  continue: string;
  /** Visible names of the production groups, keyed by their English name. */
  productionGroups: Partial<Record<(typeof productionGroups)[number], string>>;
}
export const DEFAULT_SHELL_LABELS: ShellLabels = {
  skipToContent: "Skip to content",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
  close: "Close",
  workspace: "Workspace",
  context: "Context",
  openCommandPalette: "⌘K (Open command palette)",
  toggleHelperPanel: "Toggle helper panel",
  signOut: "Sign out",
  expandNavigation: "Expand navigation",
  collapseNavigation: "Collapse navigation",
  helpForThisPage: "Help for this page",
  primaryNavigation: "Primary navigation",
  productionNavigation: "Production navigation",
  groupModules: (group) => `${group} modules`,
  noModulesAvailable: "No modules available",
  breadcrumb: "Breadcrumb",
  morePageActions: "More page actions",
  helperPanel: "Helper panel",
  mobileNavigation: "Mobile navigation",
  more: "More",
  moreNavigation: "More navigation",
  commandPaletteTitle: "Go to or do…",
  searchCommands: "Search commands",
  commands: "Commands",
  view: "View",
  layoutMode: "Layout mode",
  layoutModes: { rail: "rail", top: "top", compact: "compact" },
  aboutThisPage: "About this page",
  hidePageIntros: "Don’t show page introductions automatically",
  continue: "Continue",
  productionGroups: {},
};
export interface ShellProviderProps {
  children: React.ReactNode;
  user: ShellUser;
  preferences: LayoutPreferences;
  preferenceStore?: PreferenceStore;
  onSignOut?: () => void;
  /** Translated shell text; anything left out stays English. */
  labels?: Partial<ShellLabels>;
}
interface ShellState {
  user: ShellUser;
  preferences: LayoutPreferences;
  setPreferences: (patch: Partial<LayoutPreferences>) => void;
  onSignOut?: () => void;
  labels: ShellLabels;
}
const ShellContext = createContext<ShellState | null>(null);
/** The shell's text: the provider's labels, or English outside a provider. */
export function useShellLabels(): ShellLabels {
  return useContext(ShellContext)?.labels ?? DEFAULT_SHELL_LABELS;
}
export function useShell(): ShellState {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell must be used inside ShellProvider");
  return value;
}
export function ShellProvider({
  children,
  user,
  preferences,
  preferenceStore,
  onSignOut,
  labels,
}: ShellProviderProps) {
  const [current, setCurrent] = useState(preferences);
  useEffect(() => {
    setCurrent(preferences);
  }, [preferences]);
  const setPreferences = useCallback(
    (patch: Partial<LayoutPreferences>) => {
      setCurrent((prior) => {
        const next = { ...prior, ...patch };
        preferenceStore?.set(patch);
        return next;
      });
    },
    [preferenceStore],
  );
  const mergedLabels = useMemo(() => ({ ...DEFAULT_SHELL_LABELS, ...labels }), [labels]);
  const value = useMemo(
    () => ({ user, preferences: current, setPreferences, onSignOut, labels: mergedLabels }),
    [user, current, setPreferences, onSignOut, mergedLabels],
  );
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export interface ShellFrameProps {
  children: React.ReactNode;
  navModel: NavModel;
  pageTitle: string;
  /** Context shown to assistive technology and in the title tooltip, not as a second visible line. */
  pageDescription?: string;
  /** The current page or document status shown beside its heading. */
  pageStatus?: React.ReactNode;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  actions?: ShellAction[];
  contextSwitch?: ShellContextSwitch;
  productName?: string;
  topBarContent?: React.ReactNode;
  /** Replace the default command/view/helper/account actions with product controls. */
  hideShellActions?: boolean;
  /** Fill the parent height instead of claiming the full viewport height. */
  contained?: boolean;
  pageIntro?: PageIntro;
  helper?: React.ReactNode;
  mobileItems?: NavItem[];
  mainLandmark?: boolean;
}
export function ShellFrame({
  children,
  navModel,
  pageTitle,
  pageDescription,
  pageStatus,
  breadcrumbs = [],
  actions = [],
  contextSwitch,
  productName = "MAATAA",
  topBarContent,
  hideShellActions = false,
  contained = false,
  pageIntro,
  helper,
  mobileItems,
  mainLandmark = true,
}: ShellFrameProps) {
  const labels = useShellLabels();
  const { user, preferences, setPreferences, onSignOut } = useShell();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helperOpen, setHelperOpen] = useState(preferences.helperOpen);
  useEffect(() => {
    setHelperOpen(preferences.helperOpen);
  }, [preferences.helperOpen]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const mobileMoreTrigger = useRef<HTMLButtonElement>(null);
  const paletteTrigger = useRef<HTMLButtonElement>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const update = () => {
      const active = document.activeElement;
      const textEntry =
        (active instanceof HTMLInputElement &&
          !["button", "submit", "reset", "checkbox", "radio", "file", "hidden", "range", "color"].includes(
            active.type,
          )) ||
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLElement && active.isContentEditable);
      setKeyboardOpen(
        Boolean(
          textEntry && window.visualViewport && window.innerHeight - window.visualViewport.height > 160,
        ),
      );
    };
    window.visualViewport?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      window.visualViewport?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
      if (event.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
        mobileToggle.current?.focus();
      }
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === "Escape" && mobileMoreOpen) {
        setMobileMoreOpen(false);
        mobileMoreTrigger.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [menuOpen, mobileOpen, mobileMoreOpen]);
  const visibleActions = actions;
  const allItems = navModel.areas.flatMap((area) => area.groups.flatMap((group) => group.items));
  const activeItems = mobileItems ?? allItems.slice(0, 5);
  const mode = preferences.mode;
  const currentGroupId = navModel.areas
    .flatMap((area) => area.groups)
    .find((group) => group.items.some((item) => item.current))?.id;
  const [openNavGroupId, setOpenNavGroupId] = useState<string | undefined>(currentGroupId);
  useEffect(() => {
    if (currentGroupId) setOpenNavGroupId(currentGroupId);
  }, [currentGroupId]);
  const nav = (
    <nav className={`maataa-shell__nav maataa-shell__nav--${mode}`} aria-label={labels.primaryNavigation}>
      {navModel.areas.map((area) => (
        <section
          className="maataa-shell__nav-area"
          key={area.id}
          aria-label={area.label}
          data-current={areaIsCurrent(area) ? "true" : undefined}
        >
          <h2>{area.label}</h2>
          {area.groups.map((group) => {
            const groupLabel =
              group.label ?? ((area.key ?? area.label) === "Production" ? group.key : undefined);
            const expanded = groupLabel ? openNavGroupId === group.id : true;
            const itemsVisible = mode === "compact" || expanded;
            return (
              <div className="maataa-shell__nav-group" key={group.id}>
                {groupLabel && (
                  <button
                    className="maataa-shell__nav-group-toggle"
                    type="button"
                    aria-expanded={mode === "compact" ? undefined : expanded}
                    aria-controls={`shell-nav-group-${group.id}`}
                    aria-label={groupLabel}
                    title={mode === "compact" ? groupLabel : undefined}
                    onClick={() => {
                      if (mode !== "compact")
                        setOpenNavGroupId((current) => (current === group.id ? undefined : group.id));
                    }}
                  >
                    <span>{groupLabel}</span>
                    {mode !== "compact" && <span aria-hidden="true">{expanded ? "⌃" : "⌄"}</span>}
                  </button>
                )}
                {itemsVisible && (
                  <div id={`shell-nav-group-${group.id}`} className="maataa-shell__nav-group-items">
                    {group.items.map((item) => (
                      <a
                        className="maataa-shell__nav-link"
                        href={item.href}
                        key={item.id}
                        aria-label={item.label}
                        aria-current={item.current ? "page" : undefined}
                        title={mode === "compact" ? item.label : undefined}
                      >
                        <span className="maataa-shell__nav-icon" aria-hidden="true">
                          {item.icon ?? "•"}
                        </span>
                        <span className="maataa-shell__nav-label">{item.label}</span>
                        {item.badge != null && <span className="maataa-shell__badge">{item.badge}</span>}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </nav>
  );
  return (
    <div className={`maataa-shell maataa-shell--${mode}`} data-contained={contained || undefined} data-testid="shell-frame">
      <ShellSkipLink />
      <ShellTopBar brand={productName}>
        <button
          ref={mobileToggle}
          className="maataa-shell__mobile-toggle"
          aria-expanded={mobileOpen}
          aria-controls="shell-mobile-nav"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? labels.closeNavigation : labels.openNavigation}
        >
          ☰
        </button>
        {topBarContent}
        {mode === "top" && !navModel.productionContext && <ShellTopAreaLinks areas={navModel.areas} />}
        {contextSwitch && (
          <div className="maataa-shell__switchers">
            <label>
              {labels.workspace}
              <select
                aria-label={labels.workspace}
                value={contextSwitch.currentWorkspaceId ?? ""}
                onChange={(e) => contextSwitch.onWorkspaceChange?.(e.target.value)}
              >
                {contextSwitch.workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
            {contextSwitch.contexts && (
              <label>
                {labels.context}
                <select
                  aria-label={labels.context}
                  value={contextSwitch.currentContextId ?? ""}
                  onChange={(e) => contextSwitch.onContextChange?.(e.target.value)}
                >
                  {contextSwitch.contexts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        {!hideShellActions && (
          <div className="maataa-shell__top-actions">
            <button
              ref={paletteTrigger}
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label={labels.openCommandPalette}
            >
              ⌘K
            </button>
            <ShellViewMenu mode={mode} onChange={(choice) => setPreferences({ mode: choice })} />
            <button
              type="button"
              aria-label={labels.toggleHelperPanel}
              aria-pressed={helperOpen}
              onClick={() => {
                const open = !helperOpen;
                setHelperOpen(open);
                setPreferences({ helperOpen: open });
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <rect x="2.5" y="3.5" width="15" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12.5 3.5v13" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </button>
            <button
              type="button"
              className="maataa-shell__user"
              aria-expanded={menuOpen}
              ref={menuButton}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {user.name}
            </button>
            {menuOpen && (
              <div role="menu" className="maataa-shell__user-menu">
                <div role="presentation">{user.email ?? user.name}</div>
                <button type="button" role="menuitem" onClick={() => onSignOut?.()}>
                  {labels.signOut}
                </button>
              </div>
            )}
          </div>
        )}
      </ShellTopBar>
      {mode === "top" && navModel.productionContext && (
        <ShellProductionStrip
          context={navModel.productionContext}
          areas={navModel.areas}
          pageTitle={pageTitle}
          breadcrumbs={breadcrumbs}
          pageDescription={pageDescription}
          pageStatus={pageStatus}
          actions={visibleActions}
        />
      )}
      <div className="maataa-shell__body">
        {mode !== "top" && (
          <ShellRail collapsed={mode === "compact" || preferences.railCollapsed}>
            {nav}
            <button
              type="button"
              onClick={() => setPreferences({ railCollapsed: !preferences.railCollapsed })}
              aria-label={preferences.railCollapsed ? labels.expandNavigation : labels.collapseNavigation}
            >
              ⇤
            </button>
          </ShellRail>
        )}
        {mobileOpen && (
          <div className="maataa-shell__mobile-panel" id="shell-mobile-nav">
            <button type="button" onClick={() => setMobileOpen(false)} aria-label={labels.closeNavigation}>
              {labels.close}
            </button>
            {nav}
          </div>
        )}
        <div className={`maataa-shell__workspace ${helperOpen ? "has-helper" : ""}`}>
          {!(mode === "top" && navModel.productionContext) && (
            <ShellPageBar
              title={pageTitle}
              breadcrumbs={breadcrumbs}
              description={pageDescription}
              status={pageStatus}
              actions={visibleActions}
            />
          )}
          {mainLandmark ? (
            <main id="shell-main" className="maataa-shell__main" tabIndex={-1}>
              {pageIntro && <ShellPageIntro intro={pageIntro} />}
              {children}
            </main>
          ) : (
            <div id="shell-main" className="maataa-shell__main" tabIndex={-1}>
              {pageIntro && <ShellPageIntro intro={pageIntro} />}
              {children}
            </div>
          )}
        </div>
        <ShellHelperPanel open={helperOpen}>{helper ?? <p>{labels.helpForThisPage}</p>}</ShellHelperPanel>
      </div>
      <ShellBottomBar
        items={activeItems.map((item) =>
          item.id === "more" && !item.onSelect ? { ...item, onSelect: () => setMobileMoreOpen(true) } : item,
        )}
        hidden={keyboardOpen}
        moreTriggerRef={mobileMoreTrigger}
      />
      <ShellMobileMore
        open={mobileMoreOpen}
        areas={navModel.areas}
        helperOpen={helperOpen}
        onClose={() => {
          setMobileMoreOpen(false);
          mobileMoreTrigger.current?.focus();
        }}
        onToggleHelper={() => {
          const open = !helperOpen;
          setHelperOpen(open);
          setPreferences({ helperOpen: open });
          setMobileMoreOpen(false);
        }}
      />
      <ShellCommandPalette
        open={paletteOpen}
        onClose={() => {
          setPaletteOpen(false);
          paletteTrigger.current?.focus();
        }}
        items={allItems}
      />
    </div>
  );
}

export function ShellPageIntro({ intro }: { intro: PageIntro }) {
  const labels = useShellLabels();
  const { preferences, setPreferences } = useShell();
  const [open, setOpen] = useState(Boolean(intro.autoShow && preferences.pageIntrosEnabled));
  if (!open)
    return (
      <button className="maataa-shell__intro-open" type="button" onClick={() => setOpen(true)}>
        {labels.aboutThisPage}
      </button>
    );
  return (
    <div className="maataa-shell__scrim" role="presentation">
      <section
        className="maataa-shell__intro"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`intro-${intro.id}`}
      >
        <p>{intro.kicker}</p>
        <h2 id={`intro-${intro.id}`}>{intro.title}</h2>
        <p>{intro.lead}</p>
        {intro.points && (
          <ul>
            {intro.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
        <label>
          <input
            type="checkbox"
            checked={!preferences.pageIntrosEnabled}
            onChange={(e) => setPreferences({ pageIntrosEnabled: !e.target.checked })}
          />{" "}
          {labels.hidePageIntros}
        </label>
        <button type="button" onClick={() => setOpen(false)}>
          {labels.continue}
        </button>
      </section>
    </div>
  );
}

export function ShellSkipLink({
  href = "#shell-main",
  children,
}: {
  href?: string;
  children?: React.ReactNode;
}) {
  const labels = useShellLabels();
  return (
    <a className="maataa-shell__skip" href={href}>
      {children ?? labels.skipToContent}
    </a>
  );
}
export function ShellTopBar({
  brand = "MAATAA",
  children,
}: {
  brand?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="maataa-shell__topbar">
      <a className="maataa-shell__brand" href="/">
        {brand}
      </a>
      {children}
    </header>
  );
}
export function ShellRail({
  children,
  collapsed = false,
}: {
  children?: React.ReactNode;
  collapsed?: boolean;
}) {
  return <div className={`maataa-shell__rail ${collapsed ? "is-collapsed" : ""}`}>{children}</div>;
}
export function ShellTopStrip({ children }: { children?: React.ReactNode }) {
  return <div className="maataa-shell__topstrip">{children}</div>;
}
const productionGroups = ["Plan", "Create", "Produce", "Post", "Release", "Business"] as const;

function areaIsCurrent(area: NavArea) {
  return Boolean(area.current) || area.groups.some((group) => group.items.some((item) => item.current));
}

function ShellTopAreaLinks({ areas }: { areas: NavArea[] }) {
  const labels = useShellLabels();
  return (
    <nav className="maataa-shell__area-links" aria-label={labels.primaryNavigation}>
      {areas.map((area) => (
        <a
          href={area.groups.flatMap((group) => group.items)[0]?.href ?? "/"}
          key={area.id}
          aria-current={
            area.groups.some((group) => group.items.some((item) => item.current))
              ? "page"
              : area.current
                ? "true"
                : undefined
          }
        >
          {area.label}
        </a>
      ))}
    </nav>
  );
}

function ShellProductionStrip({
  context,
  areas,
  pageTitle,
  breadcrumbs,
  pageDescription,
  pageStatus,
  actions,
}: {
  context: { name: string; role: string };
  areas: NavArea[];
  pageTitle: string;
  breadcrumbs: Array<{ label: string; href?: string }>;
  pageDescription?: string;
  pageStatus?: React.ReactNode;
  actions: ShellAction[];
}) {
  const labels = useShellLabels();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const production = areas.find((area) => (area.key ?? area.label) === "Production");
  const groups = new Map((production?.groups ?? []).map((group) => [group.key ?? group.label ?? "", group]));
  return (
    <div className="maataa-shell__topstrip" data-testid="production-strip">
      <div className="maataa-shell__production-context" aria-label={`${context.name}, ${context.role}`}>
        <strong title={context.name}>{context.name}</strong>
        <span>{context.role}</span>
      </div>
      <nav className="maataa-shell__production-groups" aria-label={labels.productionNavigation}>
        {productionGroups.map((label) => {
          const group = groups.get(label);
          const id = `production-menu-${label.toLowerCase()}`;
          const expanded = openGroup === label;
          const name = labels.productionGroups[label] ?? group?.label ?? label;
          return (
            <div className="maataa-shell__production-menu" key={label}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={id}
                onClick={() => setOpenGroup((current) => (current === label ? null : label))}
              >
                {name} <span aria-hidden="true">▾</span>
              </button>
              {expanded && (
                <div
                  className="maataa-shell__production-menu-panel"
                  id={id}
                  role="region"
                  aria-label={labels.groupModules(name)}
                >
                  {group?.items.length ? (
                    group.items.map((item) => (
                      <a href={item.href} key={item.id} aria-current={item.current ? "page" : undefined}>
                        {item.label}
                      </a>
                    ))
                  ) : (
                    <span>{labels.noModulesAvailable}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="maataa-shell__pagebar-slot">
        <ShellPageBar
          title={pageTitle}
          breadcrumbs={breadcrumbs}
          description={pageDescription}
          status={pageStatus}
          actions={actions}
        />
      </div>
    </div>
  );
}
export function ShellPageBar({
  title,
  breadcrumbs = [],
  description,
  status,
  actions = [],
}: {
  title: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  description?: string;
  status?: React.ReactNode;
  actions?: ShellAction[];
}) {
  const labels = useShellLabels();
  const [expanded, setExpanded] = useState(false);
  const heading = useRef<HTMLDivElement>(null);
  const actionRegion = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(actions.length);
  const [compactActions, setCompactActions] = useState(false);
  const overflowButton = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const accessibleContext = [breadcrumbs.map((crumb) => crumb.label).join(" / "), description]
    .filter(Boolean)
    .join(" · ");
  useEffect(() => {
    const recompute = () => {
      const widths = Array.from(measure.current?.children ?? []).map(
        (el) => (el as HTMLElement).getBoundingClientRect().width,
      );
      const totalRegion =
        actionRegion.current?.parentElement?.getBoundingClientRect().width ?? window.innerWidth;
      const isCompact = totalRegion <= 330;
      setCompactActions(isCompact);
      if (isCompact) {
        setVisibleCount(actions.length);
        return;
      }
      const headingWidth = heading.current?.getBoundingClientRect().width ?? Math.min(420, title.length * 10);
      const available = Math.max(44, totalRegion - headingWidth - 32);
      const primaryIndex = Math.max(
        0,
        actions.findIndex((action) => action.primary),
      );
      let width = 0;
      let count = 0;
      for (const itemWidth of widths) {
        const reserveMenu = count < actions.length - 1 ? 44 : 0;
        if (width + itemWidth + reserveMenu > available) break;
        width += itemWidth + 8;
        count += 1;
      }
      setVisibleCount(Math.max(count, Math.min(actions.length, primaryIndex + 1)));
    };
    recompute();
    const observer = new ResizeObserver(recompute);
    if (actionRegion.current?.parentElement) observer.observe(actionRegion.current.parentElement);
    return () => observer.disconnect();
  }, [actions, title]);
  const visible = compactActions
    ? actions.filter((action) => action.primary)
    : actions.slice(0, visibleCount);
  const overflow = compactActions ? actions.filter((action) => !action.primary) : actions.slice(visibleCount);
  return (
    <section className="maataa-shell__pagebar" aria-label={`${title} page controls`}>
      <div className="maataa-shell__page-heading" ref={heading}>
        <h1
          title={accessibleContext ? `${title} · ${accessibleContext}` : title}
          aria-describedby={accessibleContext ? descriptionId : undefined}
        >
          {title}
        </h1>
        {accessibleContext && (
          <span className="maataa-shell__page-description" id={descriptionId}>
            {accessibleContext}
          </span>
        )}
        {status && <span className="maataa-shell__page-status">{status}</span>}
      </div>
      <div className="maataa-shell__page-actions" ref={actionRegion}>
        {visible.map((action) => (
          <button
            key={action.id}
            type="button"
            data-primary={action.primary ? "true" : "false"}
            onClick={action.onSelect}
            disabled={action.disabled}
          >
            {action.label}
          </button>
        ))}
        {overflow.length > 0 && (
          <div className="maataa-shell__overflow">
            <button
              ref={overflowButton}
              type="button"
              aria-label={labels.morePageActions}
              aria-expanded={expanded}
              onKeyDown={(event) => {
                if (event.key === "Escape" && expanded) {
                  setExpanded(false);
                  overflowButton.current?.focus();
                }
              }}
              onClick={() => setExpanded((value) => !value)}
            >
              More
            </button>
            {expanded && (
              <div
                role="menu"
                className="maataa-shell__overflow-menu"
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setExpanded(false);
                    overflowButton.current?.focus();
                  }
                }}
              >
                {overflow.map((action) => (
                  <button
                    role="menuitem"
                    key={action.id}
                    type="button"
                    onClick={() => {
                      action.onSelect();
                      setExpanded(false);
                    }}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="maataa-shell__measure" aria-hidden="true" ref={measure}>
        {actions.map((action) => (
          <button key={action.id} type="button">
            {action.label}
          </button>
        ))}
      </div>
    </section>
  );
}
export function ShellHelperPanel({ open, children }: { open: boolean; children?: React.ReactNode }) {
  const labels = useShellLabels();
  return (
    <aside className={`maataa-shell__helper ${open ? "is-open" : ""}`} aria-label={labels.helperPanel}>
      {open && children}
    </aside>
  );
}
export function ShellBottomBar({
  items,
  hidden = false,
  moreTriggerRef,
}: {
  items: NavItem[];
  hidden?: boolean;
  moreTriggerRef?: React.RefObject<HTMLButtonElement>;
}) {
  const labels = useShellLabels();
  return (
    <nav className="maataa-shell__bottom" aria-label={labels.mobileNavigation} hidden={hidden}>
      {items.slice(0, 5).map((item) =>
        item.onSelect ? (
          <button
            ref={item.id === "more" ? moreTriggerRef : undefined}
            type="button"
            key={item.id}
            aria-haspopup={item.id === "more" ? "dialog" : undefined}
            onClick={item.onSelect}
          >
            <span aria-hidden="true">{item.icon ?? "•"}</span>
            <span>{item.label}</span>
          </button>
        ) : (
          <a href={item.href} key={item.id} aria-current={item.current ? "page" : undefined}>
            <span aria-hidden="true">{item.icon ?? "•"}</span>
            <span>{item.label}</span>
          </a>
        ),
      )}
    </nav>
  );
}

function ShellMobileMore({
  open,
  areas,
  helperOpen,
  onClose,
  onToggleHelper,
}: {
  open: boolean;
  areas: NavArea[];
  helperOpen: boolean;
  onClose: () => void;
  onToggleHelper: () => void;
}) {
  const labels = useShellLabels();
  if (!open) return null;
  return (
    <div className="maataa-shell__mobile-more-scrim" role="presentation" onMouseDown={onClose}>
      <section
        className="maataa-shell__mobile-more"
        role="dialog"
        aria-modal="true"
        aria-label={labels.moreNavigation}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="maataa-shell__mobile-more-grip" aria-hidden="true" />
        <header>
          <h2>{labels.more}</h2>
          <button type="button" onClick={onClose} aria-label={labels.close}>
            ×
          </button>
        </header>
        <button
          className="maataa-shell__mobile-helper-toggle"
          type="button"
          aria-pressed={helperOpen}
          onClick={onToggleHelper}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
            <rect x="2.5" y="3.5" width="15" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12.5 3.5v13" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <span>{labels.toggleHelperPanel}</span>
        </button>
        <nav aria-label={labels.moreNavigation}>
          {areas.map((area) => (
            <section key={area.id} aria-label={area.label}>
              <h3>{area.label}</h3>
              {area.groups
                .flatMap((group) => group.items)
                .map((item) => (
                  <a
                    href={item.href}
                    key={item.id}
                    aria-current={item.current ? "page" : undefined}
                    onClick={onClose}
                  >
                    <span aria-hidden="true">{item.icon ?? "•"}</span>
                    <span>{item.label}</span>
                    {item.badge != null && <span className="maataa-shell__badge">{item.badge}</span>}
                  </a>
                ))}
            </section>
          ))}
        </nav>
      </section>
    </div>
  );
}
export function ShellCommandPalette({
  open,
  onClose,
  items,
}: {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
}) {
  const labels = useShellLabels();
  const search = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  if (!open) return null;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredItems = items.filter((item) => item.label.toLocaleLowerCase().includes(normalizedQuery));
  const activeItem = filteredItems[activeIndex];
  return (
    <div className="maataa-shell__scrim" onMouseDown={onClose}>
      <section
        className="maataa-shell__palette"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shell-palette-title"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <h2 id="shell-palette-title">{labels.commandPaletteTitle}</h2>
        <input
          ref={search}
          autoFocus
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={filteredItems.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
          aria-label={labels.searchCommands}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && filteredItems.length > 0) {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, filteredItems.length - 1));
            } else if (event.key === "ArrowUp" && filteredItems.length > 0) {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter" && activeItem) {
              event.preventDefault();
              window.location.assign(activeItem.href);
            }
          }}
        />
        <div id={listId} role="listbox" aria-label={labels.commands}>
          {filteredItems.map((item, index) => (
            <a
              id={`${listId}-${item.id}`}
              role="option"
              aria-selected={index === activeIndex}
              href={item.href}
              key={item.id}
            >
              {item.label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
export function ShellViewMenu({ mode, onChange }: { mode: ShellMode; onChange: (mode: ShellMode) => void }) {
  const labels = useShellLabels();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div className="maataa-shell__view">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            button.current?.focus();
          }
        }}
        onClick={() => setOpen((value) => !value)}
        aria-label={labels.view}
        title={labels.view}
        aria-haspopup="menu"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M1.8 10S4.8 4.2 10 4.2 18.2 10 18.2 10 15.2 15.8 10 15.8 1.8 10 1.8 10Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
      {open && (
        <div
          className="maataa-shell__view-menu"
          role="menu"
          aria-label={labels.layoutMode}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              button.current?.focus();
            }
          }}
        >
          {(["rail", "top", "compact"] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              role="menuitemradio"
              aria-checked={mode === choice}
              onClick={() => {
                onChange(choice);
                setOpen(false);
                button.current?.focus();
              }}
            >
              {labels.layoutModes[choice]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
