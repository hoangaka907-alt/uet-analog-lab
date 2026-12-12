import type { BoardControlState, SubExperiment } from '../../types/lab';

export const AE106_INITIAL_STATE: BoardControlState = {
  jumpers: {
    'a6_1:J7': false,
    'a6_1:J8': false,
    'a6_1:J9': false,
    'a6_1:I1': false,
    'a6_1:I2': false,
    'a6_1:I3': false,
    'a6_1:D1': false,
    'a6_1:D2': false,
    'a6_1:D3': false,
    'a6_2:J1': false,
    'a6_2:J2': false,
    'a6_2:L1': false,
    'a6_2:L2': false,
    'a6_2:L3': false,
  },
  pots: {
    'a6_3:P1': 0.5,
    'a6_4:P1': 0.5, // +3.0V
  },
};

export const AE106_EXPERIMENTS: SubExperiment[] = [
  {
    id: 'a6-1',
    code: '6.1',
    title: 'Bộ tích phân lắp trên KĐTT',
    boardSection: 'A6-1 (INTEGRATION & DIFFERENTIAL AMP)',
    objective: 'Khảo sát mạch tích phân đảo dùng LM741 biến đổi sóng vuông thành sóng tam giác / hình thang.',
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A6-1.',
      'Đóng J8 để chọn chế độ tích phân, đóng I3 (R=10kΩ) hoặc I1/I2.',
      'Nối AFG1022 phát sóng vuông 1kHz, 4Vpp vào IN/A.',
      'Quan sát CH1 (IN/A) và CH2 (OUT/C) trên Oscilloscope.',
    ],
    preset: {
      id: 'a6-1',
      mainPower: true,
      boardState: {
        jumpers: { ...AE106_INITIAL_STATE.jumpers, 'a6_1:J8': true, 'a6_1:I3': true, 'a6_1:J9': true },
        pots: { ...AE106_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a6_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a6_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a6_1:GND', color: 'black' },
        { from: 'afg:OUT1', to: 'a6_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH1', to: 'a6_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a6_1:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'square', frequency: 1000, amplitudeVpp: 4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0002,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: 1.5 },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: -1.5 },
      },
    },
  },
  {
    id: 'a6-2',
    code: '6.2',
    title: 'Bộ vi phân lắp trên KĐTT',
    boardSection: 'A6-1 (INTEGRATION & DIFFERENTIAL AMP)',
    objective: 'Quan sát xung nhọn vi phân tại các sườn lên/xuống của sóng vuông.',
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A6-1.',
      'Đóng J7 để chọn chế độ vi phân, đóng D3 (C=10nF) hoặc D1/D2.',
      'Nối AFG1022 phát sóng vuông 1kHz, 4Vpp vào IN/A.',
      'Quan sát xung nhọn đảo dấu ở OUT/C trên CH2 Oscilloscope.',
    ],
    preset: {
      id: 'a6-2',
      mainPower: true,
      boardState: {
        jumpers: { ...AE106_INITIAL_STATE.jumpers, 'a6_1:J7': true, 'a6_1:D3': true },
        pots: { ...AE106_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a6_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a6_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a6_1:GND', color: 'black' },
        { from: 'afg:OUT1', to: 'a6_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH1', to: 'a6_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a6_1:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'square', frequency: 1000, amplitudeVpp: 4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0002,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: 1.5 },
        ch2: { enabled: true, vPerDiv: 5, offsetDiv: -1.5 },
      },
    },
  },
  {
    id: 'a6-3',
    code: '6.3',
    title: 'Bộ biến đổi Lôgarit dùng KĐTT',
    boardSection: 'A6-2 (LOGARITHM & EXPONENTIAL AMP)',
    objective: 'Khảo sát đặc tuyến phi tuyến Vout = -VT·ln(Vin / R·I0) bằng diode 1N4148.',
    errata: [
      'Trang 90 giáo trình ghi "Nối J6 để chuyển mạch làm việc ở chế độ biến đổi logarit", nhưng trên sơ đồ thực tế bản mạch A6-2 (trang 90) chỉ có jumper J1 và J2: đóng J2 là chế độ Logarit.',
    ],
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A6-2.',
      'Đóng J2 và L1 (R3 = 1kΩ) để chạy chế độ Logarit.',
      'Nối nguồn biến đổi 0..+15V từ Analog Training System vào IN/A.',
      'Thay đổi điện áp nguồn vào (0.1V → 8V) và đọc Vout tại OUT/C bằng Hioki DT4256.',
    ],
    preset: {
      id: 'a6-3',
      mainPower: true,
      boardState: {
        jumpers: { ...AE106_INITIAL_STATE.jumpers, 'a6_2:J2': true, 'a6_2:L1': true },
        pots: { ...AE106_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a6_2:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a6_2:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a6_2:GND', color: 'black' },
        { from: 'trainer:ADJ_POS', to: 'a6_2:IN_A', color: 'yellow' },
        { from: 'trainer:DVM1_POS', to: 'a6_2:IN_A', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'a6_2:GND', color: 'black' },
      ],
      trainer: { adjPosPot: 0.2 }, // +3.0V
      dmm: { mode: 'DCV', probeRedTerminal: 'a6_2:OUT_C', probeBlackTerminal: 'a6_2:GND' },
    },
  },
  {
    id: 'a6-4',
    code: '6.4',
    title: 'Bộ biến đổi Hàm mũ (Đối lôgarit)',
    boardSection: 'A6-2 (LOGARITHM & EXPONENTIAL AMP)',
    objective: 'Khảo sát hàm truyền Vout = -R·I0·exp(Vin / VT).',
    errata: [
      'Trang 91 giáo trình ghi "Nối J5 để bản mạch làm việc ở chế độ hàm mũ", thực tế trên mặt mạch A6-2 là jumper J1.',
    ],
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A6-2.',
      'Đóng jumper J1 (mở J2) để chọn chế độ Hàm mũ.',
      'Nối nguồn 0..+15V vào IN/A, điều chỉnh tăng dần và đo Vout bằng Hioki DT4256.',
    ],
    preset: {
      id: 'a6-4',
      mainPower: true,
      boardState: {
        jumpers: { ...AE106_INITIAL_STATE.jumpers, 'a6_2:J1': true },
        pots: { ...AE106_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a6_2:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a6_2:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a6_2:GND', color: 'black' },
        { from: 'trainer:ADJ_POS', to: 'a6_2:IN_A', color: 'yellow' },
      ],
      trainer: { adjPosPot: 0.05 }, // +0.75V
      dmm: { mode: 'DCV', probeRedTerminal: 'a6_2:OUT_C', probeBlackTerminal: 'a6_2:GND' },
    },
  },
  {
    id: 'a6-5',
    code: '6.5',
    title: 'Bộ so sánh dùng LM741 và LM311',
    boardSection: 'A6-3 (COMPARATOR)',
    objective: 'So sánh tốc độ chuyển mạch và mức điện áp ra giữa KĐTT LM741 (OUT C2) và IC so sánh chuyên dụng LM311 (OUT C1).',
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A6-3.',
      'Nối AFG1022 phát sóng Sin 1kHz, 5Vpp vào IN/A.',
      'Nối CH1 vào IN/A, CH2 vào OUT C1 (LM311) hoặc OUT C2 (LM741).',
      'Xoay biến trở P1 để thay đổi ngưỡng so sánh E và quan sát độ rộng xung ra.',
    ],
    preset: {
      id: 'a6-5',
      mainPower: true,
      boardState: {
        jumpers: { ...AE106_INITIAL_STATE.jumpers },
        pots: { ...AE106_INITIAL_STATE.pots, 'a6_3:P1': 0.54 },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a6_3:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a6_3:-12V', color: 'blue' },
        { from: 'trainer:GND2', to: 'a6_3:GND', color: 'black' },
        { from: 'afg:OUT1', to: 'a6_3:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH1', to: 'a6_3:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a6_3:OUT_C1', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 5, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0002,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: -1.5 },
        ch2: { enabled: true, vPerDiv: 5, offsetDiv: 0.5 },
      },
    },
  },
  {
    id: 'a6-6',
    code: '6.6',
    title: 'Mạch Trigger Schmitt hai ngưỡng',
    boardSection: 'A6-4 (SCHMITT TRIGGER)',
    objective: 'Khảo sát hiện tượng trễ (Hysteresis) với 2 ngưỡng chuyển trạng thái tách biệt trên Trigger Schmitt.',
    errata: [
      'Trang 93 giáo trình ghi nhầm "bản mạch A6 - 6", thực tế là mảng mạch A6 - 4.',
    ],
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A6-4.',
      'Chỉnh biến trở P1 để đặt Vu = +3V.',
      'Nối AFG1022 phát sóng Sin 1kHz, 6Vpp vào IN/A.',
      'Quan sát CH1 (IN/A) và CH2 (OUT/C) để thấy 2 ngưỡng lật trạng thái khác nhau.',
    ],
    preset: {
      id: 'a6-6',
      mainPower: true,
      boardState: {
        jumpers: { ...AE106_INITIAL_STATE.jumpers },
        pots: { ...AE106_INITIAL_STATE.pots, 'a6_4:P1': 0.5 }, // +3V
      },
      wires: [
        { from: 'trainer:+12V', to: 'a6_4:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a6_4:-12V', color: 'blue' },
        { from: 'trainer:GND2', to: 'a6_4:GND', color: 'black' },
        { from: 'afg:OUT1', to: 'a6_4:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH1', to: 'a6_4:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a6_4:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000, amplitudeVpp: 6, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0002,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: 0 },
        ch2: { enabled: true, vPerDiv: 5, offsetDiv: 0 },
      },
    },
  },
];
