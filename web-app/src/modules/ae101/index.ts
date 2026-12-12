import type { ModuleDefinition } from '../../types/lab';
import { AE101Board } from './AE101Board';
import { AE101_EXPERIMENTS, AE101_INITIAL_STATE, AE101_INTERNAL_GROUNDS } from './ae101.data';
import { solveAE101 } from './ae101.solver';

export const AE101Module: ModuleDefinition = {
  id: 'ae-101',
  name: 'AE-101: Diode & Ứng dụng',
  shortName: 'AE-101',
  description: 'Đặc tuyến Diode Si/Ge/Zener/LED, Chỉnh lưu & Lọc RC, Quá độ, Hạn biên & Ghim áp.',
  trainerType: 'analog',
  initialBoardState: AE101_INITIAL_STATE,
  internalGroundNodes: AE101_INTERNAL_GROUNDS,
  experiments: AE101_EXPERIMENTS,
  solve: solveAE101,
  BoardComponent: AE101Board,
};
