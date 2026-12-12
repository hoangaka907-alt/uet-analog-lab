import type { BoardControlState, SubExperiment } from '../../types/lab';

export const AE104_INITIAL_STATE: BoardControlState = {
  jumpers: {
    'ae104:A1_J1': true,
    'ae104:A1_J2': true,
    'ae104:A1_J3': true,
    'ae104:A2_J1': true,
  },
  pots: {
    'ae104:A1_P1': 0.5,
    'ae104:A1_P2': 0.45,
    'ae104:A4_P1': 0.5,
  },
};

export const AE104_INTERNAL_GROUNDS = [
  'ae104:A1_GND',
  'ae104:A2_GND',
  'ae104:A3_GND',
  'ae104:A4_GND',
  'ae104:A5_GND',
  'ae104:A6_GND',
];

export const AE104_EXPERIMENTS: SubExperiment[] = [
  {
    id: 'ae104-1',
    code: '1',
    title: 'Đặc tuyến & Khuếch đại JFET nguồn chung (CS — K30A)',
    boardSection: 'A4-1: COMMON SOURCE JFET AMP',
    objective:
      'Khảo sát đặc tuyến truyền đạt ID = IDSS(1 - VGS/Vp)² và tầng khuếch đại nguồn chung (đảo pha 180°) dùng N-JFET K30A.',
    steps: [
      'Cấp nguồn +12V, -12V và GND cho bảng A4-1. Đóng các jumper J1, J2, J3.',
      'Bật AFG CH1 phát sóng Sin 1kHz, 0.4Vpp nối vào IN. Nối Scope CH1 vào IN và CH2 vào OUT C.',
      'Quan sát sóng ra ngược pha 180° với hệ số khuếch đại khoảng 6× (~2.4Vpp).',
      'Xoay P2 để thay đổi VGS (quan sát dòng cực máng ID trên Hioki DT4256 thang DCA tại chốt mA và VDS tại chốt V).',
    ],
    preset: {
      id: 'ae104-1',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae104:A1_VCC', color: 'red' },
        { from: 'trainer:-12V', to: 'ae104:A1_VEE', color: 'blue' },
        { from: 'trainer:GND1', to: 'ae104:A1_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae104:A1_IN', color: 'yellow', isBnc: true },
        { from: 'ae104:A1_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae104:A1_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: { ...AE104_INITIAL_STATE.jumpers, 'ae104:A1_J1': true, 'ae104:A1_J2': true, 'ae104:A1_J3': true },
        pots: { ...AE104_INITIAL_STATE.pots, 'ae104:A1_P1': 0.5, 'ae104:A1_P2': 0.35 },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 0.4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 0.5, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: -1.5, coupling: 'AC' },
      },
      dmm: { mode: 'DCA', probeRedTerminal: 'ae104:A1_MA', probeBlackTerminal: 'ae104:A1_GND' },
    },
  },
  {
    id: 'ae104-2',
    code: '2',
    title: 'Khóa chuyển mạch JFET nối tiếp (Serial JFET Switch)',
    boardSection: 'A4-2: SERIAL JFET SWITCHING',
    objective:
      'Khảo sát ứng dụng JFET K30A làm khóa đóng/ngắt tín hiệu tương tự mắc nối tiếp điều khiển bởi xung vuông tại chân CTRL.',
    steps: [
      'Cấp sóng Sin 5kHz, 2Vpp từ AFG CH1 vào IN A. Cấp xung vuông điều khiển 500Hz, 6Vpp (hoặc offset -2V) từ AFG CH2 vào CTRL.',
      'Nối GND của A4-2 về GND nguồn, đóng J1. Nối Scope CH1 vào CTRL và CH2 vào OUT C.',
      'Quan sát tín hiệu Sin chỉ đi qua đầu ra OUT C trong nửa chu kỳ xung điều khiển ở mức cao (JFET dẫn thông kênh) và bị cắt về 0V ở nửa chu kỳ mức thấp (JFET khóa).',
    ],
    preset: {
      id: 'ae104-2',
      mainPower: true,
      wires: [
        { from: 'trainer:GND1', to: 'ae104:A2_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae104:A2_IN', color: 'yellow', isBnc: true },
        { from: 'afg:OUT2', to: 'ae104:A2_CTRL', color: 'blue', isBnc: true },
        { from: 'ae104:A2_CTRL', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae104:A2_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: { ...AE104_INITIAL_STATE.jumpers, 'ae104:A2_J1': true },
        pots: { ...AE104_INITIAL_STATE.pots },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 5000, amplitudeVpp: 2, offsetV: 0 },
        ch2: { enabled: true, waveform: 'square', frequency: 500, amplitudeVpp: 8, offsetV: -2 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 5, offsetDiv: 1.5, coupling: 'DC' },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: -1.5, coupling: 'DC' },
      },
    },
  },
  {
    id: 'ae104-3',
    code: '3',
    title: 'Khóa chuyển mạch JFET song song (Parallel JFET Switch)',
    boardSection: 'A4-3: PARALLEL JFET SWITCH',
    objective:
      'Khảo sát khóa tương tự JFET mắc song song tải (shunt switch): khi CTRL ở mức cao JFET thông nối tắt tín hiệu ra xuống đất (0V), khi CTRL ở mức thấp JFET khóa cho tín hiệu đi qua.',
    steps: [
      'Cấp sóng Sin 5kHz, 2Vpp từ AFG CH1 vào IN A. Cấp xung vuông 500Hz từ AFG CH2 vào CTRL.',
      'Nối GND của A4-3 về nguồn. Nối Scope CH1 vào CTRL và CH2 vào OUT C.',
      'So sánh ngược pha trạng thái đóng/mở với mạch khóa nối tiếp A4-2: OUT C có sóng Sin khi CTRL ở mức thấp và bằng 0V khi CTRL ở mức cao.',
    ],
    preset: {
      id: 'ae104-3',
      mainPower: true,
      wires: [
        { from: 'trainer:GND1', to: 'ae104:A3_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae104:A3_IN', color: 'yellow', isBnc: true },
        { from: 'afg:OUT2', to: 'ae104:A3_CTRL', color: 'blue', isBnc: true },
        { from: 'ae104:A3_CTRL', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae104:A3_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: { ...AE104_INITIAL_STATE },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 5000, amplitudeVpp: 2, offsetV: 0 },
        ch2: { enabled: true, waveform: 'square', frequency: 500, amplitudeVpp: 8, offsetV: -2 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 5, offsetDiv: 1.5, coupling: 'DC' },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: -1.5, coupling: 'DC' },
      },
    },
  },
  {
    id: 'ae104-4',
    code: '4',
    title: 'Khuếch đại MOSFET nguồn chung (CS — BS170)',
    boardSection: 'A4-4: CS MOS-FET AMP',
    objective:
      'Khảo sát tầng khuếch đại nguồn chung (CS) dùng N-MOSFET kênh cảm ứng BS170: đảo pha 180°, trở kháng vào rất lớn, hệ số khuếch đại áp thay đổi theo biến trở P1.',
    steps: [
      'Cấp nguồn +12V và GND cho bảng A4-4.',
      'Bật AFG CH1 phát sóng Sin 1kHz, 0.3Vpp nối vào IN A. Nối Scope CH1 vào IN A và CH2 vào OUT C.',
      'Quan sát sóng ra ngược pha 180° với biên độ ~2.4Vpp (Av ≈ -8). Thử xoay biến trở P1 để thay đổi điểm phân cực và hệ số khuếch đại.',
    ],
    preset: {
      id: 'ae104-4',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae104:A4_VCC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae104:A4_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae104:A4_IN', color: 'yellow', isBnc: true },
        { from: 'ae104:A4_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae104:A4_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: {
        jumpers: { ...AE104_INITIAL_STATE.jumpers },
        pots: { ...AE104_INITIAL_STATE.pots, 'ae104:A4_P1': 0.55 },
      },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 0.3, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 0.5, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: -1.5, coupling: 'AC' },
      },
      dmm: { mode: 'DCA', probeRedTerminal: 'ae104:A4_MA', probeBlackTerminal: 'ae104:A4_GND' },
    },
  },
  {
    id: 'ae104-5',
    code: '5',
    title: 'Khuếch đại MOSFET máng chung (CD — Source Follower)',
    boardSection: 'A4-5: CD MOS-FET AMP',
    objective:
      'Khảo sát tầng lặp cực nguồn (Common-Drain) dùng BS170: đồng pha 0°, hệ số khuếch đại điện áp nhỏ hơn 1 (Av ≈ +0.9), dùng làm tầng đệm phối hợp trở kháng.',
    steps: [
      'Cấp nguồn +12V và GND cho bảng A4-5.',
      'Cấp sóng Sin 1kHz, 2Vpp từ AFG CH1 vào IN A. Nối Scope CH1 vào IN A và CH2 vào OUT C.',
      'Quan sát sóng ra đồng pha với sóng vào và biên độ xấp xỉ 1.8Vpp (Av ≈ +0.90).',
    ],
    preset: {
      id: 'ae104-5',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae104:A5_VCC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae104:A5_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae104:A5_IN', color: 'yellow', isBnc: true },
        { from: 'ae104:A5_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae104:A5_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: { ...AE104_INITIAL_STATE },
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
      dmm: { mode: 'DCA', probeRedTerminal: 'ae104:A5_MA', probeBlackTerminal: 'ae104:A5_GND' },
    },
  },
  {
    id: 'ae104-6',
    code: '6',
    title: 'Khuếch đại MOSFET cực cửa chung (CG — BS170)',
    boardSection: 'A4-6: CG MOS-FET AMP',
    objective:
      'Khảo sát tầng khuếch đại cực cửa chung (Common-Gate) dùng BS170: sóng ra đồng pha 0° với sóng vào, trở kháng vào thấp, hệ số khuếch đại áp dương (~5.5×) và băng thông rộng.',
    steps: [
      'Cấp nguồn +12V và GND cho bảng A4-6.',
      'Cấp sóng Sin 1kHz, 0.4Vpp từ AFG CH1 vào IN A. Nối Scope CH1 vào IN A và CH2 vào OUT C.',
      'Quan sát sóng ra đồng pha 0° với biên độ khoảng 2.2Vpp (Av ≈ +5.5).',
    ],
    preset: {
      id: 'ae104-6',
      mainPower: true,
      wires: [
        { from: 'trainer:+12V', to: 'ae104:A6_VCC', color: 'red' },
        { from: 'trainer:GND1', to: 'ae104:A6_GND', color: 'black' },
        { from: 'afg:OUT1', to: 'ae104:A6_IN', color: 'yellow', isBnc: true },
        { from: 'ae104:A6_IN', to: 'scope:CH1', color: 'yellow', isBnc: true },
        { from: 'ae104:A6_OUT', to: 'scope:CH2', color: 'green', isBnc: true },
      ],
      boardState: { ...AE104_INITIAL_STATE },
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 0.4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        triggerSource: 'CH1',
        triggerLevelV: 0,
        showMeasure: true,
        ch1: { enabled: true, vPerDiv: 0.5, offsetDiv: 1.5, coupling: 'AC' },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: -1.5, coupling: 'AC' },
      },
      dmm: { mode: 'DCA', probeRedTerminal: 'ae104:A6_MA', probeBlackTerminal: 'ae104:A6_GND' },
    },
  },
];
