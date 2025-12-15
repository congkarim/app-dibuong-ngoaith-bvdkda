
import { db } from './db';
import { api } from '../services/api';

export const syncManager = {
  start: () => {
    console.log('[Sync] Bắt đầu trình quản lý đồng bộ...');
    
    // 1. Đồng bộ ngay lập tức khi khởi động app
    syncManager.sync();

    // 2. Thiết lập interval 3 phút (180,000 ms)
    setInterval(() => {
      console.log('[Sync] Tự động kích hoạt đồng bộ sau 3 phút...');
      syncManager.sync();
    }, 180000);

    // 3. Lắng nghe sự kiện online
    window.addEventListener('online', () => {
      console.log('[Sync] Đã có mạng trở lại, đang đồng bộ...');
      syncManager.sync();
    });
  },

  sync: async () => {
    // Kiểm tra mạng
    if (!navigator.onLine) {
      console.log('[Sync] Không có mạng, sử dụng dữ liệu offline.');
      return;
    }

    // Kiểm tra Token
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('[Sync] Chưa đăng nhập, bỏ qua đồng bộ.');
      return;
    }

    try {
      console.log('[Sync] Đang gọi API Gateway...');
      const serverData = await api.getPatients();
      
      console.log('[Sync] Nhận dữ liệu thành công. Đang lưu vào IndexedDB...');
      await db.savePatients(serverData);
      
      console.log(`[Sync] Đồng bộ hoàn tất. ${serverData.length} bệnh nhân.`);
      
      // Phát sự kiện custom để UI reload nếu cần
      const event = new Event('data-synced');
      window.dispatchEvent(event);
      
    } catch (error) {
      console.error('[Sync] Lỗi đồng bộ từ Gateway:', error);
      // Ở đây có thể thêm logic retry hoặc thông báo lỗi nhẹ
    }
  }
};
