import type { ModuleDefinition } from '../../types/lab';
import { AE104Board } from './AE104Board';
import { AE104_EXPERIMENTS, AE104_INITIAL_STATE, AE104_INTERNAL_GROUNDS } from './ae104.data';
import { solveAE104 } from './ae104.solver';

export const AE104Module: ModuleDefinition = {
  id: 'ae-104',
  name: 'AE-104: Transistor trường FET',
  shortName: 'AE-104',
  description: 'Khuếch đại JFET nguồn chung, Khóa chuyển mạch nối tiếp/song song & Khuếch đại MOSFET CS/CD/CG.',
  trainerType: 'analog',
  initialBoardState: AE104_INITIAL_STATE,
  internalGroundNodes: AE104_INTERNAL_GROUNDS,
  experiments: AE104_EXPERIMENTS,
  solve: solveAE104,
  BoardComponent: AE104Board,
};
