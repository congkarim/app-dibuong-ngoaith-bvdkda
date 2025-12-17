
import { MOCK_PATIENTS, MOCK_TIMELINE_EVENTS, MOCK_DEPARTMENTS } from '../constants';
import { Patient, AuthResponse } from '../types';

// Trong thực tế, đây là URL của Gateway (VD: https://api-gateway.benhviendonganh.vn)
const API_BASE_URL = 'https://api-gateway.mock-server.vn/api/v1';

// Helpers
const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// API Services
export const api = {
  // 1. Authentication
  login: async (username: string, password: string): Promise<AuthResponse> => {
    // Giả lập gọi API Gateway Login
    // Trong thực tế: const res = await fetch(`${API_BASE_URL}/auth/login`, { method: 'POST', body: ... });
    
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate latency

    // Mock Login Logic
    if (password === 'password') {
      return {
        token: 'ey_mock_jwt_token_xyz',
        user: {
          id: username,
          username: username,
          fullName: 'BS.CKII Nguyễn Văn Hùng',
          availableDepartments: MOCK_DEPARTMENTS, // User có thể truy cập tất cả các khoa mock
          // defaultDepartmentId: 'DEP01', // Uncomment để test trường hợp đã có mặc định
          role: 'Doctor'
        }
      };
    }
    throw new Error('Tài khoản hoặc mật khẩu không đúng');
  },

  // 2. Fetch Patients (Sync)
  getPatients: async (): Promise<Patient[]> => {
    // Giả lập gọi API Gateway GET /patients
    // const res = await fetch(`${API_BASE_URL}/patients`, { headers: getAuthHeader() });
    // if (!res.ok) throw new Error('Failed to fetch');
    // return res.json();

    console.log('[API] Calling Gateway: GET /patients');
    await new Promise(resolve => setTimeout(resolve, 600)); 
    
    // Trả về Mock Data (được xem như dữ liệu đã qua xử lý từ Gateway)
    // Lưu ý: List này thường chỉ chứa thông tin cơ bản, chưa có timeline chi tiết để giảm tải
    return MOCK_PATIENTS;
  },

  // 3. Fetch Patient Detail
  getPatientDetail: async (id: string): Promise<Patient | undefined> => {
    // const res = await fetch(`${API_BASE_URL}/patients/${id}`, { headers: getAuthHeader() });
    // return res.json();
    
    console.log(`[API] Calling Gateway: GET /patients/${id}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const patient = MOCK_PATIENTS.find(p => p.id === id);
    if (patient) {
      // Khi lấy chi tiết, API Gateway sẽ gộp (aggregate) thêm Timeline Events vào object Patient
      // Ở đây ta giả lập việc merge đó:
      return {
        ...patient,
        timelineEvents: MOCK_TIMELINE_EVENTS // Giả sử timeline này thuộc về bệnh nhân này
      };
    }
    return undefined;
  }
};
