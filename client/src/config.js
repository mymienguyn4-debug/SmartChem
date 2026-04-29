// --- TRẠM CẤU HÌNH TRUNG TÂM (LOCAL CONFIG) ---
// Bạn chỉ cần thay đổi API Key tại đây, toàn bộ ứng dụng sẽ tự động cập nhật.

export const CONFIG = {
  // 1. Google Gemini AI Key
  GEMINI_API_KEY: 'AIzaSyBEinWCGrF0AXGSsoMfRHh1vo-rYQ1eQsw',

  // 2. Firebase Config (Dành cho việc chạy Local)
  FIREBASE: {
    apiKey: "AIzaSyDJ5rq9k5ouPpF-bzD7Hp9mRkuuuJ2qIpM",
    authDomain: "smartchem-c67fa.firebaseapp.com",
    projectId: "smartchem-c67fa",
    storageBucket: "smartchem-c67fa.firebasestorage.app",
    messagingSenderId: "742410604678",
    appId: "1:742410604678:web:4b26747e47e3d19412c107"
  },

  // 3. API Endpoints (Backend)
  BACKEND_URL: 'http://localhost:5000'
};
