export interface ChangelogData {
  entries: ChangelogEntry[]
  updatedAt?: string
}

export interface ChangelogEntry {
  changelogEntry: string
  description?: string // Optional, the description provide spaces to add additional details about the changelog entry
  category: string
  type: string
  status: string
  ignored?: boolean
  filterRule: string // The rule that resulted in this entry being categorized this way
  commits: ChangelogEntryCommit[]
}

export interface ChangelogEntryCommit {
  oid: string
  messageHeadline: string
  committedDate: string
  url: string
  repository: string
  author: string | undefined | null
  associatedPullRequests: PullRequest[]
}

export interface PullRequest {
  id: string
  number: number
  title: string
  url: string
  labels: string[]
  milestone?: {
    title: string
    state: string
  } | null
  closingIssuesReferences: Issue[]
}

export interface Issue {
  id: string
  number: number
  title: string
  url: string
  state: string
  labels: string[]
  changelogEntries?: ChangelogEntry[]
  milestone?: {
    title: string
    state: string
  } | null
}
