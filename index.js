const mineflayer = require('mineflayer');
const { pathfinder, movements, goals } = require('mineflayer-pathfinder');
const autoEat = require('mineflayer-auto-eat').plugin;

// ==================== [ الإعدادات ] ====================
const CONFIG = {
    host: 'mobi2225.aternos.me', // IP السيرفر
    port: 37310,                         // البورت
    username: 'Player_Alex99',          // اسم البوت (خليه طبيعي)
    owner: 'YOUR_MINECRAFT_NAME',       // اسمك للتحكم
    password: 'YourPassword123'         // كلمة السر إذا السيرفر فيه تسجيل
};

// ردود عشوائية طبيعية لو حد نادى البوت باسمه
const RANDOM_RESPONSES = [
    'chbeyk?', 'yehedik', 'afk chweya bro', '3asba xD', 'wait min', 'mrigel'
];

function startUltimateBot() {
    console.log('[+] جاري تشغيل البوت الأسطوري مقاوم الحظر...');

    const bot = mineflayer.createBot({
        host: CONFIG.host,
        port: CONFIG.port,
        username: CONFIG.username,
        version: false,
        checkTimeoutInterval: 60 * 1000,
        hideErrors: true
    });

    bot.loadPlugin(pathfinder);
    bot.loadPlugin(autoEat);

    // ==================== [ عند الدخول ] ====================
    bot.on('spawn', () => {
        console.log(`[+] البوت (${bot.username}) متصل الآن وجاهز!`);

        const defaultMove = new movements(bot);
        // تقليل سرعة المشي والتنقل باش يبان حقيقي
        defaultMove.canFly = false;
        bot.pathfinder.setMovements(defaultMove);

        // إعداد الأكل التلقائي
        bot.autoEat.options = {
            priority: 'foodPoints',
            startAt: 14,
            bannedFood: ['rotten_flesh', 'spider_eye', 'poisonous_potato']
        };

        // تشغيل الروتين البشري
        startHumanBehavior(bot);
    });

    // ==================== [ تجاوز التسجيل والتفاعل ] ====================
    bot.on('messagestr', (message) => {
        const msg = message.toLowerCase();
        
        // Auto-Login / Auto-Register
        if (msg.includes('/register')) {
            bot.chat(`/register ${CONFIG.password} ${CONFIG.password}`);
        } else if (msg.includes('/login')) {
            bot.chat(`/login ${CONFIG.password}`);
        }

        // إذا كتب حد اسم البوت في الشات، يجاوب كأنه انسان
        if (msg.includes(CONFIG.username.toLowerCase()) && !msg.includes(CONFIG.owner.toLowerCase())) {
            setTimeout(() => {
                const reply = RANDOM_RESPONSES[Math.floor(Math.random() * RANDOM_RESPONSES.length)];
                bot.chat(reply);
            }, Math.random() * 3000 + 1000); // ينتظر بين ثانية و4 ثواني قبل الرد
        }
    });

    // ==================== [ الأوامر الصامتة الخاصة بيك ] ====================
    bot.on('chat', (username, message) => {
        if (username !== CONFIG.owner) return;

        const args = message.split(' ');
        const command = args[0].toLowerCase();

        switch (command) {
            case '!come':
                const target = bot.players[username]?.entity;
                if (target) {
                    bot.pathfinder.setGoal(new goals.GoalFollow(target, 1.5));
                }
                break;

            case '!stop':
                bot.pathfinder.setGoal(null);
                bot.clearControlStates();
                break;

            case '!say':
                const text = args.slice(1).join(' ');
                if (text) bot.chat(text);
                break;

            case '!dropall':
                dropAllItems(bot);
                break;

            case '!status':
                bot.chat(`HP: ${Math.round(bot.health)}/20 | Food: ${Math.round(bot.food)}/20`);
                break;
        }
    });

    // ==================== [ إعادة الاتصال الذكي ] ====================
    bot.on('end', (reason) => {
        // وقت عشوائي تماماً بين دقيقة و 3 دقائق
        const waitTime = Math.floor(Math.random() * (180000 - 60000) + 60000);
        console.log(`[-] انقطع الاتصال (${reason}). إعادة المحاولة بعد ${Math.round(waitTime / 1000)} ثانية...`);
        setTimeout(startUltimateBot, waitTime);
    });

    bot.on('error', (err) => console.log('[-] Error:', err.message));
}

// ==================== [ نظام المحاكاة البشرية المتقدم ] ====================
function startHumanBehavior(bot) {
    function routine() {
        if (!bot.entity) return;

        const actions = [
            // 1. تدوير الرأس ببطء وبشكل سلس (Smooth Look)
            async () => {
                const targetYaw = (Math.random() * Math.PI * 2) - Math.PI;
                const targetPitch = (Math.random() * 0.4) - 0.2;
                await smoothLook(bot, targetYaw, targetPitch);
            },
            // 2. انحناء (Sneak)
            () => {
                bot.setControlState('sneak', true);
                setTimeout(() => bot.setControlState('sneak', false), Math.random() * 1200 + 400);
            },
            // 3. قفزة عشوائية
            () => {
                bot.setControlState('jump', true);
                setTimeout(() => bot.setControlState('jump', false), 200);
            },
            // 4. خطوة جانبية قصيرة
            () => {
                const dir = Math.random() > 0.5 ? 'left' : 'right';
                bot.setControlState(dir, true);
                setTimeout(() => bot.setControlState(dir, false), Math.random() * 400 + 200);
            },
            // 5. تبديل السلاح/الأغراض في اليد
            () => {
                const slot = Math.floor(Math.random() * 9);
                bot.setQuickBarSlot(slot);
            }
        ];

        // تطبيق حركتين مع بعضهم في بعض الأحيان
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        randomAction();

        // التوقيت غير منتظم إطلاقاً (بين 8 و 25 ثانية)
        const delay = Math.floor(Math.random() * (25000 - 8000) + 8000);
        setTimeout(routine, delay);
    }

    routine();
}

// دالة تدوير الرأس بسلاسة (تمنع كشف الـ Anti-Cheat للتلفت المفاجئ)
async function smoothLook(bot, targetYaw, targetPitch) {
    const steps = 10;
    const currentYaw = bot.entity.yaw;
    const currentPitch = bot.entity.pitch;

    for (let i = 1; i <= steps; i++) {
        const yaw = currentYaw + (targetYaw - currentYaw) * (i / steps);
        const pitch = currentPitch + (targetPitch - currentPitch) * (i / steps);
        await bot.look(yaw, pitch, false);
        await new Promise(resolve => setTimeout(resolve, 50));
    }
}

// دالة رمي الأغراض
async function dropAllItems(bot) {
    for (const item of bot.inventory.items()) {
        try {
            await bot.tossStack(item);
        } catch (e) {}
    }
}

startUltimateBot();