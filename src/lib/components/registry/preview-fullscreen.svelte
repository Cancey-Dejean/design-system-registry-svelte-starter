<script lang="ts" module>
  import MonitorIcon from "@lucide/svelte/icons/monitor";
  import LaptopIcon from "@lucide/svelte/icons/laptop";
  import TabletIcon from "@lucide/svelte/icons/tablet";
  import SmartphoneIcon from "@lucide/svelte/icons/smartphone";

  /** Device widths offered in the floating toolbar, widest first. */
  const previewDevices = [
    { id: "desktop", label: "Desktop", width: 1920, Icon: MonitorIcon },
    { id: "laptop", label: "Laptop", width: 1440, Icon: LaptopIcon },
    { id: "tablet", label: "Tablet", width: 768, Icon: TabletIcon },
    { id: "phone", label: "Phone", width: 375, Icon: SmartphoneIcon },
  ] as const;

  type PreviewDeviceId = (typeof previewDevices)[number]["id"];
</script>

<script lang="ts">
  import MaximizeIcon from "@lucide/svelte/icons/maximize";
  import XIcon from "@lucide/svelte/icons/x";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import * as Tooltip from "$registry/items/components/tooltip/index.js";
  import { Button } from "$registry/items/components/button/index.js";
  import { cn } from "$lib/utils";
  import type { RegistrySectionId } from "$lib/registry/sections";
  import PreviewDeviceFrame from "./preview-device-frame.svelte";

  let { section, name, title }: { section: RegistrySectionId; name: string; title: string } =
    $props();

  let deviceId = $state<PreviewDeviceId>("laptop");
  const device = $derived(
    previewDevices.find((option) => option.id === deviceId) ?? previewDevices[0],
  );
</script>

<!-- Opens a registry item's preview in a viewport-filling dialog with device widths. -->
<Dialog.Root>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props: tooltipProps })}
        <Dialog.Trigger {...tooltipProps}>
          {#snippet child({ props })}
            <Button variant="ghost" size="icon-sm" aria-label="Open fullscreen preview" {...props}>
              <MaximizeIcon />
            </Button>
          {/snippet}
        </Dialog.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content>Fullscreen</Tooltip.Content>
  </Tooltip.Root>

  <Dialog.Content
    showCloseButton={false}
    class="top-0 left-0 flex h-dvh w-dvw max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 ring-0 sm:max-w-none"
  >
    <header class="flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4 pr-2">
      <Dialog.Title class="truncate">{title} preview</Dialog.Title>
      <Dialog.Close>
        {#snippet child({ props })}
          <Button variant="ghost" size="icon-sm" {...props}>
            <XIcon />
            <span class="sr-only">Close</span>
          </Button>
        {/snippet}
      </Dialog.Close>
    </header>
    <div class="relative flex min-h-0 flex-1 flex-col p-4 pb-20">
      <PreviewDeviceFrame {section} {name} {title} width={device.width} />
      <div
        role="toolbar"
        aria-label="Preview width"
        class="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border bg-popover/90 p-1 shadow-lg backdrop-blur"
      >
        {#each previewDevices as option (option.id)}
          {@const active = option.id === device.id}
          <Tooltip.Root>
            <!-- Handlers go on the trigger so bits-ui merges them with its own. -->
            <Tooltip.Trigger
              aria-label="{option.label} ({option.width}px)"
              aria-pressed={active}
              onclick={() => (deviceId = option.id)}
            >
              {#snippet child({ props })}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class={cn(active && "bg-accent text-accent-foreground")}
                  {...props}
                >
                  <option.Icon />
                </Button>
              {/snippet}
            </Tooltip.Trigger>
            <Tooltip.Content>{option.label} · {option.width}px</Tooltip.Content>
          </Tooltip.Root>
        {/each}
        <span class="min-w-16 px-2 text-center text-xs text-muted-foreground tabular-nums">
          {device.width}px
        </span>
      </div>
    </div>
  </Dialog.Content>
</Dialog.Root>
