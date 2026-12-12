import type { NetlistResult, NodeSignal } from '../types/lab';

export function readLogicBit(
  terminalId: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  defaultBit: 0 | 1 = 0
): 0 | 1 {
  const root = netlist.find(terminalId);
  for (const [id, v] of Object.entries(railVoltages)) {
    if (netlist.find(id) === root) {
      return v >= 2.2 ? 1 : 0;
    }
  }
  return defaultBit;
}

export function readDigitalOrAfgSignal(
  terminalId: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  afgSignals: Record<string, NodeSignal>
): NodeSignal | null {
  const root = netlist.find(terminalId);
  for (const [id, sig] of Object.entries(afgSignals)) {
    if (netlist.find(id) === root && (Math.abs(sig.dc) > 1e-6 || (sig.acPeak ?? 0) > 1e-6)) {
      return sig;
    }
  }
  for (const [id, v] of Object.entries(railVoltages)) {
    if (netlist.find(id) === root) {
      return { dc: v, acPeak: 0, waveform: () => v };
    }
  }
  return null;
}

export function bitToSignal(bit: 0 | 1): NodeSignal {
  const v = bit === 1 ? 5 : 0;
  return { dc: v, acPeak: 0, waveform: () => v };
}

export function isDigitalPowered(
  posPin: string,
  netlist: NetlistResult,
  railVoltages: Record<string, number>,
  mainPower: boolean
): boolean {
  if (!mainPower || netlist.shortCircuit.hasShort) return false;
  const root = netlist.find(posPin);
  for (const [id, v] of Object.entries(railVoltages)) {
    if (netlist.find(id) === root && v >= 4) return true;
  }
  return false;
}
