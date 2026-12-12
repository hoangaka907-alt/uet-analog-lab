import type { BoardControlState, SubExperiment } from '../../types/lab';

export const AE105_INITIAL_STATE: BoardControlState = {
  jumpers: {
    'a5_1:J1': false,
    'a5_2:J1': false,
    'a5_2:J2': false,
    'a5_2:J3': false,
    'a5_2:K1': false,
    'a5_2:K2': false,
    'a5_2:K3': false,
    'a5_2:K4': false,
    'a5_3:J1': false,
  },
  pots: {
    'a5_1:P1': 0.5,
    'a5_1:P2': 0.25,
    'a5_3:P1': 0.24, // ~ +1.5V
    'a5_3:P2': 0.16, // ~ -1.0V
    'a5_3:P3': 0.08, // ~ -0.5V
  },
};

export const AE105_EXPERIMENTS: SubExperiment[] = [
  {
    id: 'a5-1-1',
    code: '1.1',
    title: 'Đo thế OFFSET (V_offset)',
    boardSection: 'A5-1 (OPAMP CHARACTERISTICS)',
    objective: 'Xác định điện áp sai lệch điểm không (Offset) ở lối ra và quy đổi về lối vào của IC LM741.',
    steps: [
      'Cấp nguồn ±12V từ bộ Analog Training System vào mảng A5-1 (+12V đỏ, -12V xanh dương).',
      'Nối chốt I+ với K (GND) và chốt I- với L (GND) để nối đất cả hai lối vào IC1.',
      'Dùng đồng hồ Hioki DT4256 (thang DC V) đo điện thế tại OUT/C so với GND để đọc V_offset(ra).',
      'Tính V_offset(vào) = V_offset(ra) / A0 (với A0 ≈ 2×10⁵).',
    ],
    preset: {
      id: 'a5-1-1',
      mainPower: true,
      boardState: { ...AE105_INITIAL_STATE },
      wires: [
        { from: 'trainer:+12V', to: 'a5_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a5_1:K', color: 'black' },
        { from: 'a5_1:I+', to: 'a5_1:K', color: 'black' },
        { from: 'a5_1:I-', to: 'a5_1:L', color: 'black' },
      ],
      dmm: {
        mode: 'DCV',
        probeRedTerminal: 'a5_1:OUT_C',
        probeBlackTerminal: 'a5_1:K',
      },
    },
  },
  {
    id: 'a5-1-2',
    code: '1.2',
    title: 'Đo đáp ứng biên độ (Vòng hở)',
    boardSection: 'A5-1 (OPAMP CHARACTERISTICS)',
    objective: 'Khảo sát sự bão hòa điện áp ra (±V_sat) khi thay đổi điện áp vi sai cực nhỏ quanh 0V từ biến trở P1.',
    steps: [
      'Cấp nguồn ±12V cho A5-1.',
      'Nối I+ với H (cấp thế từ biến trở tinh chỉnh P1), nối I- với K (GND).',
      'Vặn biến trở P1 quanh giá trị 0V, dùng Hioki DT4256 hoặc DVM đo U_vào(H) và U_ra(OUT/C).',
    ],
    tableTitle: 'Bảng A5-B1',
    tableHeaders: ['Thông số', 'Mẫu 1', 'Mẫu 2', 'Mẫu 3', 'Mẫu 4'],
    tableRows: [
      ['Uvào (H)', '-20 mV', '-5 mV', '+5 mV', '+20 mV'],
      ['Ura (C)', '...', '...', '...', '...'],
    ],
    preset: {
      id: 'a5-1-2',
      mainPower: true,
      boardState: {
        jumpers: { ...AE105_INITIAL_STATE.jumpers },
        pots: { ...AE105_INITIAL_STATE.pots, 'a5_1:P1': 0.54 },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a5_1:K', color: 'black' },
        { from: 'a5_1:I+', to: 'a5_1:H', color: 'yellow' },
        { from: 'a5_1:I-', to: 'a5_1:K', color: 'black' },
        { from: 'trainer:DVM1_POS', to: 'a5_1:H', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'a5_1:K', color: 'black' },
      ],
      dmm: {
        mode: 'DCV',
        probeRedTerminal: 'a5_1:OUT_C',
        probeBlackTerminal: 'a5_1:K',
      },
    },
  },
  {
    id: 'a5-1-3',
    code: '1.3',
    title: 'Đo đáp ứng tần số (100Hz → 2MHz)',
    boardSection: 'A5-1 (OPAMP CHARACTERISTICS)',
    objective: 'Khảo sát dải thông và độ suy giảm hệ số khuếch đại K = U_ra / U_vào theo tần số của LM741.',
    steps: [
      'Cấp nguồn ±12V cho A5-1 và nối GND với L.',
      'Nối máy phát hàm AFG1022 (Out1, sóng Sin 2Vpp) vào IN/A.',
      'Nối I+ với F, G với L, và nối I- với O để tạo bộ lặp lại thế.',
      'Nối CH1 Oscilloscope vào IN/A, CH2 vào OUT/C. Tăng tần số từ 100Hz lên 1MHz, 2MHz để quan sát suy giảm.',
    ],
    tableTitle: 'Bảng A5-B2',
    tableHeaders: ['Tần số', '100Hz', '1kHz', '100kHz', '1MHz', '2MHz'],
    tableRows: [
      ['Uvào / Ura', '...', '...', '...', '...', '...'],
      ['K = Ura/Uvào', '1.00', '1.00', '0.99', '0.71', '0.45'],
    ],
    preset: {
      id: 'a5-1-3',
      mainPower: true,
      boardState: { ...AE105_INITIAL_STATE },
      wires: [
        { from: 'trainer:+12V', to: 'a5_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a5_1:L', color: 'black' },
        { from: 'afg:OUT1', to: 'a5_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'a5_1:I+', to: 'a5_1:F', color: 'yellow' },
        { from: 'a5_1:G', to: 'a5_1:L', color: 'black' },
        { from: 'a5_1:I-', to: 'a5_1:O', color: 'green' },
        { from: 'scope:CH1', to: 'a5_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a5_1:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        activeChannel: 1,
        ch1: { enabled: true, waveform: 'sine', frequency: 1000000, amplitudeVpp: 4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.000001,
        ch1: { enabled: true, vPerDiv: 1, offsetDiv: 0 },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: 0 },
      },
    },
  },
  {
    id: 'a5-1-4',
    code: '1.4',
    title: 'Đo điện trở vào Rin',
    boardSection: 'A5-1 (OPAMP CHARACTERISTICS)',
    objective: 'Xác định điện trở lối vào Rin của LM741 bằng phương pháp cầu phân áp với điện trở nối tiếp R3 = 100kΩ.',
    steps: [
      'Cấp nguồn ±12V cho A5-1.',
      'Đặt AFG1022 phát sóng vuông 1kHz, 4Vpp nối vào IN/A.',
      'Nối F với G (đưa tín hiệu qua R3 = 100kΩ vào I+), nối I- với O.',
      'Nối CH1 vào IN/A (đo ViF) và CH2 vào I+ (đo Vi). Tính Rin = R3·Vi / (ViF - Vi).',
    ],
    preset: {
      id: 'a5-1-4',
      mainPower: true,
      boardState: { ...AE105_INITIAL_STATE },
      wires: [
        { from: 'trainer:+12V', to: 'a5_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a5_1:K', color: 'black' },
        { from: 'afg:OUT1', to: 'a5_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'a5_1:F', to: 'a5_1:G', color: 'yellow' },
        { from: 'a5_1:I-', to: 'a5_1:O', color: 'green' },
        { from: 'scope:CH1', to: 'a5_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a5_1:I+', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'square', frequency: 1000, amplitudeVpp: 4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        ch1: { enabled: true, vPerDiv: 1, offsetDiv: 0 },
        ch2: { enabled: true, vPerDiv: 1, offsetDiv: 0 },
      },
    },
  },
  {
    id: 'a5-1-5',
    code: '1.5',
    title: 'Đo điện trở ra Ro',
    boardSection: 'A5-1 (OPAMP CHARACTERISTICS)',
    objective: 'Xác định điện trở lối ra Ro bằng cách đóng/ngắt tải R4 = 560Ω qua cầu nối J1.',
    steps: [
      'Cấp nguồn ±12V cho A5-1.',
      'Nối I+ với F, G với L, và I- với O.',
      'Nối máy phát sóng vào IN/A (sóng vuông 1kHz, 4Vpp).',
      'Đo biên độ V0 khi mở J1 và V0f khi đóng J1. Tính Ro = (V0·R4 / V0f) - R4.',
    ],
    preset: {
      id: 'a5-1-5',
      mainPower: true,
      boardState: {
        jumpers: { ...AE105_INITIAL_STATE.jumpers, 'a5_1:J1': true },
        pots: { ...AE105_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a5_1:L', color: 'black' },
        { from: 'afg:OUT1', to: 'a5_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'a5_1:I+', to: 'a5_1:F', color: 'yellow' },
        { from: 'a5_1:G', to: 'a5_1:L', color: 'black' },
        { from: 'a5_1:I-', to: 'a5_1:O', color: 'green' },
        { from: 'scope:CH1', to: 'a5_1:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a5_1:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'square', frequency: 1000, amplitudeVpp: 4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        ch1: { enabled: true, vPerDiv: 2, offsetDiv: 0 },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: 0 },
      },
    },
  },
  {
    id: 'a5-2-0',
    code: '2',
    title: 'Khảo sát bộ lặp lại thế',
    boardSection: 'A5-1 (OPAMP CHARACTERISTICS)',
    objective: 'Kiểm chứng đặc tuyến truyền đạt tuyến tính U_ra = U_vào và khoảng làm việc của bộ đệm thế (Av = 1).',
    steps: [
      'Cấp nguồn ±12V cho A5-1.',
      'Nối I- với O, nối I+ với E để lấy điện áp một chiều từ biến trở P2.',
      'Vặn biến trở P2 từ Min đến Max, đo U_vào(E) và U_ra(OUT/C).',
    ],
    preset: {
      id: 'a5-2-0',
      mainPower: true,
      boardState: {
        jumpers: { ...AE105_INITIAL_STATE.jumpers },
        pots: { ...AE105_INITIAL_STATE.pots, 'a5_1:P2': 0.42 },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_1:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_1:-12V', color: 'blue' },
        { from: 'trainer:GND1', to: 'a5_1:K', color: 'black' },
        { from: 'a5_1:I-', to: 'a5_1:O', color: 'green' },
        { from: 'a5_1:I+', to: 'a5_1:E', color: 'yellow' },
        { from: 'trainer:DVM1_POS', to: 'a5_1:E', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'a5_1:K', color: 'black' },
        { from: 'trainer:DVM2_POS', to: 'a5_1:OUT_C', color: 'red' },
        { from: 'trainer:DVM2_NEG', to: 'a5_1:K', color: 'black' },
      ],
      dmm: {
        mode: 'DCV',
        probeRedTerminal: 'a5_1:OUT_C',
        probeBlackTerminal: 'a5_1:K',
      },
    },
  },
  {
    id: 'a5-3-1',
    code: '3.1',
    title: 'Bộ khuếch đại không đảo',
    boardSection: 'A5-2 (NON-INVERT & INVERT AMP)',
    objective: 'Khảo sát hệ số khuếch đại và sự đồng pha của mạch khuếch đại không đảo.',
    errata: [
      'Trang 80 giáo trình ghi công thức lý thuyết cho mạch không đảo là At = R3/R1, R4/R1... Thực tế theo Hình 5.3 trang 72, công thức đúng của mạch không đảo phải là At = 1 + Rf/R1 (VD: với K1 = 1kΩ, R1 = 1kΩ thì At1 = 1 + 1/1 = 2).',
    ],
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A5-2.',
      'Đặt AFG1022 phát sóng vuông 10kHz, biên độ 0.4Vpp (200mV biên độ đỉnh) nối vào IN/A.',
      'Đóng jumper J1, J3 (mở J2) và đóng lần lượt K1 (1k), K2 (2k), K3 (5.1k), K4 (10k).',
      'Quan sát CH1 (IN/A) và CH2 (OUT/C) trên Oscilloscope.',
    ],
    preset: {
      id: 'a5-3-1',
      mainPower: true,
      boardState: {
        jumpers: {
          ...AE105_INITIAL_STATE.jumpers,
          'a5_2:J1': true,
          'a5_2:J3': true,
          'a5_2:K2': true, // Rf = 2k -> Av = 1 + 2/1 = 3
        },
        pots: { ...AE105_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_2:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_2:-12V', color: 'blue' },
        { from: 'trainer:GND2', to: 'a5_2:GND1', color: 'black' },
        { from: 'afg:OUT1', to: 'a5_2:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH1', to: 'a5_2:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a5_2:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'square', frequency: 10000, amplitudeVpp: 0.4, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.00005,
        ch1: { enabled: true, vPerDiv: 0.2, offsetDiv: 1.5 },
        ch2: { enabled: true, vPerDiv: 0.5, offsetDiv: -1.5 },
      },
    },
  },
  {
    id: 'a5-3-2',
    code: '3.2',
    title: 'Bộ khuếch đại đảo',
    boardSection: 'A5-2 (NON-INVERT & INVERT AMP)',
    objective: 'Khảo sát mạch khuếch đại đảo pha (Av = -Rf / R1) và khái niệm điểm đất ảo tại chân đảo (-).',
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A5-2.',
      'Đóng jumper J2 (mở J1, J3) để đưa tín hiệu vào lối đảo (-) qua R1 = 1kΩ.',
      'Đóng lần lượt K1..K4 để thay đổi điện trở hồi tiếp Rf.',
      'Quan sát tín hiệu ngược pha giữa CH1 (IN/A) và CH2 (OUT/C).',
    ],
    preset: {
      id: 'a5-3-2',
      mainPower: true,
      boardState: {
        jumpers: {
          ...AE105_INITIAL_STATE.jumpers,
          'a5_2:J2': true,
          'a5_2:K3': true, // Rf = 5.1k -> Av = -5.1
        },
        pots: { ...AE105_INITIAL_STATE.pots },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_2:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_2:-12V', color: 'blue' },
        { from: 'trainer:GND2', to: 'a5_2:GND1', color: 'black' },
        { from: 'afg:OUT1', to: 'a5_2:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH1', to: 'a5_2:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a5_2:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'sine', frequency: 10000, amplitudeVpp: 0.6, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.00005,
        ch1: { enabled: true, vPerDiv: 0.5, offsetDiv: 0 },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: 0 },
      },
    },
  },
  {
    id: 'a5-4-1',
    code: '4.1',
    title: 'Bộ lấy tổng đại số (Tín hiệu DC)',
    boardSection: 'A5-3 (SUMMING & DIFFERENCE AMP)',
    objective: 'Thực hiện phép cộng đại số có trọng số hai điện áp DC qua các điện trở R4, R5, R6, R7.',
    errata: [
      'Mục 4.1 (trang 81) viết "lối vào +" nhưng công thức trang 82 và sơ đồ A5-3 thực tế đều nối các chốt E/F qua H/I/K vào lối vào đảo (-) của LM741 (hệ số âm).',
    ],
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A5-3.',
      'Chỉnh biến trở P1 = +1.5V (U1/E), P2 = -1.0V (U2), P3 = -0.5V (U3/F).',
      'Nối E với I (R6 = 2kΩ) để lấy tổng: Vo = -(5.1/1 · Vin2 + 5.1/2 · Vin1).',
      'Dùng Hioki DT4256 đo điện thế ra tại OUT/C và đối chiếu công thức.',
    ],
    preset: {
      id: 'a5-4-1',
      mainPower: true,
      boardState: {
        jumpers: { ...AE105_INITIAL_STATE.jumpers, 'a5_3:J1': false },
        pots: {
          ...AE105_INITIAL_STATE.pots,
          'a5_3:P1': 0.24, // +1.5V
          'a5_3:P2': 0.16, // -1.0V
          'a5_3:P3': 0.08, // -0.5V
        },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_3:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_3:-12V', color: 'blue' },
        { from: 'trainer:GND3', to: 'a5_3:GND1', color: 'black' },
        { from: 'a5_3:E', to: 'a5_3:I', color: 'yellow' },
        { from: 'trainer:DVM1_POS', to: 'a5_3:OUT_C', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'a5_3:GND1', color: 'black' },
      ],
      dmm: {
        mode: 'DCV',
        probeRedTerminal: 'a5_3:OUT_C',
        probeBlackTerminal: 'a5_3:GND1',
      },
    },
  },
  {
    id: 'a5-4-2',
    code: '4.2',
    title: 'Lấy tổng điện thế DC và sóng tín hiệu',
    boardSection: 'A5-3 (SUMMING & DIFFERENCE AMP)',
    objective: 'Quan sát sự dịch mức DC (DC Offset) của sóng lối ra khi cộng sóng xoay chiều với điện áp DC từ biến trở P2.',
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A5-3.',
      'Nối AFG1022 (sóng vuông 1kHz, 2Vpp) vào IN/A, nối chốt G với I (qua R6 = 2kΩ).',
      'Chỉnh biến trở P2 (VD: -0.5V) để dịch mức một chiều nền của xung lối ra OUT/C.',
      'Quan sát CH1 (IN/A) và CH2 (OUT/C) trên Oscilloscope.',
    ],
    preset: {
      id: 'a5-4-2',
      mainPower: true,
      boardState: {
        jumpers: { ...AE105_INITIAL_STATE.jumpers, 'a5_3:J1': false },
        pots: {
          ...AE105_INITIAL_STATE.pots,
          'a5_3:P2': 0.08, // -0.5V -> +2.55V DC offset at output
        },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_3:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_3:-12V', color: 'blue' },
        { from: 'trainer:GND3', to: 'a5_3:GND1', color: 'black' },
        { from: 'afg:OUT1', to: 'a5_3:IN_A', color: 'bnc', isBnc: true },
        { from: 'a5_3:G', to: 'a5_3:I', color: 'yellow' },
        { from: 'scope:CH1', to: 'a5_3:IN_A', color: 'bnc', isBnc: true },
        { from: 'scope:CH2', to: 'a5_3:OUT_C', color: 'bnc', isBnc: true },
      ],
      afg: {
        powerOn: true,
        ch1: { enabled: true, waveform: 'square', frequency: 1000, amplitudeVpp: 2, offsetV: 0 },
      },
      scope: {
        running: true,
        timePerDiv: 0.0005,
        ch1: { enabled: true, vPerDiv: 1, offsetDiv: -1.5 },
        ch2: { enabled: true, vPerDiv: 2, offsetDiv: 0 },
      },
    },
  },
  {
    id: 'a5-5-1',
    code: '5',
    title: 'Bộ khuếch đại hiệu hai tín hiệu (Vi sai)',
    boardSection: 'A5-3 (SUMMING & DIFFERENCE AMP)',
    objective: 'Khảo sát mạch khuếch đại hiệu Vo = Vin3·(R4+R9)/R4 - Vin2·(R9/R4).',
    steps: [
      'Cấp nguồn ±12V và GND cho mảng A5-3.',
      'Đóng jumper J1 để đưa điện thế từ biến trở P3 (Vin3) vào lối vào không đảo (+).',
      'Đặt P2 = -1.0V (Vin2) và thay đổi P3 (VD: -1.5V, -2.0V...).',
      'Đo điện thế ra Vo tại OUT/C bằng Hioki DT4256 hoặc DVM.',
    ],
    preset: {
      id: 'a5-5-1',
      mainPower: true,
      boardState: {
        jumpers: { ...AE105_INITIAL_STATE.jumpers, 'a5_3:J1': true },
        pots: {
          ...AE105_INITIAL_STATE.pots,
          'a5_3:P2': 0.16, // -1.0V
          'a5_3:P3': 0.24, // -1.5V
        },
      },
      wires: [
        { from: 'trainer:+12V', to: 'a5_3:+12V', color: 'red' },
        { from: 'trainer:-12V', to: 'a5_3:-12V', color: 'blue' },
        { from: 'trainer:GND3', to: 'a5_3:GND1', color: 'black' },
        { from: 'trainer:DVM1_POS', to: 'a5_3:OUT_C', color: 'red' },
        { from: 'trainer:DVM1_NEG', to: 'a5_3:GND1', color: 'black' },
      ],
      dmm: {
        mode: 'DCV',
        probeRedTerminal: 'a5_3:OUT_C',
        probeBlackTerminal: 'a5_3:GND1',
      },
    },
  },
];
