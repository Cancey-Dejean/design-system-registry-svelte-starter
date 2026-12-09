<script lang="ts">
  import { onMount, tick, type Component } from "svelte";
  import ComponentPreview from "./component-preview.svelte";
  import { loadRegistryItemPreview } from "$lib/registry/catalog";
  import type { RegistrySectionId } from "$lib/registry/sections";
  let {
    section,
    name,
    fullscreen = false,
  }: { section: RegistrySectionId; name: string; fullscreen?: boolean } = $props();
  let Preview: Component | null = $state(null);
  let failed = $state(false);
  onMount(() => {
    // Gallery thumbnails hide the page chrome; the fullscreen frame keeps it and scrolls.
    if (!fullscreen) document.body.setAttribute("data-block-preview", "");
    let cancelled = false;
    void (async () => {
      try {
        const component = await loadRegistryItemPreview(section, name);
        if (cancelled) return;
        Preview = component;
        if (!component) failed = true;
        await tick();
        if (!cancelled) window.parent.postMessage({ type: component ? "registry-preview-ready" : "registry-preview-error", name }, window.location.origin);
      } catch {
        if (!cancelled) { failed = true; window.parent.postMessage({ type: "registry-preview-error", name }, window.location.origin); }
      }
    })();
    return () => { cancelled = true; if (!fullscreen) document.body.removeAttribute("data-block-preview"); };
  });
</script>
<svelte:head><meta name="robots" content="noindex" /></svelte:head>
{#if fullscreen}
  <main class="flex min-h-dvh flex-col *:data-[slot=component-preview]:min-h-dvh *:data-[slot=component-preview]:rounded-none *:data-[slot=component-preview]:border-0">
    {#if Preview}
      <ComponentPreview><Preview /></ComponentPreview>
    {:else if failed}
      <p class="m-auto text-sm text-muted-foreground">No preview available.</p>
    {/if}
  </main>
{:else}
  <main class={section === "components" ? "flex min-h-svh items-center justify-center p-8" : "min-h-svh"}>
    {#if Preview}
      <div class={section === "components" ? "w-full max-w-xl" : "w-full"}>
        <ComponentPreview><Preview /></ComponentPreview>
      </div>
    {:else if failed}<p class="text-sm text-muted-foreground">No preview available.</p>{/if}
  </main>
{/if}
