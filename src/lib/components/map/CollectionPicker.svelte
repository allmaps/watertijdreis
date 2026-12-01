<script lang="ts">
	import { onMount } from "svelte";
	import { Check, MagnifyingGlass, WarningCircle } from "phosphor-svelte";
	import type { HistoricMapSeries } from "$lib/map/HistoricMapSeries.svelte";
	import type { CollectionState } from "$lib/types/historicmap";

	let { series }: { series: HistoricMapSeries } = $props();

	let query = $state("");

	function matches(c: CollectionState, q: string) {
		const needle = q.trim().toLowerCase();
		if (!needle) return true;
		return [c.title, c.id, c.sheets, c.description].some((text) => text?.toLowerCase().includes(needle));
	}

	const shown = $derived(series.collections.filter((c) => matches(c, query)));

	onMount(() => {
		void series.loadCollectionIndex();
	});
</script>

<section class="flex flex-col gap-2">
	<div class="flex items-center justify-between gap-2">
		<span class="font-semibold text-white/90">
			Verzamelingen
			<span class="font-normal text-white/50 tabular-nums">
				· {series.activeCollections.size} van {series.collections.length}
			</span>
		</span>

		<span class="flex gap-1">
			<button
				type="button"
				onclick={() => series.setAllCollections(false)}
				disabled={series.activeCollections.size === 0}
				class="cursor-pointer rounded px-1.5 py-0.5 text-[11px] text-white/70 hover:bg-white/10 hover:text-white disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
			>
				Geen
			</button>
			<button
				type="button"
				onclick={() => series.setAllCollections(true)}
				class="cursor-pointer rounded px-1.5 py-0.5 text-[11px] text-white/70 hover:bg-white/10 hover:text-white"
			>
				Alles
			</button>
		</span>
	</div>

	{#if series.collections.length > 8}
		<label class="relative block">
			<MagnifyingGlass size="14" class="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-white/50" />
			<input
				type="search"
				bind:value={query}
				placeholder="Zoek rivier of bladnummer"
				class="h-8 w-full rounded-md border border-white/20 bg-white/10 pr-2 pl-8 text-xs text-white placeholder:text-white/40 focus:border-white/50 focus:outline-none"
			/>
		</label>
	{/if}

	<ul class="scrollable flex max-h-72 flex-col gap-1 overflow-y-auto" aria-label="Verzamelingen">
		{#each shown as c (c.id)}
			{@const on = series.activeCollections.has(c.id)}
			<li>
				<button
					type="button"
					aria-pressed={on}
					title={c.description}
					onclick={() => series.toggleCollection(c.id)}
					class="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors {on
						? 'border-white/40 bg-white/15'
						: 'border-white/10 bg-white/5 hover:bg-white/10'}"
				>
					<span
						class="flex size-5 shrink-0 items-center justify-center rounded border transition-colors {on
							? 'bg-wtr-pink border-wtr-pink text-white'
							: 'border-white/30'}"
					>
						{#if c.status === "loading"}
							<span class="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
						{:else if on}
							<Check size="12" weight="bold" />
						{/if}
					</span>

					<span class="flex min-w-0 flex-1 flex-col gap-0.5">
						<span class="line-clamp-2 text-xs leading-snug font-medium text-white">{c.title}</span>
						<span class="font-mono text-[10px] text-white/50">
							{c.id}{c.sheets ? ` · blad ${c.sheets}` : ""}
						</span>
					</span>

					{#if c.status === "error"}
						<WarningCircle size="16" class="shrink-0 text-red-300" aria-label="Laden mislukt" />
					{:else if c.count !== undefined}
						<span class="shrink-0 text-[10px] text-white/50 tabular-nums">{c.count} bladen</span>
					{/if}
				</button>
			</li>
		{:else}
			<li class="px-1 py-4 text-center text-white/50">Geen verzameling gevonden.</li>
		{/each}
	</ul>
</section>
