import { ref } from "vue";

const user = ref(null);
const accessToken = ref(null);
const refreshToken = ref(null);

const loading = ref(false);
const error = ref("");

let refreshPromise = null;

async function parseResponse(response) {
	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || `HTTP ${response.status}`);
	}

	return data;
}

// -------------------- SESSION --------------------

function clearSession() {
	user.value = null;
	accessToken.value = null;
	refreshToken.value = null;

	localStorage.removeItem("auth");
}

function setSession(data) {
	user.value = data;
	accessToken.value = data.accessToken;
	refreshToken.value = data.refreshToken;
}

function saveSession(data) {
	setSession(data);

	localStorage.setItem(
		"auth",
		JSON.stringify({
			user: data,
			accessToken: data.accessToken,
			refreshToken: data.refreshToken,
		}),
	);
}

// -------------------- API CORE --------------------

async function apiFetch(url, options = {}) {
	let response = await fetch(url, {
		...options,
		headers: {
			...options.headers,
			Authorization: `Bearer ${accessToken.value}`,
		},
	});

	if (response.ok) {
		return response;
	}

	if (response.status === 401) {
		try {
			await refreshAccessToken();

			response = await fetch(url, {
				...options,
				headers: {
					...options.headers,
					Authorization: `Bearer ${accessToken.value}`,
				},
			});

			return response;
		} catch (err) {
			clearSession();
			throw err;
		}
	}

	throw new Error(`HTTP ${response.status}`);
}

// -------------------- USER API --------------------

async function getCurrentUser() {
	if (!accessToken.value) {
		throw new Error("Нет accessToken");
	}

	const response = await apiFetch("https://dummyjson.com/auth/me", {
		method: "GET",
	});

	const data = await parseResponse(response);

	user.value = data;
	return data;
}

// -------------------- AUTH INIT --------------------

async function initAuth() {
	const auth = localStorage.getItem("auth");

	if (!auth) return;

	try {
		const parsed = JSON.parse(auth);

		accessToken.value = parsed.accessToken;
		refreshToken.value = parsed.refreshToken;
		user.value = parsed.user;

		await getCurrentUser();

		console.log("Session valid");
	} catch (err) {
		console.warn("Session invalid, logging out");
		clearSession();
	}
}

// -------------------- REFRESH TOKEN --------------------

async function doRefresh() {
	if (!refreshToken.value) {
		clearSession();
		throw new Error("No refresh token");
	}

	const response = await fetch("https://dummyjson.com/auth/refresh", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			refreshToken: refreshToken.value,
			expiresInMins: 30,
		}),
	});

	const data = await parseResponse(response);

	accessToken.value = data.accessToken;

	const auth = JSON.parse(localStorage.getItem("auth") || "{}");

	localStorage.setItem(
		"auth",
		JSON.stringify({
			...auth,
			accessToken: data.accessToken,
		})
	);

	return data.accessToken;
}


async function refreshAccessToken() {
	if (refreshPromise) {
		return refreshPromise;
	}

	refreshPromise = doRefresh();

	try {
		return await refreshPromise;
	} finally {
		refreshPromise = null;
	}
}

// -------------------- INIT --------------------

initAuth();

// -------------------- COMPOSABLE --------------------

export function useAuth() {
	async function login(username, password) {
		loading.value = true;
		error.value = "";

		if (!username || !password) {
			error.value = "Введите username и пароль";
			loading.value = false;
			return;
		}

		try {
			const response = await fetch("https://dummyjson.com/auth/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					username,
					password,
					expiresInMins: 30,
				}),
				credentials: "include",
			});

			const data = await parseResponse(response);

			saveSession(data);

			console.log("User logged in:", data);
		} catch (err) {
			error.value = "Ошибка авторизации";
		} finally {
			loading.value = false;
		}
	}

	function logout() {
		clearSession();
	}

	return {
		user,
		accessToken,
		refreshToken,
		loading,
		error,
		login,
		logout,
		getCurrentUser,
	};
} 