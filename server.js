const WebSocket = require('ws');

// Створюємо WebSocket сервер на порту 3000
const wss = new WebSocket.Server({ port: 3000 });
const clients = new Set();
let nextUserId = 1;

// Повідомлення про запуск
console.log(' Сервер чату запущено та очікує на з’єднання на ws://localhost:3000');
console.log('--------------------------------------------------------------------------------------');

// Обробник нових з'єднань
wss.on('connection', (ws) => {
    ws.id = nextUserId++;
    clients.add(ws);

    // Формат для повідомлення про приєднання
    const connectionMessage = `[${new Date().toLocaleTimeString('uk-UA')}]  Новий клієнт #${ws.id} успішно підключився. Всього активних: ${clients.size}`;
    console.log(connectionMessage);

    // Обробник отриманих повідомлень
    ws.on('message', (message) => {

        // Конвертуємо Buffer в рядок
        const messageString = message.toString('utf8');

        // Змінено: Формат повідомлення для розсилки
        const formattedMessage = `[Клієнт #${ws.id}] ${messageString}`;

        // Повідомлення для логу сервера
        console.log(` Отримано від #${ws.id}: "${messageString.substring(0, 50)}${messageString.length > 50 ? '...' : ''}"`);

        // Розсилка повідомлення усім підключеним клієнтам
        for (const client of clients) {
            if (client.readyState === WebSocket.OPEN) {
                // Надсилаємо відформатований рядок
                client.send(formattedMessage);
            }
        }
    });

    // Обробник закриття з'єднання
    ws.on('close', () => {
        clients.delete(ws);

        // Формат для повідомлення про від'єднання
        const closeMessage = `[${new Date().toLocaleTimeString('uk-UA')}]  Клієнт #${ws.id} від'єднався. Залишилося активних: ${clients.size}`;
        console.log(closeMessage);
    });

    ws.on('error', (error) => {
        // Формат для повідомлення про помилку
        console.error(`[ КРИТИЧНА ПОМИЛКА] З'єднання #${ws.id}:`, error.message);
    });
});
