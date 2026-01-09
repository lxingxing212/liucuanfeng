/* 班级树洞前端逻辑 - 功能100%不变 路径239210116 科技版样式适配 */
let msgData = [];
const STATIC_PREFIX = '/239210116';
const API_URL = `${STATIC_PREFIX}/api/messages`;

const msgInput = document.getElementById('msgInput');
const nicknameInput = document.getElementById('nicknameInput');
const sendBtn = document.getElementById('sendBtn');
const msgList = document.getElementById('msgList');
const charCount = document.getElementById('charCount');
const errorTip = document.getElementById('errorTip');

const rootStyle = getComputedStyle(document.documentElement);
const ERROR_COLOR = rootStyle.getPropertyValue('--error-color').trim();
const GRAY_TEXT = rootStyle.getPropertyValue('--text-gray').trim();

function renderMessages() {
    msgList.innerHTML = '';
    if (msgData.length === 0) {
        msgList.innerHTML = `
            <li class="message-card">
                <div class="msg-content">暂无留言，快来发布第一条树洞吧～</div>
            </li>
        `;
        return;
    }
    msgData.slice().reverse().forEach(msg => {
        const li = document.createElement('li');
        li.className = 'message-card';
        li.innerHTML = `
            <div class="msg-nickname">${msg.nickname || '匿名用户'}</div>
            <div class="msg-content">${msg.content}</div>
            <div class="msg-meta">
                <span class="time">${msg.time}</span>
                <div class="like-area">
                    <button class="btn-like" onclick="likeMessage(${msg.id})">
                        <i class="fas fa-heart"></i> <span class="like-count">${msg.likes || 0}</span>
                    </button>
                </div>
                <button class="btn-delete" onclick="deleteMessage(${msg.id})">
                    <i class="fas fa-trash-alt"></i> 删除
                </button>
            </div>
        `;
        msgList.appendChild(li);
    });
}

msgInput.addEventListener('input', function() {
    const len = this.value.length;
    charCount.textContent = `${len}/200`;
    charCount.style.color = len >= 200 ? ERROR_COLOR : GRAY_TEXT;
    errorTip.textContent = '';
});

function validateInput() {
    const nickname = nicknameInput.value.trim();
    const content = msgInput.value.trim();
    if (!content) {
        errorTip.textContent = '💡 留言内容不能为空哦～';
        return false;
    }
    if (nickname.length > 10) {
        errorTip.textContent = '💡 昵称不能超过10个字～';
        return false;
    }
    return true;
}

window.deleteMessage = function(id) {
    if (!confirm("确定要删除这条树洞吗？")) return;
    fetch(`${API_URL}/${id}`, { method: 'DELETE' })
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(() => loadMessages())
        .catch(() => alert('删除失败，请稍后重试'));
};

window.likeMessage = function(id) {
    fetch(`${API_URL}/${id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(data => {
        const msg = msgData.find(item => item.id === id);
        if (msg) {
            msg.likes = data.likes;
            renderMessages();
        }
    })
    .catch(() => alert('点赞失败，请稍后重试'));
};

function loadMessages() {
    fetch(API_URL)
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(data => {
            msgData = data;
            renderMessages();
        })
        .catch(() => alert('加载留言失败，请刷新页面'));
}

sendBtn.addEventListener('click', () => {
    if (!validateInput()) return;
    const nickname = nicknameInput.value.trim() || '匿名用户';
    const content = msgInput.value.trim();
    
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 发送中...';
    
    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, content })
    })
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(() => {
        nicknameInput.value = '';
        msgInput.value = '';
        charCount.textContent = '0/200';
        charCount.style.color = GRAY_TEXT;
        loadMessages();
    })
    .catch(() => alert('发送失败，请稍后重试'))
    .finally(() => {
        sendBtn.disabled = false;
        sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i> 发送留言';
    });
});

window.onload = () => {
    loadMessages();
    msgInput.addEventListener('keydown', e => {
        if (e.ctrlKey && e.key === 'Enter') sendBtn.click();
    });
};