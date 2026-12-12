import type { ModuleDefinition } from '../../types/lab';
import { AE105Board } from './AE105Board';
import { AE105_EXPERIMENTS, AE105_INITIAL_STATE } from './ae105.data';
import { solveAE105 } from './ae105.solver';

export const AE105Module: ModuleDefinition = {
  id: 'ae-105',
  name: 'Thực nghiệm 5: Bộ khuếch đại thuật toán 1 (AE-105)',
  shortName: 'AE-105: Op-Amp 1',
  description: 'Khảo sát thông số LM741, mạch khuếch đại đảo/không đảo, tổng & hiệu.',
  trainerType: 'analog',
  initialBoardState: AE105_INITIAL_STATE,
  internalGroundNodes: [
    'a5_1:K',
    'a5_1:L',
    'a5_2:GND1',
    'a5_2:GND2',
    'a5_3:GND1',
    'a5_3:GND2',
  ],
  experiments: AE105_EXPERIMENTS,
  solve: solveAE105,
  BoardComponent: AE105Board,
};
