import { msg } from "@maataa/ui/i18n";
import type { ChoiceCardOption } from "@maataa/ui/forms";

/** Film production roles used by crew and account setup flows. */
export const productionRoleOptions: ChoiceCardOption[] = [
  { value: "producer", label: msg("Producer"), icon: "🎬" },
  { value: "director", label: msg("Director"), icon: "🎥" },
  { value: "writer", label: msg("Writer"), icon: "✍️" },
  { value: "dop", label: msg("Cinematographer"), icon: "📷" },
  { value: "editor", label: msg("Editor"), icon: "✂️" },
  { value: "sound", label: msg("Sound"), icon: "🎧" },
  { value: "actor", label: msg("Actor"), icon: "🎭" },
  { value: "music", label: msg("Music"), icon: "🎼" },
  { value: "production", label: msg("Production team"), icon: "📋" },
];
