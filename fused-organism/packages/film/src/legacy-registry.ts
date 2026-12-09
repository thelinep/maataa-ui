/** @deprecated Registry namespace aliases retained for one MAATAA UI minor. */
import { masterPrimitiveRegistry } from "@maataa/ui/master-registry";
import type {
  PrimitiveRegistryCategory,
  PrimitiveRegistryItem,
  PrimitiveRegistryStatus,
} from "@maataa/ui/master-registry";

export type { PrimitiveRegistryCategory, PrimitiveRegistryItem, PrimitiveRegistryStatus };
const categoryNumbers = {
  domain: [
    13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 32, 34, 35, 36, 37, 38, 39, 40, 41, 48, 50,
  ],
  workflow: [16],
  evidence: [28, 29, 30, 31, 33],
  composites: [42],
  generative: [43, 44, 45, 46],
  templates: [56],
} as const;
const categoriesFor = (numbers: readonly number[]) =>
  masterPrimitiveRegistry.filter((category) => numbers.includes(category.number));
const catalogFor = (categories: PrimitiveRegistryCategory[]) =>
  categories.flatMap((category) => category.items.map((item) => ({ ...item, category: category.title })));

/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const DomainPrimitivesCategories = categoriesFor(categoryNumbers.domain);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const DomainPrimitivesCatalog = catalogFor(DomainPrimitivesCategories);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const implementedDomainPrimitives = DomainPrimitivesCatalog.filter(
  (item) => item.status === "implemented",
);

/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const WorkflowPrimitivesCategories = categoriesFor(categoryNumbers.workflow);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const WorkflowPrimitivesCatalog = catalogFor(WorkflowPrimitivesCategories);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const implementedWorkflowPrimitives = WorkflowPrimitivesCatalog.filter(
  (item) => item.status === "implemented",
);

/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const EvidencePrimitivesCategories = categoriesFor(categoryNumbers.evidence);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const EvidencePrimitivesCatalog = catalogFor(EvidencePrimitivesCategories);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const implementedEvidencePrimitives = EvidencePrimitivesCatalog.filter(
  (item) => item.status === "implemented",
);

/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const GenerativePrimitivesCategories = categoriesFor(categoryNumbers.generative);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const GenerativePrimitivesCatalog = catalogFor(GenerativePrimitivesCategories);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const implementedGenerativePrimitives = GenerativePrimitivesCatalog.filter(
  (item) => item.status === "implemented",
);

/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const CompositesCategories = categoriesFor(categoryNumbers.composites);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const CompositesCatalog = catalogFor(CompositesCategories);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const implementedComposites = CompositesCatalog.filter((item) => item.status === "implemented");

/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const TemplatesCategories = categoriesFor(categoryNumbers.templates);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const TemplatesCatalog = catalogFor(TemplatesCategories);
/** @deprecated Import @maataa/film instead. Remove in @maataa/ui 1.1.0. */
export const implementedTemplates = TemplatesCatalog.filter((item) => item.status === "implemented");

/** @deprecated Use the @maataa/film package registry. */
export const FilmCategories = masterPrimitiveRegistry.filter(
  (category) => category.canonicalPackage === "@maataa/film",
);
/** @deprecated Use the @maataa/film package registry. */
export const FilmCatalog = catalogFor(FilmCategories);
/** @deprecated Use the @maataa/film package registry. */
export const implementedFilm = FilmCatalog.filter((item) => item.status === "implemented");
