import type { GitHubProjectCard, GitHubContentTimelineItem } from '../types/index.js';

export const getDaysInStatus = async (cards: GitHubProjectCard[]): Promise<GitHubProjectCard[]> => {

  const updatedCards = cards.map((card) => {
    if (!card.content) {
      return {
        ...card,
        daysInCurrentStatus: 0
      }
    }

    if (!('timelineItems' in card.content)) {
      return {
        ...card,
        daysInCurrentStatus: 0
      }
    }


    // Start by filtering out the timeline to only return events matching the current card status
    // If current status is null, then we want to match timeline items for which the status is empty
    const statusHistory = (card.content.timelineItems as { nodes: GitHubContentTimelineItem[] }).nodes.filter(
      (item: GitHubContentTimelineItem) => {
      if (item.__typename !== 'ProjectV2ItemStatusChangedEvent') {
        return false
      }
      
      // If currentStatus is null, match items with empty status
      if (card.currentStatus === null) {
        return item.status === ''
      }
      
      // Otherwise, match items with the current status name
      return item.status === card.currentStatus.name
      }
    )

    // Sort the filtered timeline items by creation date to find the most recent status change
    const sortedStatusHistory = statusHistory.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())


    const lastStatusChange = sortedStatusHistory[0]
    const lastStatusChangeDate = new Date(lastStatusChange.createdAt)
    const now = new Date()
    const timeInCurrentStatus = now.getTime() - lastStatusChangeDate.getTime()
    const daysInCurrentStatus = Math.floor(timeInCurrentStatus / (1000 * 60 * 60 * 24))


    return {
      ...card,
      stale: {
        daysInCurrentStatus,
        lastStatusChangeDate: lastStatusChange.createdAt,
      }
    }
  })

  return updatedCards.sort((a, b) => {
    const aDays = a.stale?.daysInCurrentStatus ?? a.daysInCurrentStatus ?? 0
    const bDays = b.stale?.daysInCurrentStatus ?? b.daysInCurrentStatus ?? 0
    return aDays - bDays
  })
}
