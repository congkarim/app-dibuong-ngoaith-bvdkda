
export interface Patient {
  id: string;
  departmentId?: string; // ID Khoa quản lý (VD: DEP01)
  patientId?: string; // ID Bệnh nhân (IDBN)
  recordId?: string; // Mã hồ sơ
  code: string; // Mã bệnh án
  name: string;
  age: number;
  dob?: string; // Date of Birth
  gender: 'Nam' | 'Nữ';
  address?: string;
  bed: string;
  room: string;
  diagnosis: string;
  secondaryDiagnoses?: string[]; // e.g. "[I10] - Tăng huyết áp"
  admissionDate: string; // YYYY-MM-DD
  surgeryDate?: string; // YYYY-MM-DD (Optional, for PostOp patients)
  status: 'New' | 'Stable' | 'Critical' | 'PostOp' | 'DischargePending';
  tags: string[]; // e.g., "POD1", "Tiểu đường"
  insuranceType?: 'BHYT' | 'Thu phí';
  insuranceCard?: string;
  insuranceExpiry?: string;
  totalCost?: number;
  paidAmount?: number;
  visitHistory?: VisitHistory[];
  procedures?: Procedure[];
  attendingDoctors?: string[];
  relativeInfo?: RelativeInfo;
  
  // New field: Aggregated timeline events from API Gateway
  timelineEvents?: TimelineEvent[];
}

export interface RelativeInfo {
  name: string;
  relationship: string;
  phone: string;
  address: string;
}

export interface Procedure {
  id: string;
  name: string;
  type: 'Phẫu thuật' | 'Thủ thuật';
  date: string; // YYYY-MM-DD HH:mm
  doctor: string;
}

export interface VisitHistory {
  id: string;
  date: string; // Ngày vào viện / Ngày khám
  dischargeDate?: string; // Ngày ra viện (Nội trú)
  type: 'Nội trú' | 'Ngoại trú';
  diagnosis: string;
  totalCost: number;
  
  // Thông tin chi tiết (cho view detail)
  department?: string; // Khoa điều trị
  doctor?: string; // Bác sĩ điều trị
  dischargeStatus?: string; // Khỏi, Đỡ, Nặng xin về, Chuyển viện...
  hospitalTransfer?: string; // Tên bệnh viện chuyển đến (nếu có)
  
  // Kết quả CLS chi tiết
  labResults?: LabResult[]; 

  // Summary cũ (giữ lại để hiển thị list bên ngoài nếu cần)
  labs: {
    category: LabCategory;
    count: number;
    hasPDF: boolean;
    hasPACS: boolean;
  }[];
}

export type LabStatus = 'Waiting' | 'Completed' | 'Abnormal';
export type LabCategory = 'Hematology' | 'Biochemistry' | 'Microbiology' | 'Imaging' | 'Urine';

export interface LabResult {
  id: string;
  name: string;
  category: LabCategory;
  requestTime: string;
  resultTime?: string;
  status: LabStatus;
  value?: string;
  unit?: string;
  refRange?: string;
  conclusion?: string;
  hasPDF: boolean;
  hasPACS: boolean;
  history?: number[]; // For sparklines
  doctor?: string; // Bác sĩ chỉ định
}

export interface VitalSign {
  time: string;
  bp: string; // Blood pressure
  hr: number; // Heart rate
  temp: number; // Temperature
  spo2: number;
}

export type TimelineEventType = 
  | 'ClinicalNote' // Diễn biến lâm sàng
  | 'LabOrder' // Chỉ định CLS
  | 'Medication' // Thuốc
  | 'Transfer' // Chuyển khoa
  | 'Consultation' // Hội chẩn
  | 'CombinedTreatment' // Điều trị kết hợp
  | 'Procedure' // Thủ thuật/PT
  | 'NurseCare'; // Chăm sóc (Optional)

export interface TimelineEvent {
  id: string;
  time: string;
  date: string; // e.g., "21/05"
  type: TimelineEventType;
  title: string;
  content: string;
  details?: { label: string; value: string; alert?: boolean }[];
  performer: string; // Người chỉ định / thực hiện
  linkPDF?: boolean; // Có file PDF từ HIS không
}

export interface QuickNote {
  id: string;
  content: string;
  createdAt: string;
  author: string;
  isImportant: boolean;
  images?: string[];
}

// New Interface for Local Notes
export interface PatientNote {
  id: string;
  patientId: string;
  userId: string; // To scope notes to the specific doctor/account
  authorName: string;
  content: string;
  createdAt: number; // Timestamp
  type: 'General' | 'Vitals' | 'Plan';
  vitalsData?: {
    bp?: string;
    hr?: string;
    temp?: string;
    spo2?: string;
    resp?: string;
  };
}

// --- AUTH Types ---

export interface Department {
  id: string;
  name: string;
  code: string;
  icon?: string; // 'scalpel' | 'stethoscope' | 'activity'
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'Doctor' | 'Nurse' | 'Admin';
  // department: string; // Deprecated, use availableDepartments
  availableDepartments: Department[];
  defaultDepartmentId?: string; // ID khoa mặc định nếu user đã chọn
}

export interface AuthResponse {
  token: string;
  user: User;
}
