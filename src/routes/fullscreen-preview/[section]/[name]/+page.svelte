<script lang="ts">
  import IsolatedPreview from "$lib/components/registry/isolated-preview.svelte";
  let { data } = $props();
</script>

{#key `${data.section}/${data.name}`}
  <IsolatedPreview section={data.section} name={data.name} fullscreen />
{/key}
