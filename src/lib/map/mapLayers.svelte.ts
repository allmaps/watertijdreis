import type { Map as MaplibreMap } from "maplibre-gl";
import type { MapLayer } from "./MapLayer.svelte";
import { RasterMapLayer } from "./RasterMapLayer.svelte";
import { VectorMapLayer } from "./VectorMapLayer.svelte";
import { AhnMapLayer } from "./AhnMapLayer.svelte";
import type { MapContext } from "./mapContext.svelte";
import { ProtomapsLayer } from "./ProtomapsLayer.svelte";

export function createAvailableLayers(mapContext: MapContext): MapLayer[] {
	return [
		...mapContext.historic.createSeries(),

		new VectorMapLayer({
			id: "waterschapsgrenzen",
			name: "Waterschapsgrenzen",
			themeColor: "#75f",
			opacity: 1,
			sourceId: "waterschapsgrenzen",
			data: "./waterschapsgrenzen.geojson",
			labelField: "naam",
			added: true,
		}),
		new RasterMapLayer({
			id: "satelliet",
			name: "Luchtfoto Actueel Ortho 25cm RGB",
			themeColor: "#4a4",
			opacity: 0.7,
			type: "pdok-wms",
			sourceId: "satelliet",
			layerId: "satelliet-layer",
			tiles: [
				"https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0?service=WMS&version=1.1.1&request=GetMap&layers=Actueel_ortho25&styles=&format=image/jpeg&transparent=true&height=256&width=256&srs=EPSG:3857&bbox={bbox-epsg-3857}",
			],
			minzoom: 6,
			maxzoom: 20,
			added: false,
		}),
		new AhnMapLayer({ id: "ahn", name: "Dynamische Hoogtekaart", themeColor: "#fa4", opacity: 0.7 }),
		new ProtomapsLayer({ id: "basemap", name: "Basiskaart", themeColor: "#888", opacity: 0.7, part: "all" }),
		new ProtomapsLayer({
			id: "basemap-water",
			name: "Water (basiskaart)",
			themeColor: "#59f",
			opacity: 1,
			part: "water",
		}),
		new ProtomapsLayer({
			id: "basemap-labels",
			name: "Plaatsnamen (basiskaart)",
			themeColor: "#888",
			opacity: 1,
			part: "labels",
		}),
	];
}

export function addUserLocationCircle(map: MaplibreMap) {
	if (map.getSource("user-location")) return;

	map.addSource("user-location", {
		type: "geojson",
		data: { type: "FeatureCollection", features: [] },
	});

	map.addLayer({
		id: "user-location",
		type: "circle",
		source: "user-location",
		paint: {
			"circle-radius": ["interpolate", ["linear"], ["zoom"], 0, 6, 22, 20],
			"circle-color": "#f4a",
			"circle-opacity": 0,
			"circle-stroke-color": "#ffffff",
			"circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 0, 0, 22, 6],
			"circle-stroke-opacity": 0,
			"circle-opacity-transition": { duration: 400 },
			"circle-radius-transition": { duration: 400 },
			"circle-stroke-width-transition": { duration: 700 },
			"circle-stroke-opacity-transition": { duration: 400 },
		},
	});
}
