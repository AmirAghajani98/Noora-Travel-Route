import * as THREE from 'three';

export interface NodeIconHandle {
  readonly group: THREE.Group;
  /**
   * Deterministic per-frame update driven by activation [0..1], focusEmphasis [0..1],
   * elapsed seconds, and reducedMotion flag. Must allocate zero objects.
   */
  update(
    activation: number,
    focusEmphasis: number,
    elapsed: number,
    reducedMotion: boolean,
  ): void;
  /** Dispose icon-owned geometries and per-icon materials */
  dispose(): void;
}
