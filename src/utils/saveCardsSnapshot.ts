import { promises as fs } from 'node:fs'
import * as path from 'node:path'

import * as core from '@actions/core'
import { DefaultArtifactClient } from '@actions/artifact'
import type { ArtifactClient } from '@actions/artifact'

import { getCacheDirectory } from './getCacheDirectory.js'
import type { GitHubProjectCard } from '../types/index.js'

interface SaveCardsSnapshotOptions {
  cards: GitHubProjectCard[]
  filename?: string
  artifactName?: string
}

interface SaveCardsSnapshotResult {
  filePath: string
  artifactName: string
}

const DEFAULT_FILENAME = 'cards-with-days-in-status.json'
const DEFAULT_ARTIFACT_NAME = 'cards-with-days-in-status'
const CACHE_FOLDER_NAME = 'actions-stale-cards'

export const saveCardsSnapshot = async ({
  cards,
  filename = DEFAULT_FILENAME,
  artifactName = DEFAULT_ARTIFACT_NAME
}: SaveCardsSnapshotOptions): Promise<SaveCardsSnapshotResult> => {
  const cacheDirectory = await getCacheDirectory(CACHE_FOLDER_NAME)
  const snapshotPath = path.join(cacheDirectory, filename)

  await fs.writeFile(snapshotPath, JSON.stringify(cards, null, 2), 'utf-8')
  core.info(`Cards snapshot written to ${snapshotPath}`)

  const artifactClient = new DefaultArtifactClient()
  const uploadResponse = await artifactClient.uploadArtifact(
    artifactName,
    [snapshotPath],
    cacheDirectory
  )

  const uploadedSize = uploadResponse.size ?? 0
  core.info(
    `Uploaded cards snapshot artifact "${artifactName}" (${uploadedSize} bytes)`
  )

  return {
    filePath: snapshotPath,
    artifactName
  }
}

export default saveCardsSnapshot
