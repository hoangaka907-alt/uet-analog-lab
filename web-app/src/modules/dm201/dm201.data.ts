import type { BoardControlState, SubExperiment } from '../../types/lab';

export const DM201_INITIAL_STATE: BoardControlState = {
  jumpers: {
    'dm201:D1_J1': true,
    'dm201:D1_J2': true,
    'dm201:D2_J1': true,
  },
  pots: {},
};

export const DM201_INTERNAL_GROUNDS = [
  'dm201:D1_GND',
  'dm201:D2_GND',
  'dm201:D3_GND',
  'dm201:D4_GND',
];

export const DM201_EXPERIMENTS: SubExperiment[] = [
  {
    id: 'dm201-1a',
    code: '1.1',
    title: 'Khảo sát cổng logic cơ bản (NOT, BUF-OC, OR, XOR)',
    boardSection: 'D1-1: IC LOGIC GATES - DEFINITION',
    objective:
      'Kiểm chứng bảng chân lý của các cổng đảo 74LS04 (NOT), cổng đệm collector hở 74LS07 (BUF-OC + J1), cổng OR (74LS32) và cổng XOR (74LS86).',
    steps: [
      'Cấp nguồn +5V và GND từ bàn DTLAB-201N cho mảng D1-1.',
      'Nối LS7, LS8 tới các đầu vào A, B của cổng cần khảo sát (mẫu nạp sẵn khảo sát đồng thời IC1 NOT, IC5 OR và IC6 XOR nối ra LED0, LED1, LED2).',
      'Gạt các công tắc LS7, LS8 theo 4 tổ hợp (00, 01, 10, 11) và ghi lại trạng thái LED chỉ thị.',
      'Thử bỏ lửng đầu vào TTL (rút dây khỏi A): đầu vào TTL bỏ lửng tự hiểu là mức cao (1)!',
    ],
    errata: [
      'Đính chính giáo trình: Trên hình in mạch D1-1 ghi IC2 là 74LS06 (đảo collector hở), nhưng sơ đồ nguyên lý hình D1-1b và bảng chân lý D1-3 khảo sát cổng không đảo 74LS07 (BUF-OC). Mô phỏng thực hiện đúng chức năng không đảo collector hở (có tải kéo lên J1 = 1kΩ) khớp với Bảng D1-3.',
    ],
    tableTitle: 'Bảng chân lý mẫu (IC1 NOT, IC5 OR, IC6 XOR)',
    tableHeaders: ['LS7 (A)', 'LS8 (B)', 'NOT(A) LED0', 'OR(A,B) LED1', 'XOR(A,B) LED2'],
    tableRows: [
      ['0', '0', '1', '0', '0'],
      ['0', '1', '1', '1', '1'],
      ['1', '0', '0', '1', '1'],
      ['1', '1', '0', '1', '0'],
    ],
    preset: {
      id: 'dm201-1a',
      mainPower: true,
      wires: [
        { from: 'dtlab:+5V', to: 'dm201:D1_VCC', color: 'red' },
        { from: 'dtlab:GND1', to: 'dm201:D1_GND', color: 'black' },
        { from: 'dtlab:LS7', to: 'dm201:D1_1A_A', color: 'yellow' },
        { from: 'dm201:D1_1A_C', to: 'dtlab:LED0', color: 'green' },
        { from: 'dtlab:LS7', to: 'dm201:D1_5A_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D1_5A_B', color: 'blue' },
        { from: 'dm201:D1_5A_C', to: 'dtlab:LED1', color: 'green' },
        { from: 'dtlab:LS7', to: 'dm201:D1_6A_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D1_6A_B', color: 'blue' },
        { from: 'dm201:D1_6A_C', to: 'dtlab:LED2', color: 'green' },
      ],
      boardState: { ...DM201_INITIAL_STATE },
      dtlab: {
        switches: { LS7: 1, LS8: 0 },
        ds1: 0,
        ds2: 0,
      },
      afg: { powerOn: false },
      scope: { running: false },
    },
  },
  {
    id: 'dm201-1b',
    code: '1.2',
    title: 'Cổng NAND (74LS00) & NAND Collector hở (74LS03)',
    boardSection: 'D1-1: IC LOGIC GATES - DEFINITION',
    objective:
      'So sánh cổng NAND ngõ ra đẩy-kéo 74LS00 (IC4) với cổng NAND ngõ ra collector hở 74LS03 (IC3) khi đóng và ngắt điện trở kéo lên ngoài qua jumper J2.',
    steps: [
      'Cấp +5V và GND cho mảng D1-1. Nối LS7, LS8 vào A, B của cả IC3 (74LS03) và IC4 (74LS00).',
      'Nối ngõ ra C của IC3 vào LED1 và IC4 vào LED2.',
      'Khi đóng J2 (mắc tải kéo lên R2 = 1kΩ), LED1 và LED2 giống hệt nhau (chỉ tắt khi A=1, B=1).',
      'Thử mở jumper J2: ngõ ra collector hở của IC3 không thể tự kéo lên mức cao nên LED1 luôn tắt ở mọi tổ hợp đầu vào!',
    ],
    preset: {
      id: 'dm201-1b',
      mainPower: true,
      wires: [
        { from: 'dtlab:+5V', to: 'dm201:D1_VCC', color: 'red' },
        { from: 'dtlab:GND1', to: 'dm201:D1_GND', color: 'black' },
        { from: 'dtlab:LS7', to: 'dm201:D1_3A_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D1_3A_B', color: 'blue' },
        { from: 'dm201:D1_3A_C', to: 'dtlab:LED1', color: 'green' },
        { from: 'dtlab:LS7', to: 'dm201:D1_4A_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D1_4A_B', color: 'blue' },
        { from: 'dm201:D1_4A_C', to: 'dtlab:LED2', color: 'green' },
      ],
      boardState: {
        jumpers: { ...DM201_INITIAL_STATE.jumpers, 'dm201:D1_J2': true },
        pots: {},
      },
      dtlab: {
        switches: { LS7: 1, LS8: 0 },
        ds1: 0,
        ds2: 0,
      },
      afg: { powerOn: false },
      scope: { running: false },
    },
  },
  {
    id: 'dm201-2',
    code: '2',
    title: 'Phân loại cổng logic rời rạc (DL, RTL, DTL, TTL, OC)',
    boardSection: 'D1-2: LOGIC GATE CLASSIFICATION',
    objective:
      'Khảo sát cấu trúc mạch điện tử rời rạc của 5 thế hệ cổng logic: Diode Logic (AND), RTL, DTL, TTL và Open-Collector (NAND).',
    steps: [
      'Cấp nguồn +5V và GND cho mảng D1-2.',
      'Nối công tắc LS7, LS8 tới đầu vào A, B của DL (AND), DTL (NAND) và TTL (NAND), nối các ngõ ra C tới LED0, LED1, LED2.',
      'Gạt LS7, LS8 qua 4 tổ hợp để thấy DL thực hiện hàm AND, trong khi RTL / DTL / TTL / OC thực hiện hàm NAND.',
      'Thử nối sang khối OPEN COLLECTOR và đóng/mở jumper J1 (R17 = 1kΩ) để quan sát bảng D1-12.',
    ],
    errata: [
      'Đính chính giáo trình: Chú thích hình D1-2c và hình D1-2d trong tài liệu bị in nhầm thành "loại RTL". Thực tế D1-2c là cổng NAND loại DTL (Diode-Transistor Logic) và D1-2d là cổng NAND loại TTL (Transistor-Transistor Logic).',
    ],
    preset: {
      id: 'dm201-2',
      mainPower: true,
      wires: [
        { from: 'dtlab:+5V', to: 'dm201:D2_VCC', color: 'red' },
        { from: 'dtlab:GND1', to: 'dm201:D2_GND', color: 'black' },
        { from: 'dtlab:LS7', to: 'dm201:D2_DL_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D2_DL_B', color: 'blue' },
        { from: 'dm201:D2_DL_C', to: 'dtlab:LED0', color: 'green' },
        { from: 'dtlab:LS7', to: 'dm201:D2_DTL_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D2_DTL_B', color: 'blue' },
        { from: 'dm201:D2_DTL_C', to: 'dtlab:LED1', color: 'green' },
        { from: 'dtlab:LS7', to: 'dm201:D2_TTL_A', color: 'yellow' },
        { from: 'dtlab:LS8', to: 'dm201:D2_TTL_B', color: 'blue' },
        { from: 'dm201:D2_TTL_C', to: 'dtlab:LED2', color: 'green' },
      ],
      boardState: {
        jumpers: { ...DM201_INITIAL_STATE.jumpers, 'dm201:D2_J1': true },
        pots: {},
      },
      dtlab: {
        switches: { LS7: 1, LS8: 1 },
        ds1: 0,
        ds2: 0,
      },
      afg: { powerOn: false },
      scope: { running: false },
    },
  },
  {
    id: 'dm201-3',
    code: '3',
    title: 'Cổng logic CMOS (IC1 CD4011, nguồn +12V)',
    boardSection: 'D1-3: CMOS',
    objective:
      'Khảo sát cổng NAND 2 lối vào họ CMOS (CD4011) hoạt động với nguồn nuôi VDD = +12V và kiểm chứng mức điện áp đầu ra cao ~12V.',
    steps: [
      'Cấp nguồn +12V (+VDD) từ bàn DTLAB-201N vào chốt VDD của mảng D1-3 và nối GND.',
      'Nối công tắc DS1, DS2 (hoặc LS1, LS2) vào lối vào A, B của cổng 1A (CD4011) và nối ngõ ra C tới LED0.',
      'Gạt DS1, DS2 theo bảng D1-13 để kiểm chứng bảng chân lý NAND. Dùng Hioki DT4256 (thang DCV) đo điện áp tại C sẽ thấy mức cao lên tới ~12V (chuẩn CMOS).',
    ],
    preset: {
      id: 'dm201-3',
      mainPower: true,
      wires: [
        { from: 'dtlab:+12V', to: 'dm201:D3_VDD', color: 'red' },
        { from: 'dtlab:GND1', to: 'dm201:D3_GND', color: 'black' },
        { from: 'dtlab:DS1', to: 'dm201:D3_A', color: 'yellow' },
        { from: 'dtlab:DS2', to: 'dm201:D3_B', color: 'blue' },
        { from: 'dm201:D3_C', to: 'dtlab:LED0', color: 'green' },
      ],
      boardState: { ...DM201_INITIAL_STATE },
      dtlab: {
        switches: {},
        ds1: 1,
        ds2: 0,
      },
      dmm: { mode: 'DCV', probeRedTerminal: 'dm201:D3_C', probeBlackTerminal: 'dm201:D3_GND' },
      afg: { powerOn: false },
      scope: { running: false },
    },
  },
  {
    id: 'dm201-4',
    code: '4',
    title: 'Bộ chuyển đổi mức logic TTL ↔ CMOS (CD4050)',
    boardSection: 'D1-4: CMOS/TTL LEVEL CONVERTER',
    objective:
      'Khảo sát mạch nâng mức TTL (0/5V) lên CMOS (0/12V) và mạch hạ mức CMOS (0/12V) về TTL (0/5V) dùng IC CD4050 & 74LS06.',
    steps: [
      'Cấp đồng thời nguồn +5V vào chốt 5V, +12V vào chốt VDD và nối GND cho mảng D1-4.',
      'Nối công tắc LS1 (mức TTL 0/5V) vào chốt A/TTL. Dùng dây nối chốt C với chốt D.',
      'Dùng đồng hồ Hioki DT4256 thang DCV đo lần lượt điện thế tại các điểm A, B, C-D, E, F khi LS1 = 1 và LS1 = 0.',
      'Nhận xét: A, E, F làm việc ở mức TTL (~0.2V / ~5.0V), còn B và C-D làm việc ở mức CMOS (~0.1V / ~12.0V).',
    ],
    tableTitle: 'Điện áp mẫu tại các nút đo (Bảng D1-14)',
    tableHeaders: ['LS1', 'V(A) TTL', 'V(B) CMOS', 'V(C-D) CMOS', 'V(E) TTL', 'V(F) TTL'],
    tableRows: [
      ['1 (5V)', '5.0 V', '0.1 V', '12.0 V', '0.2 V', '5.0 V'],
      ['0 (0V)', '0.0 V', '12.0 V', '0.1 V', '5.0 V', '0.2 V'],
    ],
    preset: {
      id: 'dm201-4',
      mainPower: true,
      wires: [
        { from: 'dtlab:+5V', to: 'dm201:D4_VCC', color: 'red' },
        { from: 'dtlab:+12V', to: 'dm201:D4_VDD', color: 'red' },
        { from: 'dtlab:GND1', to: 'dm201:D4_GND', color: 'black' },
        { from: 'dtlab:LS1', to: 'dm201:D4_A', color: 'yellow' },
        { from: 'dm201:D4_C', to: 'dm201:D4_D', color: 'blue' },
        { from: 'dm201:D4_E', to: 'dtlab:LED0', color: 'green' },
        { from: 'dm201:D4_F', to: 'dtlab:LED1', color: 'green' },
      ],
      boardState: { ...DM201_INITIAL_STATE },
      dtlab: {
        switches: { LS1: 1 },
        ds1: 0,
        ds2: 0,
      },
      dmm: { mode: 'DCV', probeRedTerminal: 'dm201:D4_C', probeBlackTerminal: 'dm201:D4_GND' },
      afg: { powerOn: false },
      scope: { running: false },
    },
  },
];
