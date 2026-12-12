import type { ModuleDefinition } from '../../types/lab';
import { DM205Board } from './DM205Board';
import { DM205_EXPERIMENTS, DM205_INITIAL_STATE } from './dm205.data';
import { solveDM205 } from './dm205.solver';

export const DM205Module: ModuleDefinition = {
  id: 'dm-205',
  name: 'Bài 5: Các bộ hợp kênh và phân kênh (DM-205)',
  shortName: 'DM-205: MUX & DMUX',
  description: 'Bộ hợp kênh 2:1, 4-bit 74LS157, 8:1 74LS251, phân kênh 1:2, 74LS155 và CD4051.',
  trainerType: 'digital',
  initialBoardState: DM205_INITIAL_STATE,
  internalGroundNodes: ['d5_1:GND', 'd5_2:GND', 'd5_3:GND'],
  experiments: DM205_EXPERIMENTS,
  solve: solveDM205,
  BoardComponent: DM205Board,
};
