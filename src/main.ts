import * as core from '@actions/core'
import { wait } from './wait.js'
import { getConnectedUser } from './utils/github/getConnectedUser.js'
import { get } from 'http'
import { getProjectByNumber } from './utils/github/getProjectByNumber.js'
import { getProjectCards } from './utils/github/getProjectCards.js'
import { getDaysInStatus } from './utils/getDaysInStatus.js'
import { displayCardsSummary } from './utils/displayCardsSummary.js'
import { saveCardsSnapshot } from './utils/saveCardsSnapshot.js'
/**
 * The main function for the action.
 *
 * @returns Resolves when the action is complete.
 */
export async function run(): Promise<void> {
  try {

    const inputGithubToken = core.getInput('github_token')
    const inputGithubProjectNumber = parseInt(core.getInput('github_project_number'), 10)
    const inputGithubOrg = core.getInput('github_org')
    const inputProjectQuery = core.getInput('project_query')
    
    // Simple API call to ensure the provided token is valid and display the associated username
    await getConnectedUser({githubToken: inputGithubToken})

    const githubProject = await getProjectByNumber({
      githubToken: inputGithubToken,
      projectNumber: inputGithubProjectNumber,
      projectOrg: inputGithubOrg
    })

    const projectCards = await getProjectCards({
      githubToken: inputGithubToken,
      project: githubProject,
      projectQuery: inputProjectQuery
    })

    core.info(`Total cards in project ${githubProject.url} matching query "${inputProjectQuery}": ${projectCards.length}`)

    const cardsWithDaysInStatus = await getDaysInStatus(projectCards)

    // Display a summary table of all cards with their current stale status and days in that status
    await displayCardsSummary(cardsWithDaysInStatus)

    const snapshot = await saveCardsSnapshot({ cards: cardsWithDaysInStatus })
    core.setOutput('cards_json_path', snapshot.filePath)
    core.setOutput('cards_json_artifact', snapshot.artifactName)

  } catch (error) {
    // Fail the workflow run if an error occurs
    if (error instanceof Error) core.setFailed(error.message)
  }
}
