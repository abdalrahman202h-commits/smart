// app.js

// 1. استيراد خدمات Firebase من ملف config.js
import { auth, database } from './config.js';

// 2. العناصر المساعدة (DOM Elements)
const loginForm = document.getElementById('login-form');
const controlPanel = document.getElementById('control-panel');
const message = document.getElementById('message');
const ledManualBtn = document.getElementById('led-manual-btn');
const fanManualBtn = document.getElementById('fan-manual-btn');
const notification = document.getElementById('notification');

// دالة لعرض إشعار مؤقت
function showNotification(text) {
    notification.textContent = text;
    notification.style.opacity = 1;
    setTimeout(() => {
        notification.style.opacity = 0;
    }, 3000); 
}

// --------------------------------------------------------------------------------
// وظائف المصادقة (Authentication)
// تم تعريفها على مستوى window لتكون متاحة من onclick في ملف HTML
// --------------------------------------------------------------------------------

window.handleLogin = function() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    message.textContent = "جاري محاولة تسجيل الدخول...";

    // استخدام auth المستورد
    auth.signInWithEmailAndPassword(email, password)
        .catch((error) => {
            let errorMessage = "حدث خطأ في تسجيل الدخول. يرجى التأكد من البيانات.";
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                errorMessage = "البريد الإلكتروني أو كلمة السر غير صحيحة.";
            } else if (error.code === 'auth/invalid-email') {
                 errorMessage = "صيغة البريد الإلكتروني غير صحيحة.";
            } else if (error.code === 'auth/network-request-failed') {
                 errorMessage = "فشل الاتصال بالإنترنت. يرجى التحقق من اتصالك.";
            }
            console.error("Firebase Auth Error:", error);
            message.textContent = errorMessage;
        });
}

window.handleLogout = function() {
    // استخدام auth المستورد
    auth.signOut();
}

// --------------------------------------------------------------------------------
// وظائف التحكم (Sending Commands to Firebase)
// --------------------------------------------------------------------------------

window.toggleManual = function(device) {
    const path = `controls/${device}/manual`;
    // استخدام database المستورد
    database.ref(path).once('value').then(snapshot => {
        const currentState = snapshot.val();
        const newState = !currentState; 
        database.ref(path).set(newState).then(() => {
            const action = newState ? 'تفعيل' : 'إلغاء تفعيل';
            const deviceName = device === 'led' ? 'الإضاءة' : 'المروحة';
            showNotification(`${action} التحكم اليدوي في ${deviceName}.`);
        });
    }).catch(error => {
        console.error("Error reading manual state:", error);
        showNotification("حدث خطأ أثناء محاولة التحكم اليدوي.");
    });
}

window.toggleAutomation = function(isEnabled) {
    // استخدام database المستورد
    database.ref('controls/automation/motionEnabled').set(isEnabled)
        .then(() => {
            const state = isEnabled ? 'تفعيل' : 'إلغاء تفعيل';
            showNotification(`${state} أتمتة الحركة بنجاح.`);
        })
        .catch(error => {
            console.error("Error setting automation state:", error);
            showNotification("حدث خطأ في تحديث إعدادات الأتمتة.");
        });
}

window.updateSchedule = function(device, type) {
    const inputId = `${device}-${type.toLowerCase()}-time`;
    const timeValue = document.getElementById(inputId).value;
    const path = `controls/${device}/schedule${type}`;
    
    // استخدام database المستورد
    database.ref(path).set(timeValue)
        .then(() => {
            const deviceName = device === 'led' ? 'الإضاءة' : 'المروحة';
            const action = type === 'ON' ? 'تشغيل' : 'إيقاف';
            showNotification(`تم جدولة ${action} ${deviceName} عند ${timeValue}.`);
        })
        .catch(error => {
            console.error("Error setting schedule:", error);
            showNotification("حدث خطأ في تحديث الجدولة الزمنية.");
        });
}


// --------------------------------------------------------------------------------
// وظائف مراقبة الحالة (Receiving Status from ESP32)
// --------------------------------------------------------------------------------

function monitorDeviceStatus() {
    // استخدام database المستورد
    database.ref('status/led').on('value', snapshot => {
        const status = snapshot.val();
        if (status === true) {
            ledManualBtn.textContent = 'الإضاءة: قيد التشغيل (اضغط للإيقاف)';
            ledManualBtn.classList.add('off');
            ledManualBtn.classList.remove('on');
        } else {
            ledManualBtn.textContent = 'الإضاءة: إيقاف (اضغط للتشغيل)';
            ledManualBtn.classList.add('on');
            ledManualBtn.classList.remove('off');
        }
    });

    // استخدام database المستورد
    database.ref('status/fan').on('value', snapshot => {
        const status = snapshot.val();
        if (status === true) {
            fanManualBtn.textContent = 'المروحة: قيد التشغيل (اضغط للإيقاف)';
            fanManualBtn.classList.add('off');
            fanManualBtn.classList.remove('on');
        } else {
            fanManualBtn.textContent = 'المروحة: إيقاف (اضغط للتشغيل)';
            fanManualBtn.classList.add('on');
            fanManualBtn.classList.remove('off');
        }
    });

    // استخدام database المستورد
    database.ref('sensors').on('value', snapshot => {
        const sensors = snapshot.val() || {};
        document.getElementById('temp-value').textContent = sensors.temp ? sensors.temp.toFixed(1) : '--';
        document.getElementById('humidity-value').textContent = sensors.humidity ? sensors.humidity.toFixed(1) : '--';

        const motionStatus = sensors.motion;
        const motionElement = document.getElementById('motion-value');

        if (motionStatus === true) {
            motionElement.textContent = 'تم الكشف عن حركة';
            motionElement.className = 'sensor-value motion-detected';
        } else {
            motionElement.textContent = 'لا يوجد حركة';
            motionElement.className = 'sensor-value motion-clear';
        }
    });
    
    // استخدام database المستورد
    database.ref('controls').once('value', snapshot => {
        const controls = snapshot.val() || {};
        const ledControls = controls.led || {};
        const fanControls = controls.fan || {};
        
        const motionToggle = document.getElementById('motion-automation-toggle');
        motionToggle.checked = controls.automation?.motionEnabled || false;

        document.getElementById('led-on-time').value = ledControls.scheduleON || '';
        document.getElementById('led-off-time').value = ledControls.scheduleOFF || '';
        document.getElementById('fan-on-time').value = fanControls.scheduleON || '';
        document.getElementById('fan-off-time').value = fanControls.scheduleOFF || '';
    });
}

// --------------------------------------------------------------------------------
// نقطة بداية التطبيق (Auth State Listener)
// --------------------------------------------------------------------------------

// استخدام auth المستورد
auth.onAuthStateChanged(user => {
    if (user) {
        loginForm.style.display = 'none';
        controlPanel.style.display = 'block';
        message.textContent = '';
        monitorDeviceStatus();
    } else {
        loginForm.style.display = 'block';
        controlPanel.style.display = 'none';
        message.textContent = 'يرجى تسجيل الدخول للمتابعة.'; 
    }
});