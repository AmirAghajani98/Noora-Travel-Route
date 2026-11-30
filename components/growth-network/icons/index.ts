import type { GrowthNodeId } from '../config/growth-nodes';
import type { GrowthMaterialLibrary } from '../materials';
import { createConnectionIcon } from './ConnectionIcon';
import { createConversionIcon } from './ConversionIcon';
import { createExpansionIcon } from './ExpansionIcon';
import { createFoundationIcon } from './FoundationIcon';
import { createIntelligenceIcon } from './IntelligenceIcon';
import { createOptimizationIcon } from './OptimizationIcon';
import { createPresenceIcon } from './PresenceIcon';
import type { NodeIconHandle } from './types';

export type { NodeIconHandle };

export function createNodeIcon(
  id: GrowthNodeId,
  materials: GrowthMaterialLibrary,
): NodeIconHandle {
  switch (id) {
    case 'foundation':
      return createFoundationIcon(materials);
    case 'presence':
      return createPresenceIcon(materials);
    case 'connection':
      return createConnectionIcon(materials);
    case 'conversion':
      return createConversionIcon(materials);
    case 'optimization':
      return createOptimizationIcon(materials);
    case 'expansion':
      return createExpansionIcon(materials);
    case 'intelligence':
      return createIntelligenceIcon(materials);
  }
}
