import type { HistoricMap } from "$lib/types/historicmap";

type LanguageMap = Record<string, string[] | undefined>;
type AnnotationItem = {
	label?: LanguageMap;
	metadata?: { label: LanguageMap; value: LanguageMap }[];
};

function pick(map?: LanguageMap, lang = "nl") {
	if (!map) return undefined;
	return (map[lang] ?? map.en ?? map.none ?? Object.values(map)[0])?.[0];
}

export function metadataFromAnnotationItem(item: AnnotationItem | undefined): Partial<HistoricMap> {
	if (!item) return {};

	const metadata = (item.metadata ?? [])
		.map((m): [string, string] => [pick(m.label) ?? "", pick(m.value) ?? ""])
		.filter(([label, value]) => label && value);

	const find = (label: string) => metadata.find(([l]) => l === label)?.[1];

	const title = find("Titel") ?? pick(item.label);
	const dateLabel = find("Datering");
	const date = find("Datering (ISO)");

	const years = (date ?? dateLabel ?? "").match(/\d{4}/g)?.map(Number) ?? [];

	const sheetNumber = title?.match(/\bno\.?\s*(\d+)/i)?.[1];

	const result: Partial<HistoricMap> = { metadata };
	if (title) result.label = title;
	if (date) result.date = date;
	if (dateLabel) result.dateLabel = dateLabel;
	if (years.length) {
		result.yearStart = Math.min(...years);
		result.yearEnd = Math.max(...years);
	}
	if (sheetNumber) result.number = Number(sheetNumber);

	return result;
}
