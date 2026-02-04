import { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

interface TableDetailProps {
  tableId: string
}

interface TableData {
  id: string
  name: string
  // tambahkan field lain sesuai kebutuhan
}

export function TableDetail({ tableId }: TableDetailProps) {
  const [data, setData] = useState<TableData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch(`/api/tables/${tableId}`)
        if (!res.ok) throw new Error("Failed to fetch table detail")
        const json = await res.json()
        setData(json)
      } catch (err) {
        setError("Failed to fetch table detail")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [tableId])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Table Detail</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : data ? (
          <div>
            <div>ID: {data.id}</div>
            <div>Name: {data.name}</div>
            {/* tampilkan field lain sesuai kebutuhan */}
          </div>
        ) : (
          <div>No data found.</div>
        )}
      </CardContent>
    </Card>
  )
}
