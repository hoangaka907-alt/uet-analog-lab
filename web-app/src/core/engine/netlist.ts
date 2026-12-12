import type { NetlistResult, Wire } from '../../types/lab';

const TRAINER_GROUND_NODES = [
  'trainer:GND1',
  'trainer:GND2',
  'trainer:GND3',
  'trainer:GND4',
  'trainer:ADJ_GND',
  'trainer:AC_0V',
  'dtlab:GND1',
  'dtlab:GND2',
  'dtlab:GND3',
  'dtlab:GND4',
];

const POWER_RAILS: { id: string; label: string; group: string }[] = [
  { id: 'trainer:+12V', label: '+12V', group: 'POS12' },
  { id: 'trainer:-12V', label: '-12V', group: 'NEG12' },
  { id: 'trainer:+5V', label: '+5V', group: 'POS5' },
  { id: 'trainer:-5V', label: '-5V', group: 'NEG5' },
  { id: 'trainer:ADJ_POS', label: '0..+15V', group: 'ADJ_POS' },
  { id: 'trainer:ADJ_NEG', label: '0..-15V', group: 'ADJ_NEG' },
  { id: 'trainer:GND1', label: 'GND', group: 'GND' },
  { id: 'trainer:AC_9V_1', label: '9VAC(A)', group: 'AC1' },
  { id: 'trainer:AC_9V_2', label: '9VAC(B)', group: 'AC2' },
  { id: 'dtlab:+5V', label: 'DTLAB +5V', group: 'DTLAB_POS5' },
  { id: 'dtlab:+12V', label: 'DTLAB +12V', group: 'DTLAB_POS12' },
  { id: 'dtlab:-5V', label: 'DTLAB -5V', group: 'DTLAB_NEG5' },
];

export function buildNetlist(
  wires: Wire[],
  internalGroundNodes: string[],
  mainPower: boolean,
  extraTies: [string, string][] = []
): NetlistResult {
  const parent: Record<string, string> = {};

  const ensure = (x: string) => {
    if (!(x in parent)) parent[x] = x;
  };

  const find = (x: string): string => {
    ensure(x);
    if (parent[x] !== x) {
      parent[x] = find(parent[x]);
    }
    return parent[x];
  };

  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[rb] = ra;
    }
  };

  // All trainer ground jacks share common ground
  for (let i = 1; i < TRAINER_GROUND_NODES.length; i++) {
    union(TRAINER_GROUND_NODES[0], TRAINER_GROUND_NODES[i]);
  }

  // Board-internal ground jacks share common ground with each other
  // Note: they only tie to trainer:GND if a wire connects them OR we assume
  // scope/AFG BNC shields share earth GND when mainPower is on.
  for (let i = 1; i < internalGroundNodes.length; i++) {
    union(internalGroundNodes[0], internalGroundNodes[i]);
  }

  // Additional internal board ties (e.g. closed jumpers)
  for (const [a, b] of extraTies) {
    union(a, b);
  }

  // User wires
  for (const w of wires) {
    union(w.from, w.to);
  }

  const connected = (a: string, b: string) => find(a) === find(b);

  const getNetMembers = (id: string) => {
    const root = find(id);
    return Object.keys(parent).filter((k) => find(k) === root);
  };

  // Detect short circuits between distinct power rails
  let hasShort = false;
  let message = '';
  const shortedSet = new Set<string>();

  if (mainPower) {
    const railRoots = new Map<string, { id: string; label: string; group: string }[]>();
    for (const rail of POWER_RAILS) {
      const root = find(rail.id);
      const list = railRoots.get(root) ?? [];
      list.push(rail);
      railRoots.set(root, list);
    }

    for (const [, rails] of railRoots.entries()) {
      const distinctGroups = new Set(rails.map((r) => r.group));
      if (distinctGroups.size > 1) {
        hasShort = true;
        const labels = rails.map((r) => r.label).join(' ↔ ');
        message = `Cảnh báo ngắn mạch: Phát hiện nối trực tiếp ${labels}! Vui lòng kiểm tra lại dây nối.`;
        rails.forEach((r) => shortedSet.add(r.id));
      }
    }
  }

  return {
    parent,
    find,
    connected,
    getNetMembers,
    shortCircuit: {
      hasShort,
      message,
      shortedTerminals: Array.from(shortedSet),
    },
  };
}
