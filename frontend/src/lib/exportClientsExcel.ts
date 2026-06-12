import {
  clientSalesTotal,
  formatClientCreatedDate,
  type BusinessClient,
} from '../data/business'

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

export function downloadClientsAsExcel(clients: BusinessClient[]): void {
  const headers = ['Client name', 'Email', 'Mobile number', 'Reviews', 'Sales', 'Created at']
  const rows = clients.map((client) => [
    client.name,
    client.email,
    client.phone,
    '',
    String(clientSalesTotal(client)),
    formatClientCreatedDate(client.createdAt),
  ])

  const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n')
  const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `clients-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
