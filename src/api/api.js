export async function requestJson(url, options = {}) {
	const response = await fetch(url, options);
	let data = null;

	try {
		data = await response.json();
	} catch {
		data = null;
	}

	if (!response.ok) {
		throw new Error(data?.message || `HTTP ${response.status}`);
	}

	return data;
}
