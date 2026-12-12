import type { ModuleDefinition } from '../../types/lab';
import { AE102Board } from './AE102Board';
import { AE102_EXPERIMENTS, AE102_INITIAL_STATE, AE102_INTERNAL_GROUNDS } from './ae102.data';
import { solveAE102 } from './ae102.solver';

export const AE102Module: ModuleDefinition = {
  id: 'ae-102',
  name: 'AE-102: BJT & Khuếch đại',
  shortName: 'AE-102',
  description: 'Đặc tuyến I-V BJT NPN/PNP, Khuếch đại Emitter chung (CE), Collector chung (CC) & Base chung (CB).',
  trainerType: 'analog',
  initialBoardState: AE102_INITIAL_STATE,
  internalGroundNodes: AE102_INTERNAL_GROUNDS,
  experiments: AE102_EXPERIMENTS,
  solve: solveAE102,
  BoardComponent: AE102Board,
};
