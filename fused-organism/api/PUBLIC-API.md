# MAATAA Kernel Public API

Generated from all public kernel, product and TLPS package entry points. The separate TypeScript React product package maintains its own export map. Do not edit manually.

## `@maataa/adapter-sdk`

Entry: `./src/index.mjs`

- `createCameraSimulatorAdapter`
- `defineAdapter`

## `@maataa/ai`

Entry: `./src/index.mjs`

- `agentStep`
- `createHeadlessComponent`
- `recommendationViewModel`
- `usageSnapshot`

## `@tlps/composites`

Entry: `./dist/index.js`

- `CompositesCatalog`
- `CompositesCategories`
- `implementedComposites`

## `@maataa/contracts`

Entry: `./src/index.mjs`

- `assertContract`
- `schemas`
- `validateContract`

## `@maataa/control`

Entry: `./src/index.mjs`

- `acquireLease`
- `controlComponent`
- `controlComponents`
- `controlledStopRequest`
- `createCommand`
- `createHeadlessComponent`
- `evaluateSafety`
- `executeGovernedCommand`
- `isTerminal`
- `releaseLease`
- `renewLease`
- `revokeLease`
- `terminalStates`
- `transition`

## `@maataa/core`

Entry: `./src/index.mjs`

- `accessibleName`
- `assertInteractiveA11y`
- `createHeadlessComponent`
- `liveRegionPoliteness`
- `primitive`
- `primitiveNames`
- `semanticTokens`

## `@tlps/domain-primitives`

Entry: `./dist/index.js`

- `Canvas`
- `CanvasSurface`
- `DomainPrimitivesCatalog`
- `DomainPrimitivesCategories`
- `Environment`
- `Lighting`
- `Material`
- `OrbitControl`
- `Rotate`
- `Scale`
- `Scene3D`
- `Snapshot`
- `SpatialCanvas`
- `TransformControl`
- `Translate`
- `Viewport`
- `createGeometry3D`
- `createModel3D`
- `defaultCamera3D`
- `implementedDomainPrimitives`
- `modelMatrix`
- `multiply4`
- `perspective4`
- `viewMatrix`

## `@maataa/domain-registry`

Entry: `./src/index.mjs`

- `assertRegistryPublishable`
- `getContextDependencies`
- `getContextDependents`
- `getRegistryGate`
- `getRegistryHeatmap`
- `lookupDependencies`
- `manifest`
- `registry`
- `resolveProductComposition`
- `resolveRoute`
- `searchRegistry`
- `validateRegistry`

## `@maataa/events`

Entry: `./dist/index.js`

_No named exports._

## `@tlps/evidence-primitives`

Entry: `./dist/index.js`

- `EvidencePrimitivesCatalog`
- `EvidencePrimitivesCategories`
- `implementedEvidencePrimitives`

## `@maataa/film`

Entry: `./dist/index.js`

- `AltitudeDisplay`
- `ApprovalFrameMarker`
- `AttendanceGrid`
- `CHAT_3D_PROMPT`
- `CHAT_BLOCKS_PROMPT`
- `CHAT_BLOCK_KINDS`
- `CHAT_DIAGRAM_PROMPT`
- `CHAT_MEDIA_PROMPT`
- `CallSheetEditor`
- `CallSheetPrintView`
- `CallSheetPublishBar`
- `CallTimeBadge`
- `CameraAnglePicker`
- `Canvas`
- `CanvasSurface`
- `CastingProfileCard`
- `CharacterTracker`
- `ChatChart`
- `ChatChoices`
- `ChatMap`
- `CompositesCatalog`
- `CompositesCategories`
- `CraftServiceMealCard`
- `CrewIdCard`
- `CrewMemberAvatar`
- `CrewPositionRow`
- `CrewProfile`
- `DEPARTMENT_COLORS`
- `DeliverySpecCard`
- `DepartmentCoverageGrid`
- `DietaryBadge`
- `DirectorNotesPanel`
- `DomainPrimitivesCatalog`
- `DomainPrimitivesCategories`
- `DroneFlightLog`
- `Environment`
- `EvidencePrimitivesCatalog`
- `EvidencePrimitivesCategories`
- `FilmCatalog`
- `FilmCategories`
- `FormatToolbar`
- `GenerativePrimitivesCatalog`
- `GenerativePrimitivesCategories`
- `Lighting`
- `LocalChat`
- `LocationComparisonCard`
- `LocationSite`
- `Material`
- `OperatorSelector`
- `OrbitControl`
- `OvertimeIndicator`
- `PRODUCTION_DEPARTMENTS`
- `PackageSummaryBar`
- `PerDiemTable`
- `PermitTimelineStrip`
- `PitchDeliveryReceipt`
- `PitchRecipientSelector`
- `PitchSlideThumbnail`
- `ProductionListingCard`
- `ProductionListingGrid`
- `RehearsalSceneList`
- `RescheduleRequest`
- `Rotate`
- `Scale`
- `Scene3D`
- `SceneNavigator`
- `SceneProgressTracker`
- `ScriptAnalysisChart`
- `ScriptEditor`
- `ShotList`
- `ShotTypeSelector`
- `SidesViewer`
- `SkillMeter`
- `Slate`
- `Snapshot`
- `SpatialCanvas`
- `TemplatesCatalog`
- `TemplatesCategories`
- `TimesheetEntryForm`
- `TimesheetList`
- `TimesheetWeekSummary`
- `TransformControl`
- `Translate`
- `VehicleCapacityCard`
- `VehicleRateRow`
- `VfxShotTable`
- `Viewport`
- `WaiverSignatureBlock`
- `WardrobeScheduleCard`
- `WeatherWidget`
- `WorkflowPrimitivesCatalog`
- `WorkflowPrimitivesCategories`
- `WorkstationOutputs`
- `cameraAngles`
- `charactersOf`
- `createGeometry3D`
- `createModel3D`
- `defaultCamera3D`
- `departmentColor`
- `elementLabels`
- `fetchNovaOutputs`
- `findArtifacts`
- `findTasks`
- `formatHM`
- `fromNovaCallSheet`
- `fromNovaShotList`
- `hoursWorked`
- `implementedComposites`
- `implementedDomainPrimitives`
- `implementedEvidencePrimitives`
- `implementedFilm`
- `implementedGenerativePrimitives`
- `implementedTemplates`
- `implementedWorkflowPrimitives`
- `modelMatrix`
- `multiply4`
- `nextElementType`
- `pagesFromEighths`
- `parseSceneHeading`
- `perspective4`
- `productionRoleOptions`
- `readNovaOutput`
- `renderChatBlock`
- `repairShotList`
- `sceneRowsFromShotList`
- `scenesOf`
- `shotTypes`
- `storyboardSwatches`
- `viewMatrix`

## `@tlps/generative-primitives`

Entry: `./dist/index.js`

- `GenerativePrimitivesCatalog`
- `GenerativePrimitivesCategories`
- `implementedGenerativePrimitives`

## `@maataa/governance`

Entry: `./src/index.mjs`

- `canDispatch`
- `createHeadlessComponent`
- `evidenceReceipt`
- `policyOutcomes`

## `@maataa/labs`

Entry: `./dist/index.js`

- `AncestralChainFlow`
- `AudienceRecommendationMeter`
- `BeingAvatar`
- `CHAKRAS`
- `ChakraCategoryRow`
- `ContractExpiryPill`
- `ContractStatusBadge`
- `CostDriverRow`
- `CrowdfundingProgressBar`
- `DistributionEventLog`
- `GasEstimate`
- `GovernanceVoteCard`
- `InvestorRow`
- `LanguageCulturalTimeline`
- `ProfitDistributionRing`
- `RewardTierCard`
- `SPECIES`
- `ScenarioSwitcher`
- `SmartContractStatusCard`
- `TLPClassificationCard`
- `TokenBalanceCard`
- `TransactionConfirmDialog`
- `TransactionList`
- `WalletAddress`
- `WalletConnectButton`
- `daysUntil`
- `inrShort`
- `shortAddress`

## `@maataa/primitives`

Entry: `./dist/index.js`

- `AspectRatio`
- `Badge`
- `Box`
- `Button`
- `Card`
- `Container`
- `Divider`
- `FieldContext`
- `Flex`
- `Grid`
- `Input`
- `Portal`
- `ScrollArea`
- `Spacer`
- `Stack`
- `VisuallyHidden`
- `primitiveComponents`
- `useField`

## `@maataa/react`

Entry: `./src/index.mjs`

- `REACT_ADAPTER_CONTRACT_VERSION`
- `REACT_PEER_RANGE`
- `createMaataaReact`
- `validateReactHost`

## `@maataa/recipes`

Entry: `./src/index.mjs`

- `governedCameraControlRecipe`

## `@maataa/registry`

Entry: `./src/index.mjs`

- `getRegistryEntry`
- `isRegisteredComponent`
- `registry`

## `@maataa/renderer`

Entry: `./src/index.mjs`

- `createRenderPlan`
- `renderText`

## `@maataa/shell`

Entry: `./dist/index.js`

- `DEFAULT_SHELL_LABELS`
- `ShellBottomBar`
- `ShellCommandPalette`
- `ShellFrame`
- `ShellHelperPanel`
- `ShellPageBar`
- `ShellPageIntro`
- `ShellProvider`
- `ShellRail`
- `ShellSkipLink`
- `ShellTopBar`
- `ShellTopStrip`
- `ShellViewMenu`
- `useShell`
- `useShellLabels`

## `@tlps/templates`

Entry: `./dist/index.js`

- `TemplatesCatalog`
- `TemplatesCategories`
- `implementedTemplates`

## `@maataa/testing`

Entry: `./src/index.mjs`

- `approvedApproval`
- `approvedPolicy`
- `assertTerminal`
- `connectedCameraSimulator`

## `@maataa/tokens`

Entry: `./dist/index.js`

- `builtInThemes`
- `chartTokens`
- `colorTokens`
- `darkChartTokens`
- `darkColorTokens`
- `darkTheme`
- `fontFamilyPalette`
- `hemantTheme`
- `highContrastTheme`
- `limeTheme`
- `paperColorPalette`
- `paperTheme`
- `radiusPalette`
- `radiusTokens`
- `responsiveBreakpoints`
- `shellSizes`
- `spacingTokens`
- `themeToCss`
- `themeToCssVariables`
- `themesToCss`
- `tlpsV2Theme`
- `tokenVarName`
- `transitionTokens`
- `typographyTokens`

## `@tlps/workflow-primitives`

Entry: `./dist/index.js`

- `WorkflowPrimitivesCatalog`
- `WorkflowPrimitivesCategories`
- `implementedWorkflowPrimitives`
