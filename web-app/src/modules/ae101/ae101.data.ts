import type { BoardControlState, SubExperiment } from '../../types/lab';

export const AE101_INITIAL_STATE: BoardControlState = {
  jumpers: {
    'ae101:A1_J1': true,
    'ae101:A1_J2': false,
    'ae101:A1_J3': false,
    'ae101:A1_J4': false,
    'ae101:A1_J5': false,
    'ae101:A1_J6': false,
    'ae101:A1_J7': false,
    'ae101:A2_J1': true,
    'ae101:A2_J2': false,
    'ae101:A2_J3': false,
    'ae101:A2_J4': false,
    'ae101:A2_K1': true,
    'ae101:A2_K2': false,
    'ae101:A4_J1': true,
    'ae101:A4_J2': false,
  },
  pots: {
    'ae101:A1_P1': 0.65,
  },
};

export const AE101_INTERNAL_GROUNDS = [
  'ae101:A1_GND',
  'ae101:A2_GND',
  'ae101:A2_GND2',
  'ae101:A3_GND',
  'ae101:A4_GND',
];

export const AE101_EXPERIMENTS: SubExperiment[] = [
  {
    id: 'ae101-1a',
    code: '1.1',
    title: 'Đặc tuyến I-V Diode Si (D1) & Ge (D2)',
    boardSection: 'A1-1: DIODE CHARACTERISTICS',
    objective:
      'Khảo sát đặc tuyến Volt-Ampe thuận và ngược của Diode Silic (D1, Von ≈ 0.7V) và Diode Germani (D2, Von ≈ 0.3V).',
    steps: [
      'Nối nguồn DC điều chỉnh (0..+15V) vào chốt A, nối GND của A1-1 về GND nguồn.',
      'Đóng jumper J1 để chọn Diode Si (D1) — hoặc mở J1, đóng J2 để chọn Diode Ge (D2).',
      'Nối DVM1 đo điện áp VD tại chốt V (so với GND). Chuyển đồng hồ Hioki DT4256 sang thang DCA, đặt que đỏ vào chốt mA và que đen vào GND để đọc dòng ID.',
      'Xoay biến trở P1 (100kΩ) hoặc núm 0..+15V để thay đổi điện áp và ghi nhận giá trị VD, ID theo bảng đặc tuyến.',
    ],
    tableTitle: 'Đặc tuyến thuận mẫu (D1 Silic vs D2 Germani)',
    tableHeaders: ['Diode', 'Jumper', 'Von (mở)', 'VD @ 5mA'],
    tableRows: [
      ['D1 (Si)', 'J1 đóng', '≈ 0.65 V', '≈ 0.70 V'],
      ['D2 (Ge)', 'J2 đóng', '≈ 0.25 V', '≈ 0.32 V'],
    ],
    preset: {
      id: 'ae101-1a',
      mainPower: true,
      wires: [
        { from: 'trainer:ADJ_POS', to: 'ae101:A1_A', color: 'red' },
        { from: 'trainer:ADJ_GND', to: 'ae101:A1_GND', color: 'black' },
        { from: 'trainer:DVM1_POS', to: 'ae101:A1_V', color: 'yellow' },
        { from: 'trainer:DVM1_NEG', to: 'ae101:A1_GND', color: 'black' },
      ],
      boardState: {
        jumpers: { ...AE101_INITIAL_STATE.jumpers, 'ae101:A1_J1': true, 'ae101:A1_J2': false },
        pots: { 'ae101:A1_P1': 0.85 },
      },
      trainer: { adjPosPot: 0.6, adjNegPot: 0 },
      dmm: {
        mode: 'DCA',
        probeRedTerminal: 'ae101:A1_MA',
        probeBlackTerminal: 'ae101:A1_GND',
      },
      afg: { powerOn: false, ch1: { enabled: false } },
      scope: { running: false },
    },
  },
  {
    id: 'ae101-1b',
    code: '1.2',
    title: 'Đặc tuyến ngược Diode Zener Z8V2 (D3)',
    boardSection: 'A1-1: DIODE CHARACTERISTICS',
    objective:
      'Khảo sát vùng đánh thủng ổn áp ngược của Diode Zener Z8V2 (Vz ≈ 8.2V) khi phân cực ngược bằng nguồn 0..-15V.',
    steps: [
      'Nối nguồn âm điều chỉnh (0..-15V) vào chốt A của A1-1 và nối GND về nguồn.',
      'Mở tất cả các jumper khác, chỉ đóng jumper J3 (Diode Zener Z8V2).',
      'Tăng dần điện áp âm từ 0V đến -15V (hoặc vặn P1) và quan sát DVM1 đo VZ ghim ổn định quanh -8.2V khi dòng ngược IZ tăng trên Hioki DT4256.',
    ],
    errata: [
      'Đính chính giáo trình: Ở sơ đồ A1-1 một số bản in ghi ký hiệu Zener là D11/Z8V2 tại vị trí jumper J3. Trên bản mạch mô phỏng thống nhất ký hiệu là D3 (Z8V2) ứng với jumper J3.',
    ],
    preset: {
      id: 'ae101-1b',
      mainPower: true,
      wires: [
        { from: 'trainer:ADJ_NEG', to: 'ae101:A1_A', color: 'blue' },
        { from: 'trainer:ADJ_GND', to: 'ae101:A1_GND', color: 'black' },
        { from: 'trainer:DVM1_POS', to: 'ae101:A1_V', color: 'yellow' },
        { from: 'trainer:DVM1_NEG', to: 'ae101:A1_GND', color: 'black' },
      ],
      boardState: {
        jumpers: {
          ...AE101_INITIAL_STATE.jumpers,
          'ae101:A1_J1': false,
          'ae101:A1_J3': true,
        },
        pots: { 'ae101:A1_P1': 0.95 },
      },
      trainer: { adjPosPot: 0, adjNegPot: 0.85 },
      dmm: {
        mode: 'DCA',
        probeRedTerminal: 'ae101:A1_MA',
        probeBlackTerminal: 'ae101:A1_GND',
      },
      afg: { powerOn: false, ch1: { enabled: false } },
      scope: { running: false },
    },
  },
  {
    id: 'ae101-1c',
    code: '1.3',
    title: 'Khảo sát Diode phát quang LED (D4 – D7)',
    boardSection: 'A1-1: DIODE CHARACTERISTICS',
    objective:
      'Đo điện áp mở thuận đặc trưng của 4 màu LED: Đỏ (D4), Xanh lá (D5), Vàng (D6), Cam (D7) và quan sát độ sáng LED trên bản mạch.',
    steps: [
      'Nối nguồn 0..+15V vào chốt A và GND về nguồn.',
      'Lần lượt đóng từng jumper J4 (LED Đỏ ~1.8V), J5 (LED Xanh lá ~2.1V), J6 (LED Vàng ~2.0V), J7 (LED Cam ~1.9V).',
      'Quan sát đèn LED phát sáng trực tiếp trên bản mạch A1-1, đọc điện áp thuận trên DVM1 và dòng LED trên Hioki DT4256.',
    ],
    preset: {
      id: 'ae101-1c',
      mainPower: true,
      wires: [
        { from: 'trainer:ADJ_POS', to: 'ae101:A1_A', color: 'red' },
        { from: 'trainer:ADJ_GND', to: 'ae101:A1_GND', color: 'black' },
        { from: 'trainer:DVM1_POS', to: 'ae101:A1_V', color: 'yellow' },
        { from: 'trainer:DVM1_NEG', to: 'ae101:A1_GND', color: 'black' },
      ],
      boardState: {
        jumpers: {
          ...AE101_INITIAL_STATE.jumpers,
          'ae101:A1_J1': false,
          'ae101:A1_J4': true,
        },
        pots: { 'ae101:A1_P1': 0.9 },
      },
      trainer: { adjPosPot: 0.6, adjNegPot: 0 },
      dmm: {
        mode: 'DCA',
        probeRedTerminal: 'ae101:A1_MA',
        probeBlackTerminal: 'ae101:A1_GND',
      },
      afg: { powerOn: false, ch1: { enabled: false } },
      scope: { running: false },
    },
  },
  {
    id: 'ae101-2a',
    code: '2.1',
    title: 'Chỉnh lưu bán sóng & Mạch lọc RC',
    boardSection: 'A1-2: RECTIFIERS & FILTERS',
    objective:
      'Quan sát dạng sóng chỉnh lưu nửa chu kỳ (50Hz) từ nguồn xoay chiều 9VAC và tác dụng san phẳng gợn sóng của tụ lọc C1 (22µF), C2 (100µF).',
    steps: [
      'Nối nguồn xoay chiều 9VAC vào chốt A, nối 0VAC vào chốt C và nối GND mạch với GND nguồn.',
      'Đóng jumper J1 (tải R1 = 3.3kΩ). Nối CH1 máy hiện sóng vào A (sóng vào 9VAC) và CH2 vào OUT (sóng sau chỉnh lưu).',
      'Bấm đóng lần lượt jumper J3 (C1 = 22µF) và J4 (C2 = 100µF) để quan sát điện áp ra phẳng dần và biên độ gợn sóng giảm mạnh.',
      'Thử đóng thêm J2 (R2 = 100Ω, tải nặng) để thấy gợn sóng tăng mạnh khi hằng số thời gian τ = R·C giảm.',
    ],
    preset: {
      id: 'ae101-2a',
      mainPower: true,
      wires: [
        { from: 'trainer:AC_9V_1', to: 'ae101:A2_A', color: 'blue' },
        { from: 'trainer:AC_0V', to: 'ae101:A2_C', color: 'black' },
        { from: 'trainer:GND1', to: 'ae101:A2_GND', color: 'black' },
        { from: 'ae101:A2_A', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae101:A2_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
        { from: 'trainer:DVM1_POS', to: 'ae101:A2_OUT', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'ae101:A2_GND', color: 'black' },
      ],
      boardState: {
        jumpers: {
          ...AE101_INITIAL_STATE.jumpers,
          'ae101:A2_J1': true,
          'ae101:A2_J2': false,
          'ae101:A2_J3': true,
          'ae101:A2_J4': false,
        },
        pots: { ...AE101_INITIAL_STATE.pots },
      },
      afg: { powerOn: false, ch1: { enabled: false } },
      scope: {
        running: true,
        timePerDiv: 0.005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 5, offsetDiv: 0, coupling: 'DC' },
        ch2: { enabled: true, vPerDiv: 5, offsetDiv: 0, coupling: 'DC' },
      },
      dmm: { mode: 'DCV', probeRedTerminal: 'ae101:A2_OUT', probeBlackTerminal: 'ae101:A2_GND' },
    },
  },
  {
    id: 'ae101-2b',
    code: '2.2',
    title: 'Chỉnh lưu hai nửa chu kỳ (Điểm giữa & Cầu Diode)',
    boardSection: 'A1-2: RECTIFIERS & FILTERS',
    objective:
      'So sánh mạch chỉnh lưu toàn sóng 100Hz dùng biến áp điểm giữa (A-C-B) và mạch cầu 4 diode (D-E, D3–D6).',
    steps: [
      'Cấp đủ 2 đầu 9VAC đối pha vào chốt A và B (điểm giữa 0VAC nối C) để tạo chỉnh lưu toàn sóng 100Hz tại OUT.',
      'Hoặc nối 9VAC-1 vào D và 0VAC (hoặc 9VAC-2) vào E của mạch cầu dưới, quan sát OUT2 và thử đóng/mở K2 (C3 = 22µF).',
      'So sánh tần số gợn sóng 100Hz (chu kỳ 10ms) với 50Hz ở bài bán sóng.',
    ],
    preset: {
      id: 'ae101-2b',
      mainPower: true,
      wires: [
        { from: 'trainer:AC_9V_1', to: 'ae101:A2_A', color: 'blue' },
        { from: 'trainer:AC_0V', to: 'ae101:A2_C', color: 'black' },
        { from: 'trainer:AC_9V_2', to: 'ae101:A2_B', color: 'blue' },
        { from: 'trainer:GND1', to: 'ae101:A2_GND', color: 'black' },
        { from: 'ae101:A2_A', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae101:A2_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
        { from: 'trainer:DVM1_POS', to: 'ae101:A2_OUT', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'ae101:A2_GND', color: 'black' },
      ],
      boardState: {
        jumpers: {
          ...AE101_INITIAL_STATE.jumpers,
          'ae101:A2_J1': true,
          'ae101:A2_J2': false,
          'ae101:A2_J3': false,
          'ae101:A2_J4': false,
        },
        pots: { ...AE101_INITIAL_STATE.pots },
      },
      afg: { powerOn: false, ch1: { enabled: false } },
      scope: {
        running: true,
        timePerDiv: 0.005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 5, offsetDiv: 0, coupling: 'DC' },
        ch2: { enabled: true, vPerDiv: 5, offsetDiv: 0, coupling: 'DC' },
      },
      dmm: { mode: 'DCV', probeRedTerminal: 'ae101:A2_OUT', probeBlackTerminal: 'ae101:A2_GND' },
    },
  },
  {
    id: 'ae101-3',
    code: '3',
    title: 'Quá trình quá độ Diode (1N4001 vs 1N4148)',
    boardSection: 'A1-3: TRANSIENT PROCESS',
    objective:
      'So sánh thời gian phục hồi ngược (reverse recovery) giữa Diode chỉnh lưu tần thấp 1N4001 (A1) và Diode xung nhanh 1N4148 (A2) khi cấp xung vuông tần số cao.',
    steps: [
      'Bật máy phát hàm AFG1022: chọn xung vuông (Square), biên độ 4Vpp, tần số 100kHz (thử tăng lên 200kHz – 500kHz).',
      'Nối AFG CH1 vào chốt A1 (Diode 1N4001), nối CH1 Scope vào A1 và CH2 Scope vào OUT.',
      'Quan sát gai âm quá độ xuất hiện ngay sau sườn xuống ở OUT do thời gian phục hồi ngược trr ≈ 2µs của 1N4001.',
      'Chuyển dây từ A1 sang A2 (Diode xung 1N4148) để thấy xung ra sắc nét, hầu như không còn gai âm phục hồi ngược.',
    ],
    preset: {
      id: 'ae101-3',
      mainPower: true,
      wires: [
        { from: 'afg:OUT1', to: 'ae101:A3_A1', color: 'yellow', isBnc: true },
        { from: 'trainer:GND1', to: 'ae101:A3_GND', color: 'black' },
        { from: 'ae101:A3_A1', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae101:A3_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: { ...AE101_INITIAL_STATE },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'square', frequency: 100000, amplitudeVpp: 4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.000002,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: 1.5, coupling: 'DC' },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: -1.5, coupling: 'DC' },
      },
    },
  },
  {
    id: 'ae101-4',
    code: '4',
    title: 'Mạch hạn biên (Clipper) & Ghim áp (Clamper)',
    boardSection: 'A1-4: BIASED CLIPPER & CLAMPER',
    objective:
      'Khảo sát mạch xén/hạn biên có thiên áp (ngõ vào A) và mạch ghim mức DC (ngõ vào B) với 2 diode 1N4007 (J1, J2).',
    steps: [
      'Cấp sóng Sin 1kHz, 8Vpp từ AFG CH1 vào chốt A (hạn biên) — hoặc chuyển sang chốt B (ghim áp qua tụ C1 = 1µF).',
      'Cấp điện áp thiên áp DC Vc = +2V (từ nguồn 0..+15V) vào chốt Vc của A1-4.',
      'Đóng J1 (mở J2): sóng ra bị xén phần đỉnh dương tại mức Vc + 0.7V ≈ +2.7V. Đảo sang đóng J2 (mở J1) để xén phần âm.',
      'Thử chuyển dây tín hiệu từ A sang B: sóng Sin giữ nguyên biên độ 8Vpp nhưng toàn bộ đường sóng bị dịch mức DC (ghim áp).',
    ],
    preset: {
      id: 'ae101-4',
      mainPower: true,
      wires: [
        { from: 'afg:OUT1', to: 'ae101:A4_A', color: 'yellow', isBnc: true },
        { from: 'trainer:ADJ_POS', to: 'ae101:A4_VC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae101:A4_GND', color: 'black' },
        { from: 'ae101:A4_A', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae101:A4_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: { ...AE101_INITIAL_STATE.jumpers, 'ae101:A4_J1': true, 'ae101:A4_J2': false },
        pots: { ...AE101_INITIAL_STATE.pots },
      },
      trainer: { adjPosPot: 0.14, adjNegPot: 0 },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 8, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: 0, coupling: 'DC' },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: 0, coupling: 'DC' },
      },
    },
  },
];
