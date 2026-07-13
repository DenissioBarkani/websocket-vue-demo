<script setup>
import { RouterLink } from "vue-router";

import Header from "../components/Header.vue";
import WebSocket from "../components/WebSocket.vue";
</script>

<template>
    <Header />

    <main class="container">
        <RouterLink to="/login">
            <button>Авторизоваться</button>
        </RouterLink>

        <WebSocket />
    </main>
</template>

<style scoped>
.container {
    max-width: 1200px;
    margin: 0 auto;
}
</style>