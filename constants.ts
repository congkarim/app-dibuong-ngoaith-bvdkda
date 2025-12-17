
import { Patient, LabResult, VitalSign, TimelineEvent, QuickNote, Department } from './types';

export const ROOM_OPTIONS = ['CC', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'];

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'DEP01', name: 'Khoa Ngoại Tổng Hợp', code: 'K.NTH', icon: 'scalpel' },
  { id: 'DEP02', name: 'Khoa Ung Bướu', code: 'K.UB', icon: 'activity' },
  { id: 'DEP03', name: 'Khoa Hồi Sức Cấp Cứu', code: 'K.HSCC', icon: 'stethoscope' },
  { id: 'DEP04', name: 'Khoa Nội Tiêu Hóa', code: 'K.TH', icon: 'pill' },
];

export const MOCK_DOCTORS = [
  'BS.CKII Nguyễn Văn Hùng',
  'BS.CKI Phạm Thị Lan',
  'BS. Trần Minh Tuấn',
  'BS. Lê Văn Cường',
  'BS. Nguyễn Thị Mai',
  'BS. Trần Thị B',
  'BS. Nguyễn Văn A'
];

export const MOCK_LABS: LabResult[] = [
  {
    id: 'L01',
    name: 'Công thức máu (CBC)',
    category: 'Hematology',
    requestTime: '08:00 21/05',
    resultTime: '09:30 21/05',
    status: 'Abnormal',
    value: 'WBC 18.5',
    unit: 'G/L',
    refRange: '4.0 - 10.0',
    conclusion: 'Bạch cầu tăng cao. Thiếu máu nhẹ hồng cầu nhỏ.',
    hasPDF: true,
    hasPACS: false,
    history: [12, 14, 18.5],
    doctor: 'BS.CKII Nguyễn Văn Hùng'
  },
  {
    id: 'L02',
    name: 'CRP định lượng',
    category: 'Biochemistry',
    requestTime: '08:00 21/05',
    resultTime: '09:45 21/05',
    status: 'Abnormal',
    value: '125',
    unit: 'mg/L',
    refRange: '< 5',
    conclusion: 'Tình trạng viêm tiến triển.',
    hasPDF: true,
    hasPACS: false,
    history: [40, 80, 125],
    doctor: 'BS.CKII Nguyễn Văn Hùng'
  },
  {
    id: 'L03',
    name: 'Điện giải đồ (Na, K, Cl)',
    category: 'Biochemistry',
    requestTime: '08:00 21/05',
    resultTime: '09:45 21/05',
    status: 'Completed',
    value: 'K+ 3.8',
    unit: 'mmol/L',
    refRange: '3.5 - 5.0',
    conclusion: 'Trong giới hạn bình thường',
    hasPDF: true,
    hasPACS: false,
    doctor: 'BS.CKII Nguyễn Văn Hùng'
  },
  {
    id: 'L04',
    name: 'X-Quang Ngực Thẳng',
    category: 'Imaging',
    requestTime: '08:15 21/05',
    resultTime: '09:00 21/05',
    status: 'Completed',
    conclusion: 'Không thấy hình ảnh tổn thương như mô phổi khu trú.',
    hasPDF: true,
    hasPACS: true,
    doctor: 'BS. Lê Văn Cường'
  },
  {
    id: 'L05',
    name: 'CT Ổ bụng (có thuốc)',
    category: 'Imaging',
    requestTime: '10:00 21/05',
    status: 'Waiting',
    hasPDF: false,
    hasPACS: false,
    doctor: 'BS.CKII Nguyễn Văn Hùng'
  },
];

export const MOCK_PATIENTS: Patient[] = [
  // DEP01: Khoa Ngoại Tổng Hợp
  {
    id: '1',
    departmentId: 'DEP01',
    patientId: '24001234',
    recordId: 'HS-24-0056',
    code: 'BA-240901',
    name: 'Nguyễn Văn An',
    age: 54,
    dob: '12/05/1970',
    address: 'Uy Nỗ, Đông Anh, Hà Nội',
    gender: 'Nam',
    bed: '05',
    room: 'P4',
    diagnosis: 'Viêm ruột thừa cấp',
    secondaryDiagnoses: ['[I10] - Tăng huyết áp vô căn', '[E11] - Đái tháo đường type 2'],
    admissionDate: '2024-05-18', // 4 days ago
    surgeryDate: '2024-05-19', // POD 2
    status: 'PostOp',
    tags: ['POD2', 'Sau mổ'],
    insuranceType: 'BHYT',
    totalCost: 12500000,
    paidAmount: 5000000,
    attendingDoctors: ['BS.CKII Nguyễn Văn Hùng', 'BS. Lê Văn Cường'],
    relativeInfo: {
      name: 'Nguyễn Văn Bình',
      relationship: 'Con trai',
      phone: '0987 654 321',
      address: 'Uy Nỗ, Đông Anh, Hà Nội'
    },
    procedures: [
      {
        id: 'P1',
        name: 'Phẫu thuật nội soi cắt ruột thừa',
        type: 'Phẫu thuật',
        date: '10:30 19/05/2024',
        doctor: 'BS.CKII Nguyễn Văn Hùng'
      },
      {
        id: 'P2',
        name: 'Đặt ống thông dạ dày',
        type: 'Thủ thuật',
        date: '08:15 19/05/2024',
        doctor: 'BS. Lê Văn Cường'
      }
    ],
    visitHistory: [
       {
         id: 'V1',
         date: '10/02/2024',
         type: 'Ngoại trú',
         diagnosis: 'Rối loạn tiêu hoá',
         totalCost: 850000,
         department: 'Khoa Khám Bệnh',
         doctor: 'BS. Nguyễn Văn A',
         labs: [
            { category: 'Biochemistry', count: 3, hasPDF: true, hasPACS: false },
            { category: 'Imaging', count: 1, hasPDF: true, hasPACS: true }
         ],
         labResults: [
            {
               id: 'HL1', name: 'Nội soi dạ dày', category: 'Imaging', requestTime: '09:00 10/02', 
               status: 'Completed', conclusion: 'Viêm xung huyết hang vị mức độ nhẹ', hasPDF: true, hasPACS: true
            },
            {
               id: 'HL2', name: 'Siêu âm ổ bụng', category: 'Imaging', requestTime: '09:15 10/02', 
               status: 'Completed', conclusion: 'Gan nhiễm mỡ độ 1', hasPDF: true, hasPACS: true
            }
         ]
       }
    ]
  },
  // DEP03: Khoa Hồi Sức Cấp Cứu
  {
    id: '2',
    departmentId: 'DEP03', 
    patientId: '24005678',
    recordId: 'HS-24-0099',
    code: 'BA-240902',
    name: 'Trần Thị Bích',
    age: 72,
    dob: '20/11/1952',
    address: 'Kim Chung, Đông Anh, Hà Nội',
    gender: 'Nữ',
    bed: '02',
    room: 'CC',
    diagnosis: 'Tắc ruột cơ học do dây chằng',
    secondaryDiagnoses: ['[I50] - Suy tim', '[N18] - Suy thận mạn giai đoạn 3'],
    admissionDate: '2024-05-19',
    status: 'Critical',
    tags: ['Nặng', 'Theo dõi sát'],
    insuranceType: 'BHYT',
    totalCost: 8200000,
    paidAmount: 2000000,
    attendingDoctors: ['BS. Trần Minh Tuấn', 'BS.CKI Phạm Thị Lan'],
    relativeInfo: {
      name: 'Trần Văn Minh',
      relationship: 'Chồng',
      phone: '0988 776 655',
      address: 'Kim Chung, Đông Anh, Hà Nội'
    },
    procedures: [
      {
        id: 'P3',
        name: 'Đặt Catheter tĩnh mạch trung tâm',
        type: 'Thủ thuật',
        date: '14:00 19/05/2024',
        doctor: 'BS. Trần Minh Tuấn'
      }
    ],
    visitHistory: [
       {
         id: 'V3',
         date: '05/01/2024',
         type: 'Nội trú',
         diagnosis: 'Suy tim độ 3',
         totalCost: 5600000,
         department: 'Khoa Tim Mạch',
         doctor: 'BS. Nguyễn Văn Hùng',
         dischargeStatus: 'Ổn định',
         labs: [
            { category: 'Biochemistry', count: 5, hasPDF: true, hasPACS: false }
         ]
       }
    ]
  },
  // DEP01: Khoa Ngoại Tổng Hợp
  {
    id: '3',
    departmentId: 'DEP01',
    patientId: '24009911',
    recordId: 'HS-24-0102',
    code: 'BA-240903',
    name: 'Lê Hoàng Dũng',
    age: 35,
    dob: '05/08/1989',
    address: 'Vân Nội, Đông Anh, Hà Nội',
    gender: 'Nam',
    bed: '08',
    room: 'P1',
    diagnosis: 'Sỏi túi mật',
    secondaryDiagnoses: [],
    admissionDate: '2024-05-21',
    status: 'New',
    tags: ['Mới nhập'],
    insuranceType: 'Thu phí',
    totalCost: 3500000,
    paidAmount: 3500000,
    attendingDoctors: ['BS.CKII Nguyễn Văn Hùng'],
    relativeInfo: {
      name: 'Lê Thị Mai',
      relationship: 'Vợ',
      phone: '0909 090 909',
      address: 'Vân Nội, Đông Anh, Hà Nội'
    },
  },
  // DEP01: Khoa Ngoại Tổng Hợp
  {
    id: '4',
    departmentId: 'DEP01',
    patientId: '24003322',
    recordId: 'HS-24-0044',
    code: 'BA-240899',
    name: 'Phạm Văn Hùng',
    age: 45,
    dob: '15/01/1979',
    address: 'Nam Hồng, Đông Anh, Hà Nội',
    gender: 'Nam',
    bed: '12',
    room: 'P8',
    diagnosis: 'Thoát vị bẹn T đã PT',
    secondaryDiagnoses: ['[K21] - Trào ngược dạ dày thực quản'],
    admissionDate: '2024-05-15',
    status: 'DischargePending',
    tags: ['Chờ ra viện', 'Ổn định'],
    insuranceType: 'BHYT',
    totalCost: 7800000,
    paidAmount: 7800000,
    surgeryDate: '2024-05-16',
    attendingDoctors: ['BS.CKII Nguyễn Văn Hùng'],
    relativeInfo: {
      name: 'Phạm Thị Lan',
      relationship: 'Vợ',
      phone: '0911 223 344',
      address: 'Nam Hồng, Đông Anh, Hà Nội'
    },
    procedures: [
      {
        id: 'P4',
        name: 'Phẫu thuật đặt lưới phục hồi thành bụng (Lichtenstein)',
        type: 'Phẫu thuật',
        date: '09:00 16/05/2024',
        doctor: 'BS.CKII Nguyễn Văn Hùng'
      }
    ]
  },
  // DEP02: Khoa Ung Bướu (NEW)
  {
    id: '5',
    departmentId: 'DEP02',
    patientId: '24015678',
    recordId: 'HS-24-0210',
    code: 'BA-241105',
    name: 'Vũ Thị Hoa',
    age: 62,
    dob: '10/02/1962',
    address: 'Tiên Dương, Đông Anh, Hà Nội',
    gender: 'Nữ',
    bed: '03',
    room: 'P2',
    diagnosis: 'K Giáp trạng T4aN1M0',
    secondaryDiagnoses: ['[I10] - Tăng huyết áp'],
    admissionDate: '2024-05-20',
    status: 'Stable',
    tags: ['Chờ mổ', 'Tiểu đường'],
    insuranceType: 'BHYT',
    totalCost: 4500000,
    paidAmount: 1000000,
    attendingDoctors: ['BS. Nguyễn Thị Mai'],
    relativeInfo: {
      name: 'Nguyễn Văn Tâm',
      relationship: 'Con trai',
      phone: '0912 345 678',
      address: 'Tiên Dương, Đông Anh, Hà Nội'
    }
  },
  // DEP04: Khoa Nội Tiêu Hóa (NEW)
  {
    id: '6',
    departmentId: 'DEP04',
    patientId: '24018899',
    recordId: 'HS-24-0305',
    code: 'BA-241212',
    name: 'Hoàng Văn Nam',
    age: 40,
    dob: '22/09/1984',
    address: 'Võng La, Đông Anh, Hà Nội',
    gender: 'Nam',
    bed: '01',
    room: 'P3',
    diagnosis: 'Viêm tụy cấp thể phù nề',
    secondaryDiagnoses: ['[K70] - Bệnh gan do rượu'],
    admissionDate: '2024-05-21',
    status: 'New',
    tags: ['Nhịn ăn', 'Theo dõi đau bụng'],
    insuranceType: 'BHYT',
    totalCost: 2100000,
    paidAmount: 0,
    attendingDoctors: ['BS. Trần Thị B'],
    relativeInfo: {
      name: 'Lê Thị Thu',
      relationship: 'Vợ',
      phone: '0989 123 123',
      address: 'Võng La, Đông Anh, Hà Nội'
    }
  }
];

export const MOCK_VITALS: VitalSign[] = [
  { time: '06:00', bp: '120/80', hr: 80, temp: 37.0, spo2: 98 },
  { time: '10:00', bp: '125/82', hr: 84, temp: 37.5, spo2: 97 },
  { time: '14:00', bp: '130/85', hr: 88, temp: 38.2, spo2: 96 },
  { time: '18:00', bp: '128/84', hr: 85, temp: 37.8, spo2: 97 },
];

export const MOCK_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'E1',
    time: '16:00',
    date: '21/05',
    type: 'Medication',
    title: 'Y lệnh thuốc chiều',
    content: 'Paracetamol 1g (Truyền TM), Ceftriaxone 1g (Tiêm TM)',
    details: [
       { label: 'Paracetamol 1g', value: '1 chai - Truyền tĩnh mạch chậm' },
       { label: 'Ceftriaxone 1g', value: '1 lọ - Tiêm tĩnh mạch chậm' }
    ],
    performer: 'BS. Hùng',
    linkPDF: true
  },
  {
    id: 'E2',
    time: '15:30',
    date: '21/05',
    type: 'Consultation',
    title: 'Hội chẩn khoa Nội Tiết',
    content: 'Hội chẩn về kiểm soát đường huyết sau mổ.',
    details: [
       { label: 'Chuyên khoa', value: 'Nội tiết' },
       { label: 'Bác sĩ hội chẩn', value: 'BS.CKI Trần Thị Mai' },
       { label: 'Kết luận', value: 'Đề nghị chuyển sang Insulin tiêm dưới da, theo dõi đường huyết mao mạch 4 lần/ngày.' }
    ],
    performer: 'BS. Hùng (Mời)',
    linkPDF: true
  },
  {
    id: 'E3',
    time: '14:00',
    date: '21/05',
    type: 'ClinicalNote',
    title: 'Diễn biến lâm sàng chiều',
    content: 'Bệnh nhân tỉnh, tiếp xúc tốt. Còn đau nhẹ vết mổ. Bụng mềm, không chướng. Dẫn lưu ra 20ml dịch hồng nhạt.',
    details: [
      { label: 'Mạch', value: '88 l/p' },
      { label: 'Nhiệt độ', value: '38.2°C', alert: true },
      { label: 'Huyết áp', value: '130/85 mmHg' }
    ],
    performer: 'BS. Cường',
    linkPDF: true
  },
  {
    id: 'E4',
    time: '10:00',
    date: '21/05',
    type: 'LabOrder',
    title: 'Chỉ định cận lâm sàng',
    content: 'Chỉ định CT Scan ổ bụng có thuốc cản quang để kiểm tra lại vùng mổ.',
    details: [
       { label: 'Dịch vụ', value: 'CT Scanner ổ bụng có tiêm thuốc cản quang' },
       { label: 'Lý do', value: 'Đau bụng hạ vị lệch phải nhiều' }
    ],
    performer: 'BS. Hùng',
    linkPDF: true
  },
  {
    id: 'E5',
    time: '09:00',
    date: '21/05',
    type: 'CombinedTreatment',
    title: 'Điều trị kết hợp',
    content: 'Phối hợp Phục hồi chức năng hô hấp sau mổ.',
    details: [
       { label: 'Đơn vị', value: 'Khoa PHCN' },
       { label: 'Nội dung', value: 'Tập thở, vỗ rung long đờm' }
    ],
    performer: 'KTV. Nam',
    linkPDF: true
  },
  {
    id: 'E6',
    time: '08:00',
    date: '21/05',
    type: 'ClinicalNote',
    title: 'Khám đi buồng sáng',
    content: 'Bệnh nhân tỉnh, bụng mềm, vết mổ khô. Đã trung tiện sáng nay.',
    performer: 'BS. Hùng',
    linkPDF: true
  },
  {
    id: 'E7',
    time: '08:00',
    date: '20/05',
    type: 'Transfer',
    title: 'Chuyển khoa',
    content: 'Chuyển từ Hồi sức tích cực về Khoa Ngoại Tổng hợp.',
    details: [
       { label: 'Nơi chuyển', value: 'Khoa Hồi sức tích cực (ICU)' },
       { label: 'Nơi đến', value: 'Khoa Ngoại Tổng hợp' },
       { label: 'Lý do', value: 'Tình trạng ổn định' }
    ],
    performer: 'BS. Tuấn',
    linkPDF: true
  }
];

export const MOCK_QUICK_NOTES: QuickNote[] = [
  {
    id: 'N1',
    content: 'Giải thích tình trạng nhiễm trùng cho người nhà lúc 16h.',
    createdAt: '10:30 21/05',
    author: 'BS. Hùng',
    isImportant: true,
  },
  {
    id: 'N2',
    content: 'Chú ý theo dõi dẫn lưu, nếu ra máu đỏ tươi báo lại ngay.',
    createdAt: '08:15 21/05',
    author: 'BS. Hùng',
    isImportant: false,
  },
];
