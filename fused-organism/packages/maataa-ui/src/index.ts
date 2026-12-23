/**
 * @maataa/ui
 * Production-grade UI component library for Maataa OS
 *
 * Main entry point - re-exports all categories
 */

// Core exports by category
export * from "./primitives";
export * from "./typography";
export * from "./forms";
export * from "./actions";
export * from "./surfaces";
export * from "./navigation";
export * from "./maps";
export * from "./effects";
export * from "./data";
export * from "./work-surfaces";
export {
  Avatar,
  initialsOf,
  FactList,
  Pill,
  Card,
  FrameHeader,
  FrameTabs,
  FrameToolbar,
  SearchField,
  FilterSelect,
  FrameTable,
  FrameFooter,
  Inspector,
  Progress,
  Stepper,
  type Tone,
  type Crumb,
  type FrameTab,
  type Column,
} from "./frames";
export * from "./status";
export * from "./trust";
export * from "./devices";
export * from "./graph";
export * from "./topology";
export * from "./observability";
export * from "./hud";
export * from "./runtime";
export * from "./knowledge";
export * from "./ai";
export * from "./code";
export * from "./notebook";
export * from "./whiteboard";
export * from "./deploy";
export * from "./mobile";
export { ThemeProvider, useTheme, type ThemeName, type ThemeContextValue, type ThemeProviderProps } from "./themes/ThemeProvider";
export { ThemeToggle, type ThemeToggleProps } from "./themes/ThemeToggle";
export { ThemePicker, useThemePreference, type ThemePickerProps, type ThemePreference } from "./themes/ThemePicker";
export { ThemePreferenceHead, type ThemePreferenceHeadProps } from "./themes/ThemePreferenceHead";
export {
  THEME_ATTRIBUTE,
  THEME_CHOICE_ATTRIBUTE,
  DEFAULT_THEME_STORAGE_KEY,
  resolveThemeChoice,
  themeInitScript,
  themePreferenceCss,
  type ThemeChoice,
  type ThemePreferenceOptions,
} from "./themes/themePreference";
export {
  paperTheme, darkTheme, tlpsV2Theme, highContrastTheme, hemantTheme, limeTheme,
  builtInThemes, themeToCss, themeToCssVariables, themesToCss,
  type MaataaTheme, type ThemesToCssOptions,
} from "./tokens";
export * from "./i18n";
export * from "./masterPrimitiveRegistry";

// Version
export const VERSION = "1.0.0-alpha.7";
export const PACKAGE_NAME = "@maataa/ui";
