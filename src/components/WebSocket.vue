<script setup>
import { ref, onMounted, computed, onUnmounted } from "vue";

const connectionStatus = ref("Не подключено");
const trade = ref(null);
const socket = ref(null);

onMounted(() => {
    connect();
});

onUnmounted(() => {
    socket.value?.close();
});

const formattedTime = computed(() => {
    if (!trade.value) return "";

    return new Date(trade.value.E).toLocaleTimeString();
});

function connect() {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
        console.log("WebSocket уже подключен");
        return;
    }

    socket.value = new WebSocket(
        "wss://stream.binance.com:9443/ws/btcusdt@trade",
    );

    socket.value.addEventListener("open", () => {
        console.log("WebSocket открыт");
        connectionStatus.value = "Подключено";
    });

    socket.value.addEventListener("message", (event) => {
        const data = JSON.parse(event.data);

        if (trade.value?.p !== data.p) {
            trade.value = data;
        }
    });

    socket.value.addEventListener("error", () => {
        connectionStatus.value = "Ошибка";
    });

    socket.value.addEventListener("close", () => {
        connectionStatus.value = "Закрыто";
    });
}

const disconnect = () => {
    if (socket.value) {
        socket.value?.close();
        socket.value = null;
    }
};
</script>

<template>
    <div class="container">
        <h2>📈 BTC/USDT Live</h2>

        <p>
            <strong>Статус:</strong>
            {{ connectionStatus }}
        </p>

        <div v-if="trade" class="card">
            <p><strong>Пара:</strong> {{ trade.s }}</p>
            <p><strong>Цена:</strong> {{ trade.p }} USDT</p>
            <p><strong>Количество:</strong> {{ trade.q }} BTC</p>
            <p><strong>Тип события:</strong> {{ formattedTime }}</p>
        </div>
        <button @click="disconnect">Отключиться</button>
        <button @click="connect">Подключиться</button>
    </div>
</template>
<style scoped>
.container {
    max-width: 600px;
    margin: 40px auto;
    padding: 24px;
    font-family: Arial, sans-serif;
}

.card {
    margin-top: 20px;
    padding: 16px;
    border: 1px solid #dcdcdc;
    border-radius: 8px;
}

.card p {
    margin: 8px 0;
}
</style>
