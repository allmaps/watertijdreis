const cache = new Map<string, Promise<unknown>>();

export function loadJson<T>(url: string): Promise<T> {
	let promise = cache.get(url);
	if (!promise) {
		promise = fetch(url).then((r) => {
			if (!r.ok) throw new Error(`${r.status} ${url}`);
			return r.json();
		});
		promise.catch(() => cache.delete(url));
		cache.set(url, promise);
	}
	return promise as Promise<T>;
}
