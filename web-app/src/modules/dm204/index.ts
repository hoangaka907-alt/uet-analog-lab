import type { ModuleDefinition } from '../../types/lab';
import { DM204Board } from './DM204Board';
import { DM204_EXPERIMENTS, DM204_INITIAL_STATE } from './dm204.data';
import { solveDM204 } from './dm204.solver';

export const DM204Module: ModuleDefinition = {
  id: 'dm-204',
  name: 'Bài 4: Các sơ đồ logic toán học (DM-204)',
  shortName: 'DM-204: Logic Toán học',
  description: 'Bộ cộng 1-bit, 2-bit, bộ trừ 1-bit dùng cổng logic và bộ cộng/trừ 4-bit 74LS83.',
  trainerType: 'digital',
  initialBoardState: DM204_INITIAL_STATE,
  internalGroundNodes: ['d4_1:GND', 'd4_2:GND', 'd4_3:GND'],
  experiments: DM204_EXPERIMENTS,
  solve: solveDM204,
  BoardComponent: DM204Board,
};
