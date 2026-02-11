export interface ConfigChangesType {
  type: string
  emoji: string
  prefixes: string[]
  replacePrefixWith: string
  sortOrder: number
}

export interface ConfigChangesCategory {
  category: string
  sectionTitle: string
  sectionDescription?: string
  default?: boolean
  sortOrder: number
  filterOrder: number
  ignored?: boolean
  matchCommitMessages?: {
    text?: string
    partialMatch?: boolean
    regex?: string
    flags?: string
  }[]
  matchPrLabels: string[]
}

export interface ConfigUrlReplace {
  from: string
  to: string
}

export interface ConfigRepository {
  repo: string
  section: string
  defaultBranch: string
  startText: string | null
  endText: string | null
  isPrivate: boolean
}

export interface Config {
  misc: {
    noChangelogLabel: string
    breakingChangeType: string
    ignoredCategory: string
  }
  types: ConfigChangesType[]
  categories: ConfigChangesCategory[]
  repositories: ConfigRepository[]
  urlReplace: ConfigUrlReplace[]
}
