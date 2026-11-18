import type { LayerSpecification, Map as MaplibreMap, SourceSpecification } from "maplibre-gl";
import { basemapStyle, LABELS_LAYERS } from "$lib/map/basemap";
import { MapLayer, type MapLayerOptions } from "./MapLayer.svelte";

export type ProtomapsPart = "all" | "water" | "labels";

export interface ProtomapsLayerOptions extends Omit<MapLayerOptions, "type"> {
	part: ProtomapsPart;
	lang?: string;
}

const labelIds = new Set<string>(LABELS_LAYERS);

const isWater = (l: LayerSpecification) => l.type !== "symbol" && l.id.startsWith("water");

const PART_FILTERS: Record<ProtomapsPart, (l: LayerSpecification) => boolean> = {
	all: () => true,
	water: isWater,
	labels: (l) => labelIds.has(l.id),
};

const OPACITY_PROPS: Record<string, string[]> = {
	background: ["background-opacity"],
	fill: ["fill-opacity"],
	line: ["line-opacity"],
	symbol: ["text-opacity", "icon-opacity"],
	circle: ["circle-opacity", "circle-stroke-opacity"],
	"fill-extrusion": ["fill-extrusion-opacity"],
	raster: ["raster-opacity"],
	heatmap: ["heatmap-opacity"],
};

function scaleOpacity(value: unknown, k: number): unknown {
	if (value === undefined) return k;
	if (typeof value === "number") return value * k;
	if (!Array.isArray(value)) return value;

	const op = value[0];
	if (typeof op === "string" && op.startsWith("interpolate")) {
		return value.map((v, i) => (i >= 4 && i % 2 === 0 ? scaleOpacity(v, k) : v));
	}
	if (op === "step") {
		return value.map((v, i) => (i >= 2 && i % 2 === 0 ? scaleOpacity(v, k) : v));
	}
	return ["*", value, k];
}

export class ProtomapsLayer extends MapLayer {
	readonly part: ProtomapsPart;
	readonly #specs: LayerSpecification[];
	readonly #sources: Record<string, SourceSpecification>;
	readonly #ids: string[];

	constructor({ part, lang = "nl", ...base }: ProtomapsLayerOptions) {
		super({ ...base, type: "basemap" });
		this.part = part;

		const style = basemapStyle(lang);
		this.#sources = style.sources as Record<string, SourceSpecification>;

		this.#specs = (style.layers as LayerSpecification[])
			.filter(PART_FILTERS[part])
			.map((spec) => ({ ...spec, id: `${base.id}:${spec.id}` }));
		this.#ids = this.#specs.map((s) => s.id);
	}

	get mapLayerIds() {
		return this.#ids;
	}

	mount(map: MaplibreMap) {
		this.map = map;

		for (const [id, spec] of Object.entries(this.#sources)) {
			if (!map.getSource(id)) map.addSource(id, spec);
		}

		const visibility = this.effectiveVisible ? "visible" : "none";
		for (const spec of this.#specs) {
			if (map.getLayer(spec.id)) continue;
			map.addLayer({ ...spec, layout: { ...spec.layout, visibility } } as LayerSpecification);
		}
	}

	unmount() {
		const map = this.map;
		if (!map) return;

		for (const id of [...this.#ids].reverse()) {
			if (map.getLayer(id)) map.removeLayer(id);
		}

		const used = new Set((map.getStyle().layers ?? []).map((l) => ("source" in l ? l.source : undefined)));
		for (const id of Object.keys(this.#sources)) {
			if (!used.has(id) && map.getSource(id)) map.removeSource(id);
		}

		this.map = null;
	}

	protected applyVisibility(visible: boolean) {
		if (!this.map) return;
		for (const id of this.#ids) {
			if (this.map.getLayer(id)) this.map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
		}
	}

	protected applyOpacity(opacity: number) {
		const map = this.map;
		if (!map) return;

		for (const spec of this.#specs) {
			if (!map.getLayer(spec.id)) continue;

			const paint = (spec.paint ?? {}) as Record<string, unknown>;
			for (const prop of OPACITY_PROPS[spec.type] ?? []) {
				map.setPaintProperty(spec.id, prop, scaleOpacity(paint[prop], opacity) as any);
			}
		}
	}
}
