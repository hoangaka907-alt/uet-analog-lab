import type { ModuleDefinition } from '../../types/lab';
import { DM206Board } from './DM206Board';
import { DM206_EXPERIMENTS, DM206_INITIAL_STATE } from './dm206.data';
import { pulseDM206, solveDM206 } from './dm206.solver';

export const DM206Module: ModuleDefinition = {
  id: 'dm-206',
  name: 'Bài 6: Sơ đồ Trigger và Bộ ghi (DM-206)',
  shortName: 'DM-206: Trigger & Bộ ghi',
  description: 'Mạch 2 trạng thái bền, Trigger RS, Trigger D 74LS74, Latch 74LS374 và Bộ ghi dịch.',
  trainerType: 'digital',
  initialBoardState: DM206_INITIAL_STATE,
  internalGroundNodes: ['d6_1:GND', 'd6_2:GND', 'd6_4:GND', 'd6_6:GND', 'd6_7:GND'],
  experiments: DM206_EXPERIMENTS,
  solve: solveDM206,
  onDigitalPulse: pulseDM206,
  BoardComponent: DM206Board,
};
