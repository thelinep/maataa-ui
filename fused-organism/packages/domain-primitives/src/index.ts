/** @deprecated This package is an alias to @maataa/film; migrate imports before @tlps compatibility removal. */
export {
  DomainPrimitivesCategories,
  DomainPrimitivesCatalog,
  implementedDomainPrimitives,
} from "@maataa/film";
export type { PrimitiveRegistryCategory, PrimitiveRegistryItem, PrimitiveRegistryStatus } from "@maataa/film";
export { Canvas, CanvasSurface, SpatialCanvas } from "@maataa/film";
export type { CanvasObject, CanvasObjectKind, CanvasPoint, CanvasSurfaceProps } from "@maataa/film";
export {
  Scene3D,
  createModel3D,
  defaultCamera3D,
  OrbitControl,
  TransformControl,
  Rotate,
  Scale,
  Translate,
  Material,
  Lighting,
  Environment,
  Viewport,
  Snapshot,
  createGeometry3D,
  modelMatrix,
  multiply4,
  perspective4,
  viewMatrix,
} from "@maataa/film";
export type {
  Scene3DProps,
  Geometry3D,
  Model3D,
  Model3DOptions,
  Vector3,
  Camera3D,
  OrbitControlProps,
  TransformControlProps,
  Material3D,
  Lighting3D,
  Environment3D,
  ViewportProps,
  SnapshotProps,
  GeometryBuffers,
  Matrix4,
} from "@maataa/film";
