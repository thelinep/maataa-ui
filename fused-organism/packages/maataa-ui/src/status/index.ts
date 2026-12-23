/**
 * @maataa/ui/status
 * Category: status
 */

// Re-export types
export type { Readiness, BadgeTone, StatusBadgeProps } from "./StatusBadge";

export type { SpinnerProps, SpinnerSize } from "./Spinner";
export type { StepIndicatorProps, Step, StepState } from "./StepIndicator";
export type { ScanStatusBadgeProps, ScanStatus } from "./ScanStatusBadge";
export type { TimerProps, TimerResult } from "./Timer";

// Re-export components
export { StatusBadge } from "./StatusBadge";
export { Spinner } from "./Spinner";
export { StepIndicator } from "./StepIndicator";
export { ScanStatusBadge, scanStatusLabel } from "./ScanStatusBadge";
export { Timer, formatDuration, spokenDuration } from "./Timer";
export { Alert, type AlertProps, type AlertTone } from "./Alert";

// Catalogue A: shared states
export { Skeleton, type SkeletonProps } from "./Skeleton";
export { OfflineBanner, useOnlineStatus, type OfflineBannerProps } from "./OfflineBanner";
export { SyncStatus, type SyncStatusProps, type SyncState } from "./SyncStatus";
export { RetryCountdown, type RetryCountdownProps } from "./RetryCountdown";
export { SessionExpiryWarning, type SessionExpiryWarningProps } from "./SessionExpiryWarning";

// Catalogue B
export { SignedUrlStatus, type SignedUrlStatusProps } from "./SignedUrlStatus";
export { OverrunAlert, type OverrunAlertProps } from "./OverrunAlert";
export {
  ScheduleConflictBadge,
  type ScheduleConflictBadgeProps,
  type ScheduleConflict,
} from "./ScheduleConflictBadge";

// Catalogue C
export {
  StateBadge,
  clearanceStates,
  renderStates,
  qcStates,
  signatureStates,
  deliveryStates,
  publicationStates,
  approvalStates,
  permitStates,
  type StateBadgeProps,
  type StateDef,
  type StateMap,
} from "./StateBadge";
export { LockIndicator, type LockIndicatorProps } from "./LockIndicator";
export {
  LastOwnerWarning,
  ScreenReaderModeIndicator,
  SyncOpsDashboard,
  type LastOwnerWarningProps,
  type ScreenReaderModeIndicatorProps,
  type SyncOpsDashboardProps,
  type SyncDevice,
} from "./AdminStatus";

// UI element catalog batch G
export {
  CountBadge,
  PriorityBadge,
  IndeterminateProgress,
  BufferingIndicator,
  LoadingOverlay,
  SkeletonTable,
  type CountBadgeProps,
  type PriorityBadgeProps,
  type Priority,
  type IndeterminateProgressProps,
  type BufferingIndicatorProps,
  type LoadingOverlayProps,
  type SkeletonTableProps,
} from "./Indicators";
