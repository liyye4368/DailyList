export interface CountdownResult {
  text: string
  urgent: boolean
}

export function computeCountdown(endDate?: string, endTime?: string, completed?: boolean): CountdownResult | null {
  if (completed || !endDate) return null
  const parts = endDate.split('-').map(Number)
  if (parts.length !== 3) return null
  const h = endTime ? Number(endTime.split(':')[0]) : 23
  const m = endTime ? Number(endTime.split(':')[1]) : 59
  const deadline = new Date(parts[0], parts[1] - 1, parts[2], h, m, 0, 0).getTime()
  const diff = deadline - Date.now()
  if (diff < 0) return { text: '已逾期', urgent: true }
  const hrs = Math.floor(diff / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  if (hrs >= 24) {
    const d = Math.floor(hrs / 24)
    return { text: `剩余 ${d} 天 ${hrs % 24} 小时`, urgent: false }
  }
  return { text: `剩余 ${hrs}h ${mins}m`, urgent: hrs < 4 }
}
