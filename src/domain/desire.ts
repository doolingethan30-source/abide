import { DESIRE_SECTIONS, DesirePath, DesireSection } from '@/content/desireGuide';
import type { RelationshipStage } from './relationship';

/** The path she starts on: married women see the marriage pages, everyone else the waiting pages. She can switch. */
export function defaultDesirePath(stage: RelationshipStage | null | undefined): DesirePath {
  return stage === 'married' ? 'married' : 'unmarried';
}

/** The sections for her path, in reading order. Dating and engaged pages show only when she has said so. */
export function desireSectionsFor(path: DesirePath, stage: RelationshipStage | null | undefined): DesireSection[] {
  const inRelationship = stage === 'dating' || stage === 'engaged';
  return DESIRE_SECTIONS.filter((s) => (!s.paths || s.paths.includes(path)) && (!s.relationship || inRelationship));
}
