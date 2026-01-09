const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

// ================= 核心路径配置 全部修改为 239210116 =================
const PUBLIC_FOLDER = path.resolve(__dirname, 'public');
const STATIC_PREFIX = '/239210116'; // 彻底替换为239210116
// =================================================================

// 打印关键信息，方便排查问题，确保文件存在
console.log('========================================');
console.log('📁 项目根目录：', __dirname);
console.log('📂 静态文件目录：', PUBLIC_FOLDER);
console.log('🔗 前端访问前缀：', STATIC_PREFIX);
console.log('✅ 静态目录是否存在：', fs.existsSync(PUBLIC_FOLDER));
console.log('✅ index.html是否存在：', fs.existsSync(path.join(PUBLIC_FOLDER, 'index.html')));
console.log('✅ style.css是否存在：', fs.existsSync(path.join(PUBLIC_FOLDER, 'style.css')));
console.log('✅ script.js是否存在：', fs.existsSync(path.join(PUBLIC_FOLDER, 'script.js')));
console.log('========================================');

// 强制检查静态目录，不存在直接报错退出，保证可靠性
if (!fs.existsSync(PUBLIC_FOLDER)) {
  console.error('❌ 错误：public文件夹不存在！请按目录结构创建并放入HTML/CSS/JS');
  process.exit(1);
}

// 解析JSON请求
app.use(express.json());

// 静态资源托管 核心绑定 /239210116 → public文件夹
app.use(STATIC_PREFIX, express.static(PUBLIC_FOLDER, {
  setHeaders: (res, path) => {
    console.log(`📤 静态文件访问：${path} → 加载成功`);
  }
}));

// 数据库初始化，功能不变
const db = new sqlite3.Database('treehole.db', (err) => {
  if (err) {
    console.error('❌ 数据库连接失败：', err.message);
    process.exit(1);
  }
  console.log('✅ 数据库连接成功');
});

// 创建留言表，结构不变
db.run(`CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT DEFAULT '匿名用户',
  content TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  time TEXT NOT NULL
)`, (err) => {
  if (err) console.error('❌ 表创建失败：', err.message);
});

// API接口 全部修改为 239210116 前缀
const API_PATH = `${STATIC_PREFIX}/api/messages`;

// 获取所有留言
app.get(API_PATH, (req, res) => {
  db.all("SELECT * FROM messages", (err, rows) => {
    if (err) {
      console.error('❌ 获取留言失败：', err.message);
      return res.status(500).json({ error: '获取失败' });
    }
    res.json(rows || []);
  });
});

// 新增留言
app.post(API_PATH, (req, res) => {
  const { nickname, content } = req.body;
  if (!content || content.trim() === '') {
    return res.status(400).json({ error: '内容不能为空' });
  }
  const time = new Date().toLocaleString('zh-CN');
  db.run(`INSERT INTO messages (nickname, content, time) VALUES (?, ?, ?)`,
    [nickname?.trim() || '匿名用户', content.trim(), time],
    function (err) {
      if (err) {
        console.error('❌ 新增留言失败：', err.message);
        return res.status(500).json({ error: '发送失败' });
      }
      res.json({ id: this.lastID, success: true });
    }
  );
});

// 点赞接口
app.post(`${API_PATH}/:id/like`, (req, res) => {
  const { id } = req.params;
  db.run(`UPDATE messages SET likes = likes + 1 WHERE id = ?`, [id], (err) => {
    if (err) {
      console.error('❌ 点赞失败：', err.message);
      return res.status(500).json({ error: '点赞失败' });
    }
    db.get(`SELECT likes FROM messages WHERE id = ?`, [id], (err, row) => {
      res.json({ likes: row?.likes || 0 });
    });
  });
});

// 删除留言接口
app.delete(`${API_PATH}/:id`, (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM messages WHERE id = ?`, [id], (err) => {
    if (err) {
      console.error('❌ 删除留言失败：', err.message);
      return res.status(500).json({ error: '删除失败' });
    }
    res.json({ success: true });
  });
});

// 首页路由 239210116 访问首页
app.get(STATIC_PREFIX, (req, res) => {
  const indexPath = path.join(PUBLIC_FOLDER, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('❌ index.html不存在！请检查public文件夹');
  }
});

// 启动服务
app.listen(port, () => {
  console.log(`🎉 服务启动成功！访问地址：http://localhost:${port}${STATIC_PREFIX}`);
  console.log(`📌 完整访问地址：http://localhost:3000/239210116`);
});