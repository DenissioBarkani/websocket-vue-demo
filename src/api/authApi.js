import { requestJson } from "./api";


export async function loginRequest(username, password) {
	return await requestJson("https://dummyjson.com/auth/login", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			username,
			password,
			expiresInMins: 30,
		}),
	});
}

export async function getCurrentUserRequest(accessToken) {
	return await requestJson("https://dummyjson.com/auth/me", {
		method: "GET",
		headers: {
			Authorization: `Bearer ${accessToken}`,
		},
	});
}


export async function refreshRequest(refreshToken) {
	return await requestJson("https://dummyjson.com/auth/refresh", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			refreshToken,
			expiresInMins: 30,
		}),
	});
}
