import * as core from '@actions/core'

import { Octokit } from '@octokit/core'
import { paginateGraphQL } from '@octokit/plugin-paginate-graphql'
import { FlatCache } from 'flat-cache'

import type { GitHubProject, GitHubProjectCard } from '../../types/index.js';
import { getCacheDirectory } from '../getCacheDirectory.js';

// Given a project number and organization, returns the GitHub project details
// This is neeeded to fetch Status, Team and Priority fields needed when attaching
// an issue to a project
export const getProjectCards = async ({
  githubToken,
  project,
  projectQuery,
  devCache = true
}: {
  githubToken: string;
  project: GitHubProject;
  projectQuery: string;
  devCache?: boolean;
}): Promise<GitHubProjectCard[]> => {
  const MyOctokit = Octokit.plugin(paginateGraphQL)
  const octokit = new MyOctokit({ auth: githubToken })

  let projectCards: GitHubProjectCard[] = []

  const dataCacheDir = await getCacheDirectory(
    'action-get-stale-issues-in-project-cache'
  )

  const cache = new FlatCache({
    cacheId: 'cache',
    cacheDir: dataCacheDir,
    ttl: 60 * 60 * 1000
  })
  await cache.load()

  const cacheData: GitHubProjectCard[] = await cache.getKey(`project-${project.id}-cards`) || []

  if (devCache === true && cacheData !== undefined && cacheData.length > 0) {
    core.info(`Issues were found in cache. Using cached data...`)
    projectCards = cacheData
  } else {
    core.info(`Fetching cards for project number: ${project.url}`)
    core.info(`Filtering project cards using query: ${projectQuery}`)

    const query = `
      query ProjectV2ItemStatusChangeHistory(
        $projectId: ID!, 
        $increment: Int = 30, 
        $cursor: String
        $projectQuery: String
      ) {
        node(id: $projectId) {
          ... on ProjectV2 {
            id
            items(first: $increment, after: $cursor query: $projectQuery) {
              totalCount
              nodes {
                id
                currentStatus: fieldValueByName(name: "Status") {
                  ... on ProjectV2ItemFieldSingleSelectValue {
                    id
                    name
                  }						
                }
                content {
                  ... on Issue {
                    id							
                    title
                    url
                    labels(first: 10) {
                      nodes {
                        name
                      }
                    }							
                    timelineItems (last: 20, itemTypes: [PROJECT_V2_ITEM_STATUS_CHANGED_EVENT] ) {
                      totalCount
                      nodes {
                        ... on ProjectV2ItemStatusChangedEvent {
                          __typename
                          id
                          createdAt
                          actor {
                            __typename
                            login
                          }
                          previousStatus
                          status
                        }
                      }
                    }
                  }
                }					
              }
              pageInfo {
                hasNextPage
                endCursor
              }              
            }
          }
        }
      }
    `;

    const response = await octokit.graphql.paginate(query, {
      projectId: project.id,
      increment: 30,
      projectQuery,
    });
    
    // Filtering out draft cards (i.e. cards not attached to an issue nor PR)
    projectCards = response.node.items.nodes.filter(
      (card: GitHubProjectCard) => 
      card.content !== null && 
      Object.keys(card.content).length > 0
    )

    await cache.setKey(`project-${project.id}-cards`, projectCards)
    await cache.save()
  }

  core.info(`Total cards in project ${project.url}: ${projectCards.length}`)

  return projectCards
};
