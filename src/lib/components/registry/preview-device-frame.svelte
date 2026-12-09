<script lang="ts">
  import { Skeleton } from "$registry/items/components/skeleton/index.js";
  import type { RegistrySectionId } from "$lib/registry/sections";

  let {
    section,
    name,
    title,
    width,
  }: { section: RegistrySectionId; name: string; title: string; width: number } = $props();

  let frame: HTMLIFrameElement | undefined;
  let ready = $state(false);
  let stageWidth = $state(0);
  let stageHeight = $state(0);
  const scale = $derived(stageWidth > 0 ? Math.min(1, stageWidth / width) : 1);

  /** Mirror the docs theme (dark mode, accent palette) into the same-origin frame. */
  function syncTheme() {
    const root = frame?.contentDocument?.documentElement;
    if (!root) return;
    root.classList.toggle("dark", document.documentElement.classList.contains("dark"));
    for (const attribute of ["data-accent", "data-theme"]) {
      const value = document.documentElement.getAttribute(attribute);
      if (value) root.setAttribute(attribute, value);
      else root.removeAttribute(attribute);
    }
  }

  function observeStage(stage: HTMLDivElement) {
    const resize = new ResizeObserver(([entry]) => {
      if (!entry) return;
      stageWidth = entry.contentRect.width;
      stageHeight = entry.contentRect.height;
    });
    resize.observe(stage);
    const theme = new MutationObserver(syncTheme);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-accent", "data-theme"],
    });
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  }

  function connectFrame(element: HTMLIFrameElement) {
    frame = element;
    return () => {
      frame = undefined;
    };
  }

  function handleMessage(event: MessageEvent) {
    if (
      event.origin !== window.location.origin ||
      event.source !== frame?.contentWindow ||
      event.data?.name !== name
    )
      return;
    if (event.data.type === "registry-preview-ready" || event.data.type === "registry-preview-error") {
      ready = true;
    }
  }
</script>

<svelte:window onmessage={handleMessage} />

<div {@attach observeStage} class="relative min-h-0 flex-1">
  <div
    class="relative mx-auto h-full overflow-hidden rounded-lg bg-background ring-1 ring-foreground/10 transition-[width] duration-200 ease-out motion-reduce:transition-none"
    style:width="{width * scale}px"
  >
    <iframe
      {@attach connectFrame}
      title="{title} preview"
      src="/fullscreen-preview/{section}/{name}"
      onload={syncTheme}
      class="absolute top-0 left-0 origin-top-left border-0"
      style:width="{width}px"
      style:height="{stageHeight / scale}px"
      style:scale={String(scale)}
    ></iframe>
    {#if !ready}
      <div
        class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background p-8"
      >
        <Skeleton class="h-4 w-2/3 max-w-sm motion-reduce:animate-none" />
        <Skeleton class="h-20 w-full max-w-xs motion-reduce:animate-none" />
        <span class="text-xs text-muted-foreground">Loading preview…</span>
      </div>
    {/if}
  </div>
</div>
