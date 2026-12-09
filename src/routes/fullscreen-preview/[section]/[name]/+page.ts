import { error } from "@sveltejs/kit";
import { getRegistryItemContent } from "$lib/registry/catalog";
import type { RegistrySectionId } from "$lib/registry/sections";
import type { PageLoad } from "./$types";

const sections: RegistrySectionId[] = ["components", "blocks", "utilities"];

/** Bare, scrollable preview document for the docs fullscreen device frame. */
export const load: PageLoad = ({ params }) => {
  const section = params.section as RegistrySectionId;
  if (!sections.includes(section) || !getRegistryItemContent(section, params.name)) {
    error(404, "Preview not found");
  }
  return { section, name: params.name };
};
