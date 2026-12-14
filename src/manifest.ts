/**
 * Package manifest and upstream provenance record for `g25-ancestry-engine`.
 */

export interface G25EngineManifest {
  readonly packageName: string;
  readonly version: string;
  readonly mode: 'embedded-module' | 'external-package';
  readonly targetRepositorySlug: string;
  readonly targetRepositoryUrl: string;
  readonly liveWorkbenchUrl: string;
  readonly executionModel: '100-percent-client-side-pure-typescript';
  readonly upstreamReference: {
    readonly repositoryName: string;
    readonly repositoryUrl: string;
    readonly commitSha: string;
    readonly commitDate: string;
    readonly companionInspirationUrl: string;
    readonly coordinateSystem: string;
    readonly rebuildStatement: string;
  };
}

export const G25_ENGINE_MANIFEST: G25EngineManifest = {
  packageName: 'g25-ancestry-engine',
  version: '1.2.0',
  mode: 'external-package',
  targetRepositorySlug: 'CameronImmesoete/g25-ancestry-engine',
  targetRepositoryUrl: 'https://github.com/CameronImmesoete/g25-ancestry-engine',
  liveWorkbenchUrl: 'https://immesoete.cam/tools/g25/',
  executionModel: '100-percent-client-side-pure-typescript',
  upstreamReference: {
    repositoryName: 'MAKEDONAS/MAKEDONAS-G25',
    repositoryUrl: 'https://codeberg.org/MAKEDONAS/MAKEDONAS-G25',
    commitSha: '4ff94ca6953b30257429405c1f1313372b09ad43',
    commitDate: '2026-12-08',
    companionInspirationUrl: 'https://xorpde.github.io/',
    coordinateSystem: 'Global25 (Eurogenes / Davidski) scaled 25-component PCA coordinates',
    rebuildStatement:
      'All algorithms (parser, deterministic simplex solver, ghost subtraction, Jacobi PCA, and Ordinary Kriging contour renderer) are written from scratch in pure TypeScript with zero copied code and zero server-side execution.',
  },
} as const;
