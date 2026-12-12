import type { BoardControlState, SubExperiment } from '../../types/lab';

export const AE102_INITIAL_STATE: BoardControlState = {
  jumpers: {
    'ae102:A2_J1': true,
    'ae102:A2_J2': false,
    'ae102:A2_J5': true,
    'ae102:A2_J7': true,
    'ae102:A2_J8': true,
    'ae102:A2_J9': true,
    'ae102:A3_J1': true,
    'ae102:A3_J2': false,
    'ae102:A3_J3': false,
    'ae102:A4_J1': true,
  },
  pots: {
    'ae102:A1_P1': 0.5,
    'ae102:A1_P2': 0.35,
    'ae102:A1_P3': 0.5,
    'ae102:A1_P4': 0.35,
    'ae102:A2_P1': 0.5,
    'ae102:A2_P2': 0.5,
    'ae102:A3_P1': 0.5,
    'ae102:A4_P1': 0.5,
    'ae102:A4_P2': 0.5,
  },
};

export const AE102_INTERNAL_GROUNDS = [
  'ae102:A1_GND',
  'ae102:A2_GND',
  'ae102:A3_GND',
  'ae102:A4_GND',
];

export const AE102_EXPERIMENTS: SubExperiment[] = [
  {
    id: 'ae102-1',
    code: '1',
    title: 'Đặc tuyến I-V tĩnh BJT NPN (C1815) & PNP (A1015)',
    boardSection: 'A2-1: I-V DC CHARACTERISTICS',
    objective:
      'Đo họ đặc tuyến ra IC = f(VCE) tại các dòng nền IB cố định của transistor NPN C1815 (nhánh A, +12V) và PNP A1015 (nhánh B, -12V), tính hệ số khuếch đại dòng tĩnh β = IC/IB.',
    steps: [
      'Cấp nguồn +12V vào chốt A (cho NPN C1815) hoặc -12V vào chốt B (cho PNP A1015), nối GND về nguồn.',
      'Nối DVM1 vào chốt V (VCE) so với GND. Dùng Hioki DT4256 thang DCA đo dòng tại chốt µA (IB) và chốt mA (IC).',
      'Xoay P2 để đặt dòng nền IB cố định (ví dụ 20µA, 40µA, 60µA), sau đó xoay P1 để quét VCE từ 0V đến ~10V và ghi nhận IC.',
      'Tính hệ số khuếch đại dòng tĩnh β = IC / IB (giá trị đặc trưng của C1815 khoảng 150).',
    ],
    tableTitle: 'Giá trị tham khảo BJT NPN C1815 (β ≈ 150)',
    tableHeaders: ['IB (µA)', 'VCE = 0.2V (Bão hòa)', 'VCE = 5.0V (Khuếch đại)', 'β ≈ IC/IB'],
    tableRows: [
      ['20 µA', '~ 1.6 mA', '~ 3.1 mA', '~ 155'],
      ['40 µA', '~ 3.0 mA', '~ 6.2 mA', '~ 155'],
    ],
    preset: {
      id: 'ae102-1',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae102:A1_A', color: 'red' },
        { from: 'trainer:GND1', to: 'ae102:A1_GND', color: 'black' },
        { from: 'trainer:DVM1_POS', to: 'ae102:A1_V_N', color: 'yellow' },
        { from: 'trainer:DVM1_NEG', to: 'ae102:A1_GND', color: 'black' },
      ],
      boardState: {
        jumpers: { ...AE102_INITIAL_STATE.jumpers },
        pots: { ...AE102_INITIAL_STATE.pots, 'ae102:A1_P1': 0.65, 'ae102:A1_P2': 0.45 },
      },
      dmm: {
        mode: 'DCA',
        probeRedTerminal: 'ae102:A1_MA_N',
        probeBlackTerminal: 'ae102:A1_GND',
      },
      afg: { powerOn: false, ch1: { enabled: false } },
      scope: { running: false },
    },
  },
  {
    id: 'ae102-2a',
    code: '2.1',
    title: 'Khuếch đại Emitter chung (CE) — Điểm Q & Méo dạng',
    boardSection: 'A2-2: COMMON-EMITTER AMPLIFIER',
    objective:
      'Khảo sát tầng khuếch đại Emitter chung (đảo pha 180°, hệ số khuếch đại điện áp lớn) và quan sát méo cắt đỉnh khi dịch điểm làm việc tĩnh Q bằng biến trở P2.',
    steps: [
      'Cấp nguồn +12V và GND cho bảng A2-2. Đóng các jumper J1, J5, J7 (tụ thoát C2), J8, J9 (tải R7 = 10kΩ), mở J2.',
      'Bật AFG CH1 phát sóng Sin 1kHz, 0.2Vpp nối vào IN. Nối Scope CH1 vào IN và CH2 vào OUT.',
      'Quan sát sóng ra ngược pha 180° với sóng vào, biên độ khuếch đại khoảng 18 lần (~3.6Vpp).',
      'Thử xoay P2 về sát 0% (tiệm cận ngắt) hoặc sát 100% (tiệm cận bão hòa) để thấy rõ hiện tượng méo cắt đỉnh trên hoặc đỉnh dưới.',
    ],
    preset: {
      id: 'ae102-2a',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae102:A2_VCC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae102:A2_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae102:A2_IN', color: 'yellow', isBnc: true },
        { from: 'ae102:A2_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae102:A2_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: {
          ...AE102_INITIAL_STATE.jumpers,
          'ae102:A2_J1': true,
          'ae102:A2_J2': false,
          'ae102:A2_J5': true,
          'ae102:A2_J7': true,
          'ae102:A2_J8': true,
          'ae102:A2_J9': true,
        },
        pots: { ...AE102_INITIAL_STATE.pots, 'ae102:A2_P1': 0.5, 'ae102:A2_P2': 0.5 },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 0.2, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 0.2, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: -1.5, coupling: 'AC' },
      },
    },
  },
  {
    id: 'ae102-2b',
    code: '2.2',
    title: 'Khuếch đại CE — Hồi tiếp âm & Đáp ứng tần số',
    boardSection: 'A2-2: COMMON-EMITTER AMPLIFIER',
    objective:
      'Khảo sát ảnh hưởng của hồi tiếp âm dòng nối tiếp (mở J7 bỏ tụ thoát C2) và hồi tiếp âm áp song song (đóng J2): giảm hệ số khuếch đại nhưng mở rộng dải thông và giảm méo.',
    steps: [
      'Từ cấu hình CE chuẩn, mở jumper J7 (hồi tiếp âm qua R4 = 1kΩ) hoặc đóng thêm J2 (hồi tiếp áp Collector–Base).',
      'Quan sát hệ số khuếch đại giảm từ ~18× xuống ~6× (mở J7) hoặc ~4× (đóng J2), sóng ra rất ổn định.',
      'Thay đổi tần số AFG1022 từ 50Hz → 1kHz → 100kHz → 2MHz để đo đặc tuyến biên độ - tần số và tìm tần số cắt dưới fL, cắt trên fH.',
    ],
    preset: {
      id: 'ae102-2b',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae102:A2_VCC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae102:A2_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae102:A2_IN', color: 'yellow', isBnc: true },
        { from: 'ae102:A2_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae102:A2_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: {
          ...AE102_INITIAL_STATE.jumpers,
          'ae102:A2_J1': true,
          'ae102:A2_J2': false,
          'ae102:A2_J5': true,
          'ae102:A2_J7': false, // Feedback 1 active
          'ae102:A2_J8': true,
          'ae102:A2_J9': true,
        },
        pots: { ...AE102_INITIAL_STATE.pots, 'ae102:A2_P1': 0.5, 'ae102:A2_P2': 0.5 },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 0.5, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 0.5, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: -1.5, coupling: 'AC' },
      },
    },
  },
  {
    id: 'ae102-3',
    code: '3',
    title: 'Khuếch đại Collector chung (Emitter Follower)',
    boardSection: 'A2-3: COMMON-COLLECTOR AMPLIFIER (E-F)',
    objective:
      'Khảo sát tầng lặp Emitter (CC): tín hiệu ra đồng pha với tín hiệu vào, hệ số khuếch đại áp xấp xỉ 1 (Av ≈ 0.96), trở kháng vào lớn, trở kháng ra nhỏ và hệ số khuếch đại dòng cao.',
    steps: [
      'Cấp nguồn +12V và GND cho bảng A2-3. Đóng jumper J1 (tải R4 = 1kΩ).',
      'Cấp sóng Sin 1kHz, 2Vpp từ AFG CH1 vào IN. Nối Scope CH1 vào IN và CH2 vào OUT1.',
      'Quan sát sóng ra đồng pha và gần bằng sóng vào (Av ≈ +0.96).',
      'Thử chuyển sang tải nặng hơn bằng cách đóng J2 (R5 = 100Ω) hoặc J3 (R6 = 51Ω) để khảo sát trở kháng ra của tầng CC.',
    ],
    preset: {
      id: 'ae102-3',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae102:A3_VCC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae102:A3_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae102:A3_IN', color: 'yellow', isBnc: true },
        { from: 'ae102:A3_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae102:A3_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: {
          ...AE102_INITIAL_STATE.jumpers,
          'ae102:A3_J1': true,
          'ae102:A3_J2': false,
          'ae102:A3_J3': false,
        },
        pots: { ...AE102_INITIAL_STATE.pots, 'ae102:A3_P1': 0.5 },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 2, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 1, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: -1.5, coupling: 'AC' },
      },
      dmm: { mode: 'DCA', probeRedTerminal: 'ae102:A3_MA', probeBlackTerminal: 'ae102:A3_GND' },
    },
  },
  {
    id: 'ae102-4',
    code: '4',
    title: 'Khuếch đại Base chung (CB)',
    boardSection: 'A2-4: COMMON-BASE AMPLIFIER',
    objective:
      'Khảo sát tầng khuếch đại Base chung (CB): tín hiệu ra đồng pha (không đảo), hệ số khuếch đại điện áp lớn, hệ số truyền dòng α = IC/IE ≈ 0.99 và dải thông tần số cao rộng.',
    steps: [
      'Cấp nguồn đối xứng +12V, -12V và GND cho bảng A2-4. Đóng jumper J1 (tải R4 = 10kΩ).',
      'Cấp sóng Sin 1kHz, 0.2Vpp từ AFG CH1 vào IN. Nối Scope CH1 vào IN và CH2 vào OUT.',
      'Quan sát sóng ra đồng pha 0° với sóng vào, biên độ khuếch đại khoảng 15 lần (~3Vpp).',
      'Dùng Hioki DT4256 thang DCA đo dòng tại mA(C) và mA(E) để kiểm chứng tỷ số α = IC / IE ≈ 0.99.',
    ],
    preset: {
      id: 'ae102-4',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae102:A4_VCC', color: 'red' },
        { from: 'trainer:-12V', to: 'ae102:A4_VEE', color: 'blue' },
        { from: 'trainer:GND1', to: 'ae102:A4_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae102:A4_IN', color: 'yellow', isBnc: true },
        { from: 'ae102:A4_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae102:A4_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: { ...AE102_INITIAL_STATE.jumpers, 'ae102:A4_J1': true },
        pots: { ...AE102_INITIAL_STATE.pots, 'ae102:A4_P1': 0.5, 'ae102:A4_P2': 0.5 },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 0.2, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 0.2, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: -1.5, coupling: 'AC' },
      },
      dmm: { mode: 'DCA', probeRedTerminal: 'ae102:A4_MAC', probeBlackTerminal: 'ae102:A4_GND' },
    },
  },
];
