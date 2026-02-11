import * as core from '@actions/core'

export const displayCardsSummary = async (cards: any[]) => {
  core.startGroup('Cards Status Summary')
  
  // Build markdown table using core.summary
  core.summary.addHeading('Cards Status Summary', 3)
  
  core.summary.addTable([
    [
      { data: 'Card ID', header: true },
      { data: 'URL', header: true },
      { data: 'Current Status', header: true },
      { data: 'Status Change Date', header: true },
      { data: 'Days in Status', header: true }
    ],
    ...cards.map(card => {
      const contentUrl = 'url' in card.content ? card.content.url : 'N/A'
      return [
        card.id,
        contentUrl,
        card.currentStatus ? card.currentStatus.name : 'null',
        card.stale?.lastStatusChangeDate || 'N/A',
        (card.stale?.daysInCurrentStatus?.toString() || '0')
      ]
    })
  ])
  
  // Only write the summary if running inside GitHub Actions
  if (process.env.GITHUB_ACTIONS === 'true') {
    core.info('Generating a summary table for all cards statuses')
    await core.summary.write()
  } else {
    for (const card of cards) {
      core.info(`Card ID: ${card.id} | URL: ${'url' in card.content ? card.content.url : 'N/A'} | Current Status: ${card.currentStatus ? card.currentStatus.name : 'null'} | Status Change Date: ${card.stale?.lastStatusChangeDate || 'N/A'} | Days in Status: ${card.stale?.daysInCurrentStatus || '0'}`)  
    } 
  }
  
  core.endGroup()  
}