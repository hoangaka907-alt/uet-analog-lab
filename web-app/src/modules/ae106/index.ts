import type { ModuleDefinition } from '../../types/lab';
import { AE106Board } from './AE106Board';
import { AE106_EXPERIMENTS, AE106_INITIAL_STATE } from './ae106.data';
import { solveAE106 } from './ae106.solver';

export const AE106Module: ModuleDefinition = {
  id: 'ae-106',
  name: 'Thực nghiệm 6: Bộ khuếch đại thuật toán 2 (AE-106)',
  shortName: 'AE-106: Op-Amp 2',
  description: 'Tích phân, vi phân, biến đổi lôgarit/hàm mũ, bộ so sánh và Trigger Schmitt.',
  trainerType: 'analog',
  initialBoardState: AE106_INITIAL_STATE,
  internalGroundNodes: ['a6_1:GND', 'a6_2:GND', 'a6_3:GND', 'a6_4:GND'],
  experiments: AE106_EXPERIMENTS,
  solve: solveAE106,
  BoardComponent: AE106Board,
};
