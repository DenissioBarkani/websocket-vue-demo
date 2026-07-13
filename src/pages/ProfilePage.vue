<script setup>
import { useAuth } from "../composables/useAuth";

const { user } = useAuth();
</script>

<template>
    <div>
        <h1>Профиль</h1>

        <p>Добро пожаловать, {{ user?.firstName }}</p>
    </div>
</template>