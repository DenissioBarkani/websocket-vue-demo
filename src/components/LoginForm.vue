<script setup>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useAuth } from "../composables/useAuth.js";

const { user, loading, error, login, logout, getCurrentUser } = useAuth();

const username = ref("");
const password = ref("");

function loginHandler() {
    login(username.value, password.value);
}
</script>

<template>
    <form v-if="!user" @submit.prevent="loginHandler" class="page">
        <div class="card">
            <h1>Авторизация</h1>

            <div class="form-group">
                <label>Username</label>
                <input
                    type="text"
                    placeholder="Введите username"
                    v-model="username"
                />
            </div>

            <div class="form-group">
                <label>Password</label>
                <input
                    type="password"
                    placeholder="Введите пароль"
                    v-model="password"
                />
            </div>

            <button class="login-btn" :disabled="loading" type="submit">
                Войти
            </button>

            <div class="divider"></div>

            <div class="status">
                <span>Статус:</span>
                <strong>{{
                    loading ? "Авторизация..." : error || "Не авторизован"
                }}</strong>
            </div>
        </div>
    </form>
    <div v-else class="page">
        <div class="card">
            <h1>Добро пожаловать!</h1>
            <p>Вы успешно авторизованы.</p>
            <button @click="logout" class="login-btn">Выйти</button>
            <button @click="getCurrentUser" class="login-btn">
                Обновить информацию
            </button>
            <div class="status" v-if="user">
                <span>Ваши данные:</span>
                <div>
                    <pre style="background-color: #f8f9fa; padding: 12px; border-radius: 8px; overflow-x: auto; max-width: 300px">{{ user }}</pre>
                </div>
            </div>
        </div>
    </div>
    
</template>

<style scoped>
* {
    box-sizing: border-box;
}

.page {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #f4f6f9;
    padding: 20px;
}

.card {
    width: 100%;
    max-width: 420px;
    background: white;
    border-radius: 14px;
    padding: 32px;
    box-shadow:
        0 10px 30px rgba(0, 0, 0, 0.08),
        0 2px 8px rgba(0, 0, 0, 0.05);
}

h1 {
    margin: 0 0 28px;
    text-align: center;
    font-size: 28px;
}

.form-group {
    display: flex;
    flex-direction: column;
    margin-bottom: 18px;
}

label {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 600;
    color: #555;
}

input {
    height: 44px;
    padding: 0 14px;
    border: 1px solid #d9d9d9;
    border-radius: 8px;
    outline: none;
    font-size: 15px;
    transition: 0.2s;
}

input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.login-btn {
    width: 100%;
    height: 46px;
    margin-top: 10px;
    border: none;
    border-radius: 8px;
    background: #2563eb;
    color: white;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: 0.2s;
}

.login-btn:hover {
    background: #1d4ed8;
}

.login-btn:active {
    transform: scale(0.99);
}

.divider {
    margin: 24px 0;
    height: 1px;
    background: #ececec;
}

.status {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
}

.status strong {
    color: #dc2626;
}
</style>
