import type { ModuleDefinition } from '../../types/lab';
import { DM203Board } from './DM203Board';
import { DM203_EXPERIMENTS, DM203_INITIAL_STATE, DM203_INTERNAL_GROUNDS } from './dm203.data';
import { onDM203Pulse, solveDM203 } from './dm203.solver';

export const DM203Module: ModuleDefinition = {
  id: 'dm-203',
  name: 'DM-203: Giải mã & Mã hóa',
  shortName: 'DM-203',
  description: 'Giải mã 2→4, 3→8 (74LS138), BCD→LED 7 đoạn (74LS47), Bộ đếm 2 chữ số (74LS90) & Mã hóa ưu tiên 74LS148.',
  trainerType: 'digital',
  initialBoardState: DM203_INITIAL_STATE,
  internalGroundNodes: DM203_INTERNAL_GROUNDS,
  experiments: DM203_EXPERIMENTS,
  solve: solveDM203,
  onDigitalPulse: onDM203Pulse,
  BoardComponent: DM203Board,
};
