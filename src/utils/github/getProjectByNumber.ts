import * as core from '@actions/core'
import * as github from '@actions/github'

import type { GitHubProject } from '../../types/index.js';

// Given a project number and organization, returns the GitHub project details
// This is neeeded to fetch Status, Team and Priority fields needed when attaching
// an issue to a project
export const getProjectByNumber = async ({
  githubToken,
  projectNumber,
  projectOrg,
}: {
  githubToken: string;
  projectNumber: number;
  projectOrg: string;
}): Promise<GitHubProject> => {
    const octokit = github.getOctokit(githubToken)
  core.info(`Fetching project data for project number: ${projectNumber} in org: ${projectOrg}`)

  const query = `
    query ($projectNumber: Int!, $projectOrg: String!) {
      organization(login: $projectOrg) {
        projectV2(number: $projectNumber) {
          id
          title
          url
          number
        }
      }
    }
  `;

  const response = await octokit.graphql(query, {
    projectNumber,
    projectOrg,
  });
  
  core.info(`Project data fetched successfully: ${JSON.stringify(response.organization.projectV2, null, 2)}`);

  return response.organization.projectV2;
};
