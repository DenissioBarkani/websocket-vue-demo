import { createRouter, createWebHistory } from "vue-router";

import LoginPage from "../pages/LoginPage.vue";
import ProfilePage from "../pages/ProfilePage.vue";
import AdminPage from "../pages/AdminPage.vue";
import NotFoundPage from "../pages/NotFoundPage.vue";
import HomePage from "../pages/HomePage.vue";

import { user, isAuthInitialized, initAuth } from "../composables/useAuth";

const router = createRouter({
	history: createWebHistory(),
	routes: [
		{
			path: "/",
			component: HomePage,
		},
		{
			path: "/login",
			component: LoginPage,
		},
		{
			path: "/profile",
			component: ProfilePage,
			meta: {
				requiresAuth: true,
			},
		},
		{
			path: "/admin",
			component: AdminPage,
			meta: {
				requiresAuth: true,
			},
		},
		{
			path: "/:pathMatch(.*)*",
			component: NotFoundPage,
		},
	],
});

router.beforeEach(async (to) => {
	if (!isAuthInitialized.value) {
		await initAuth();
	}
	if (to.meta.requiresAuth && !user.value) {
		return "/login";
	}
});

export default router;