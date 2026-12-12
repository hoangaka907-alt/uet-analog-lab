import type { ModuleDefinition } from '../types/lab';
import { AE101Module } from './ae101';
import { AE102Module } from './ae102';
import { AE104Module } from './ae104';
import { AE105Module } from './ae105';
import { AE106Module } from './ae106';
import { DM201Module } from './dm201';
import { DM203Module } from './dm203';
import { DM204Module } from './dm204';
import { DM205Module } from './dm205';
import { DM206Module } from './dm206';

export const DEFAULT_MODULE_ID = AE101Module.id;

export const MODULES_LIST: ModuleDefinition[] = [
  AE101Module,
  AE102Module,
  AE104Module,
  AE105Module,
  AE106Module,
  DM201Module,
  DM203Module,
  DM204Module,
  DM205Module,
  DM206Module,
];

export function getModuleById(id: string): ModuleDefinition {
  return MODULES_LIST.find((m) => m.id === id) ?? AE101Module;
}
