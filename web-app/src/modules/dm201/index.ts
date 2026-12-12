import type { ModuleDefinition } from '../../types/lab';
import { DM201Board } from './DM201Board';
import { DM201_EXPERIMENTS, DM201_INITIAL_STATE, DM201_INTERNAL_GROUNDS } from './dm201.data';
import { solveDM201 } from './dm201.solver';

export const DM201Module: ModuleDefinition = {
  id: 'dm-201',
  name: 'DM-201: Cổng Logic (1)',
  shortName: 'DM-201',
  description: 'Cổng logic cơ bản TTL/OC, Phân loại DL/RTL/DTL/TTL, Cổng CMOS CD4011 & Chuyển đổi mức TTL↔CMOS.',
  trainerType: 'digital',
  initialBoardState: DM201_INITIAL_STATE,
  internalGroundNodes: DM201_INTERNAL_GROUNDS,
  experiments: DM201_EXPERIMENTS,
  solve: solveDM201,
  BoardComponent: DM201Board,
};
