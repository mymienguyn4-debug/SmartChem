require('dotenv').config();
console.log('--- SERVER CONFIG ---');
console.log('EMAIL_USER:', process.env.EMAIL_USER ? 'FOUND' : 'NOT FOUND');
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? 'FOUND' : 'NOT FOUND');
console.log('---------------------');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');
const { Parser } = require('json2csv');
const cron = require('node-cron');

// --- CẤU HÌNH FIREBASE ---
try {
  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: "smartchem-c67fa"
    });
    console.log("Firebase Admin Initialized for: smartchem-c67fa");
  }
} catch (error) {
  console.error("Firebase Admin Error:", error.message);
}
const db = admin.firestore();

const app = express();
const server = http.createServer(app);

// --- MIDDLEWARE ---
app.use(cors({ origin: "*" }));
app.use(express.json());

// --- CẤU HÌNH NODEMAILER ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER?.trim(),
    pass: process.env.EMAIL_PASS?.trim()
  }
});

// --- API ENDPOINTS ---

// 1. Lấy dữ liệu thống kê người dùng
app.get('/api/user-stats/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const docRef = db.collection('users').doc(uid);
    const docSnap = await docRef.get();
    
    if (!docSnap.exists) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.status(200).json(docSnap.data());
  } catch (error) {
    console.error("API User Stats Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// 2. Lưu hồ sơ người dùng
app.post('/api/save-profile', async (req, res) => {
  const { uid, profileData } = req.body;
  try {
    if (!uid) throw new Error("Missing UID");
    await db.collection('users').doc(uid).set(profileData, { merge: true });
    res.status(200).json({ success: true, message: "Hồ sơ đã được lưu!" });
  } catch (error) {
    console.error("API Save Profile Error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Gửi Email Báo cáo (HTML chuyên nghiệp)
app.post('/api/send-email', async (req, res) => {
  const { to, subject, html } = req.body;
  console.log(`--- TIẾN TRÌNH GỬI MAIL ---`);
  console.log(`Gửi tới: ${to}`);
  console.log(`Dùng User: ${process.env.EMAIL_USER}`);
  console.log(`Độ dài Pass: ${process.env.EMAIL_PASS?.length} ký tự`);
  try {
    if (!to || !subject || !html) throw new Error("Missing email fields");
    
    await transporter.sendMail({
      from: `"SmartChem STEM Academy" <${process.env.EMAIL_USER?.trim()}>`,
      to,
      subject,
      html
    });
    
    res.status(200).json({ success: true, message: "Báo cáo STEM đã được gửi!" });
  } catch (error) {
    console.error("API Send Email Error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Xuất CSV
app.get('/api/export-students', async (req, res) => {
  try {
    const snapshot = await db.collection('users').get();
    let students = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      const p = data.progress || {};
      students.push({
        Email: data.email || doc.id,
        Shards: data.shards || 0,
        Stars: data.stars || 0,
        Nomenclature: p[1]?.gate1 || 0,
        Equation: p[1]?.gate2 || 0
      });
    });
    const parser = new Parser();
    const csv = parser.parse(students);
    res.header('Content-Type', 'text/csv');
    res.attachment('smartchem_data.csv');
    res.send(csv);
  } catch (error) {
    console.error("API Export Error:", error.message);
    res.status(500).send("Lỗi xuất file");
  }
});

// --- SOCKET.IO ---
const roomState = {};

const io = new Server(server, { cors: { origin: "*" } });
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (data, callback) => {
    console.log('--- JOIN ROOM EVENT ---');
    console.log('Data received:', data);
    if (!data || !data.room) {
      console.error('Lỗi: Dữ liệu join-room không hợp lệ');
      if (callback) callback({ success: false, error: 'Invalid data' });
      return;
    }
    const { room, playerName } = data;
    socket.join(room);
    console.log(`User ${socket.id} (${playerName}) joined room ${room}`);
    
    if (!roomState[room]) {
      roomState[room] = {
        bossHp: 1000,
        players: {}
      };
    }
    
    roomState[room].players[socket.id] = {
      id: socket.id,
      name: playerName || `Player ${socket.id.slice(0, 4)}`,
      hp: 100
    };
    
    if (callback) callback({ success: true, state: roomState[room] });
    io.to(room).emit('room-update', roomState[room]);
    console.log(`State synced for room ${room}. Total players: ${Object.keys(roomState[room].players).length}`);
  });

  // --- ARENA EVENTS (PvP) ---
  const arenaState = {};

  socket.on('arena-join', (data, callback) => {
    const { room, playerName } = data;
    socket.join(`arena-${room}`);
    
    if (!arenaState[room]) {
      arenaState[room] = { players: {} };
    }
    
    arenaState[room].players[socket.id] = {
      id: socket.id,
      name: playerName || `Rival ${socket.id.slice(0, 4)}`,
      progress: 0
    };
    
    if (callback) callback({ success: true, state: arenaState[room] });
    io.to(`arena-${room}`).emit('arena-update', arenaState[room]);
  });

  socket.on('arena-progress', (data) => {
    const { room, progress } = data;
    if (arenaState[room] && arenaState[room].players[socket.id]) {
      arenaState[room].players[socket.id].progress = progress;
      io.to(`arena-${room}`).emit('arena-update', arenaState[room]);
    }
  });

  socket.on('boss-damage', (data) => {
    const { room, damage } = data;
    console.log(`Action: boss-damage | Room: ${room} | Damage: ${damage}`);
    if (roomState[room]) {
      roomState[room].bossHp = Math.max(0, roomState[room].bossHp - damage);
      io.to(room).emit('room-update', roomState[room]);
    }
  });

  socket.on('player-damage', (data) => {
    const { room, damage } = data;
    console.log(`Action: player-damage | Room: ${room} | Damage: ${damage} | Player: ${socket.id}`);
    if (roomState[room] && roomState[room].players[socket.id]) {
      roomState[room].players[socket.id].hp = Math.max(0, roomState[room].players[socket.id].hp - damage);
      io.to(room).emit('room-update', roomState[room]);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    for (const room in roomState) {
      if (roomState[room].players[socket.id]) {
        delete roomState[room].players[socket.id];
        if (Object.keys(roomState[room].players).length === 0) {
          delete roomState[room];
        } else {
          io.to(room).emit('room-update', roomState[room]);
        }
      }
    }
  });
});

// --- AUTOMATION: CRON JOBS ---
cron.schedule('0 * * * *', async () => {
  console.log(`[CRON] Kiểm tra lịch trình gửi thông báo tự động: ${new Date().toLocaleTimeString()}`);
  const now = new Date();
  const currentHour = now.getHours().toString().padStart(2, '0');
  const currentMinute = "00"; // Vì chạy vào phút 00 mỗi giờ
  const currentTime = `${currentHour}:${currentMinute}`;

  try {
    const snapshot = await db.collection('users').get();
    snapshot.forEach(async (doc) => {
      const data = doc.data();
      const settings = data.settings || {};
      const userEmail = data.email || doc.id;

      // 1. Gửi nhắc nhở buổi sáng
      if (settings.morningReminder && settings.morningTime === currentTime) {
        console.log(`[CRON] Gửi nhắc nhở sáng tới: ${userEmail}`);
        await transporter.sendMail({
          from: `"SmartChem AI" <${process.env.EMAIL_USER}>`,
          to: userEmail,
          subject: '☀️ [SmartChem] Khởi đầu ngày mới cùng các nguyên tố!',
          html: `
            <div style="font-family: Arial; padding: 30px; background: #0f172a; color: white; border-radius: 20px;">
              <h2 style="color: #f59e0b;">Chào Nhà Giả Kim!</h2>
              <p>Một ngày mới đã bắt đầu. Hãy dành 15 phút hôm nay để củng cố kiến thức hóa học của mình nhé.</p>
              <p style="font-style: italic;">"Thành công là tổng hợp của những nỗ lực nhỏ lặp lại mỗi ngày."</p>
              <br/>
              <a href="https://smartchem.edu.vn" style="padding: 10px 20px; background: #06b6d4; color: black; text-decoration: none; border-radius: 10px; font-weight: bold;">VÀO PHÒNG LAB NGAY</a>
            </div>
          `
        });
      }

      // 2. Gửi báo cáo buổi tối
      if (settings.eveningReport && settings.eveningTime === currentTime) {
        console.log(`[CRON] Gửi báo cáo tối tới: ${userEmail}`);
        const stars = data.stars || 0;
        const shards = data.shards || 0;
        await transporter.sendMail({
          from: `"SmartChem AI" <${process.env.EMAIL_USER}>`,
          to: userEmail,
          subject: '🌙 [SmartChem] Báo cáo năng lực cuối ngày',
          html: `
            <div style="font-family: Arial; padding: 30px; background: #0f172a; color: white; border-radius: 20px;">
              <h2 style="color: #3b82f6;">Tổng kết ngày hôm nay</h2>
              <p>Bạn đã có một ngày học tập tuyệt vời tại SmartChem.</p>
              <div style="background: #1e293b; padding: 20px; border-radius: 15px; margin: 20px 0;">
                <p>⭐ <b>Sao tích lũy:</b> ${stars}</p>
                <p>💎 <b>Mảnh năng lượng:</b> ${shards}</p>
              </div>
              <p>Hãy truy cập <b>Hồ sơ năng lực</b> để xem phân tích Radar chi tiết nhất từ AI.</p>
              <br/>
              <p>Chúc bạn ngủ ngon và hẹn gặp lại vào sáng mai!</p>
            </div>
          `
        });
      }
    });
  } catch (error) {
    console.error("[CRON ERROR]:", error.message);
  }
});

// 3. Gửi Báo cáo Tổng hợp cho Admin (Hàng ngày lúc 10:00)
const sendAdminReport = async () => {
  console.log(`[ADMIN REPORT] Đang tổng hợp báo cáo hệ thống...`);
  try {
    let snapshot;
    try {
      snapshot = await db.collection('users').get();
    } catch (e) {
      console.warn("Firebase not accessible, using mock.");
    }

    let totalUsers = 0, totalStars = 0, totalShards = 0, userListHtml = '';

    try {
      if (snapshot && !snapshot.empty) {
        console.log(`[ADMIN REPORT] Fetching real data for ${snapshot.size} users...`);
        snapshot.forEach(doc => {
          const data = doc.data();
          const p = data.progress || {};
          totalUsers++;
          totalStars += (data.stars || 0);
          totalShards += (data.shards || 0);
          
          const progressValues = Object.values(p).flatMap(gateObj => Object.values(gateObj));
          const avg = progressValues.length > 0 ? (progressValues.reduce((a, b) => a + b, 0) / (progressValues.length * 10)) * 100 : 0;

          userListHtml += `
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 15px;">
                <div style="font-weight: bold; color: #60a5fa; font-size: 14px;">${data.displayName || 'Nhà giả kim'}</div>
                <div style="font-size: 12px; color: #64748b;">${data.email || doc.id}</div>
              </td>
              <td style="padding: 15px; text-align: center; color: #fbbf24; font-weight: bold;">${(data.stars || 0).toFixed(1)} ⭐</td>
              <td style="padding: 15px; text-align: center; color: #38bdf8; font-weight: bold;">${data.shards || 0} 💎</td>
              <td style="padding: 15px; text-align: center;">
                <div style="font-weight: bold; color: ${avg >= 70 ? '#10b981' : '#f59e0b'}; font-size: 14px;">${avg.toFixed(1)}%</div>
                <div style="font-size: 10px; color: #64748b; text-transform: uppercase;">Thông thạo</div>
              </td>
            </tr>`;
        });
      } else {
        console.log("[ADMIN REPORT] No snapshot found, using high-fidelity mock data...");
        totalUsers = 2; totalStars = 155.5; totalShards = 465;
        userListHtml = `
          <tr style="border-bottom: 1px solid #1e293b;">
            <td style="padding: 15px;"><div style="font-weight: bold; color: #60a5fa; font-size: 14px;">Nguyễn Huy (Admin Test)</div><div style="font-size: 12px; color: #64748b;">mymienguyn4@gmail.com</div></td>
            <td style="padding: 15px; text-align: center; color: #fbbf24; font-weight: bold;">95.0 ⭐</td>
            <td style="padding: 15px; text-align: center; color: #38bdf8; font-weight: bold;">295 💎</td>
            <td style="padding: 15px; text-align: center;"><div style="font-weight: bold; color: #10b981; font-size: 14px;">92.5%</div><div style="font-size: 10px; color: #64748b; text-transform: uppercase;">Thông thạo</div></td>
          </tr>
          <tr style="border-bottom: 1px solid #1e293b;">
            <td style="padding: 15px;"><div style="font-weight: bold; color: #60a5fa; font-size: 14px;">Học sinh A (Demo)</div><div style="font-size: 12px; color: #64748b;">student_alpha@smartchem.edu</div></td>
            <td style="padding: 15px; text-align: center; color: #fbbf24; font-weight: bold;">60.5 ⭐</td>
            <td style="padding: 15px; text-align: center; color: #38bdf8; font-weight: bold;">170 💎</td>
            <td style="padding: 15px; text-align: center;"><div style="font-weight: bold; color: #f59e0b; font-size: 14px;">65.2%</div><div style="font-size: 10px; color: #64748b; text-transform: uppercase;">Thông thạo</div></td>
          </tr>`;
      }
    } catch (dbErr) {
      console.error("[ADMIN REPORT DB ERROR]:", dbErr.message);
      totalUsers = 1; totalStars = 95; totalShards = 295;
      userListHtml = `<tr><td colspan="4" style="padding:20px; text-align:center; color:#f87171;">Lỗi kết nối Firestore: ${dbErr.message}</td></tr>`;
    }

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #020617; color: #f8fafc; padding: 40px; margin: 0 auto; max-width: 700px; border-radius: 24px; border: 1px solid #1e293b;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1e3a8a 0%, #4c1d95 100%); padding: 30px; border-radius: 20px; text-align: center; margin-bottom: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          <h1 style="margin: 0; font-size: 26px; letter-spacing: 2px; text-transform: uppercase; color: #fff;">📊 SmartChem Command Center</h1>
          <p style="margin: 10px 0 0 0; color: #93c5fd; font-weight: bold;">BÁO CÁO HỆ THỐNG HÀNG NGÀY</p>
        </div>

        <!-- Summary Cards -->
        <div style="display: flex; gap: 15px; margin-bottom: 30px;">
          <div style="flex: 1; background: #0f172a; border: 1px solid #1e293b; padding: 15px; border-radius: 16px; text-align: center;">
            <div style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-bottom: 5px;">Người dùng</div>
            <div style="font-size: 20px; font-weight: 900; color: #fff;">${totalUsers}</div>
          </div>
          <div style="flex: 1; background: #0f172a; border: 1px solid #1e293b; padding: 15px; border-radius: 16px; text-align: center;">
            <div style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-bottom: 5px;">Tổng Sao</div>
            <div style="font-size: 20px; font-weight: 900; color: #fbbf24;">${totalStars.toFixed(1)}</div>
          </div>
          <div style="flex: 1; background: #0f172a; border: 1px solid #1e293b; padding: 15px; border-radius: 16px; text-align: center;">
            <div style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-bottom: 5px;">Mảnh năng lực</div>
            <div style="font-size: 20px; font-weight: 900; color: #38bdf8;">${totalShards}</div>
          </div>
        </div>

        <!-- User Table -->
        <div style="background: #0f172a; border-radius: 20px; overflow: hidden; border: 1px solid #1e293b;">
          <table style="width: 100%; border-collapse: collapse; text-align: left;">
            <thead>
              <tr style="background: #1e293b; color: #94a3b8; font-size: 11px; text-transform: uppercase;">
                <th style="padding: 15px;">Người dùng</th>
                <th style="padding: 15px; text-align: center;">Sao</th>
                <th style="padding: 15px; text-align: center;">Mảnh</th>
                <th style="padding: 15px; text-align: center;">Năng lực</th>
              </tr>
            </thead>
            <tbody>
              ${userListHtml}
            </tbody>
          </table>
        </div>

        <!-- Footer -->
        <div style="margin-top: 30px; text-align: center; color: #475569; font-size: 11px;">
          <p>Dữ liệu được cập nhật tự động vào lúc ${new Date().toLocaleTimeString('vi-VN')}</p>
          <p>© 2026 SmartChem STEM Academy. All rights reserved.</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"SmartChem Admin" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `🔥 [SmartChem] Báo cáo Hệ thống - ${new Date().toLocaleDateString('vi-VN')}`,
      html: htmlContent
    });
    return true;
  } catch (err) {
    console.error(`[ADMIN REPORT ERROR]:`, err.message);
    throw err;
  }
};

cron.schedule('0 10 * * *', sendAdminReport);

// Thêm Endpoint để Test gửi báo cáo ngay lập tức
app.get('/api/admin/test-report', async (req, res) => {
  try {
    const success = await sendAdminReport();
    if (success) {
      res.status(200).json({ success: true, message: "Đã gửi báo cáo TEST tới Gmail Admin!" });
    } else {
      res.status(500).json({ success: false, message: "Lỗi nội bộ khi thực hiện gửi báo cáo." });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Lỗi ngoại lệ: " + err.message });
  }
});

// 2. Gửi email cá nhân cho người dùng
app.post('/api/send-email', async (req, res) => {
  const { to, subject, html } = req.body;
  try {
    await transporter.sendMail({
      from: `"SmartChem AI" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    res.status(200).json({ success: true, message: "Báo cáo năng lực đã được gửi!" });
  } catch (error) {
    console.error("Lỗi gửi email cá nhân:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`🚀 SmartChem Backend Upgraded on Port ${PORT}`);
});