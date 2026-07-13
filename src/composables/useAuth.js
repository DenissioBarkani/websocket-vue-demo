
import { ref } from "vue";
import {
	loginRequest,
	getCurrentUserRequest,
	refreshRequest,
} from "../api/authApi";

export const user = ref(null);
export const accessToken = ref(null);
export const refreshToken = ref(null);

export const loading = ref(false);
export const error = ref("");
export const isAuthInitialized = ref(false);
let refreshPromise = null;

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
		})
	);
}

async function refreshAccessToken() {
	if (refreshPromise) return refreshPromise;

	refreshPromise = (async () => {
		if (!refreshToken.value) {
			clearSession();
			throw new Error("No refresh token");
		}

		const data = await refreshRequest(refreshToken.value);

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
	})();

	try {
		return await refreshPromise;
	} finally {
		refreshPromise = null;
	}
}

async function getCurrentUser() {
	if (!accessToken.value) throw new Error("No token");

	const data = await getCurrentUserRequest(accessToken.value);
	user.value = data;

	return data;
}

async function login(username, password) {
	loading.value = true;
	error.value = "";

	try {
		const data = await loginRequest(username, password);
		saveSession(data);
	} catch (err) {
		error.value = err.message;
	} finally {
		loading.value = false;
	}
}

function logout() {
	clearSession();
}

async function initAuthInternal() {
	isAuthInitialized.value = false;

	const auth = localStorage.getItem("auth");
	if (!auth) {
		isAuthInitialized.value = true;
		return;
	}

	try {
		const parsed = JSON.parse(auth);

		user.value = parsed.user;
		accessToken.value = parsed.accessToken;
		refreshToken.value = parsed.refreshToken;

		try {
			await getCurrentUser();
		} catch {
			if (refreshToken.value) {
				const data = await refreshRequest(refreshToken.value);

				accessToken.value = data.accessToken;

				const updated = JSON.parse(localStorage.getItem("auth") || "{}");

				localStorage.setItem(
					"auth",
					JSON.stringify({
						...updated,
						accessToken: data.accessToken,
					})
				);

				await getCurrentUser();
			} else {
				throw new Error("No refresh token");
			}
		}
	} catch {
		clearSession();
	} finally {
		isAuthInitialized.value = true;
	}
}

let initPromise = null;

export async function initAuth() {
	if (initPromise) return initPromise;

	initPromise = initAuthInternal();

	try {
		return await initPromise;
	} finally {
		initPromise = null;
	}
}

initAuth();

export function useAuth() {
	return {
		user,
		accessToken,
		refreshToken,
		loading,
		error,
		isAuthInitialized,
		login,
		logout,
		getCurrentUser,
	};
}
