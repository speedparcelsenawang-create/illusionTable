import { useState, useEffect } from "react"
import {
  Search,
  Download,
  ChevronUp,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
} from "@/components/ui/card"

interface LocationRow {
  id: string
  tableId: string
  tableName: string
  [key: string]: any
}

export function ViewAllLocations() {
  const [searchQuery, setSearchQuery] = useState("")
  const [rows, setRows] = useState<LocationRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<string>("tableName")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")

  useEffect(() => {
    fetchAllLocations()
  }, [])

  const fetchAllLocations = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch all tables from both regions
      const selangorResponse = await fetch(`/api/tables?region=selangor`)
      const klResponse = await fetch(`/api/tables?region=kl`)
      
      if (!selangorResponse.ok || !klResponse.ok) {
        throw new Error('Failed to fetch tables')
      }

      const selangorTables = await selangorResponse.json()
      const klTables = await klResponse.json()
      const allTables = [...selangorTables, ...klTables]

      // Fetch all rows from all tables
      const allRows: LocationRow[] = []
      
      for (const table of allTables) {
        try {
          const rowsResponse = await fetch(`/api/tables/${table.id}/rows`)
          if (rowsResponse.ok) {
            const tableRows = await rowsResponse.json()
            const rowsWithTableInfo = tableRows.map((row: any) => ({
              ...row,
              tableId: table.id,
              tableName: table.name,
            }))
            allRows.push(...rowsWithTableInfo)
          }
        } catch (err) {
          console.error(`Failed to fetch rows for table ${table.id}:`, err)
        }
      }

      setRows(allRows)
    } catch (error) {
      console.error('Failed to fetch locations:', error)
      setError('Failed to load locations')
    } finally {
      setLoading(false)
    }
  }

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(column)
      setSortOrder("asc")
    }
  }

  const filteredAndSortedRows = rows
    .filter((row) => {
      const searchLower = searchQuery.toLowerCase()
      return Object.values(row).some((value) =>
        String(value).toLowerCase().includes(searchLower)
      )
    })
    .sort((a, b) => {
      const aVal = a[sortBy] || ""
      const bVal = b[sortBy] || ""
      
      if (sortOrder === "asc") {
        return String(aVal).localeCompare(String(bVal))
      } else {
        return String(bVal).localeCompare(String(aVal))
      }
    })

  // Get column names from rows (excluding id, tableId)
  const columns = rows.length > 0
    ? Object.keys(rows[0]).filter(
        (key) => !["id", "tableId"].includes(key)
      )
    : []

  const handleExport = () => {
    const csv = [
      columns.join(","),
      ...filteredAndSortedRows.map((row) =>
        columns.map((col) => `"${row[col] || ""}"`).join(",")
      ),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `all-locations-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading all locations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Locations</h1>
          <p className="text-muted-foreground mt-2">
            Consolidated view of all locations from all tables
          </p>
        </div>

        {/* Search and Controls */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={filteredAndSortedRows.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
      </div>

      {/* Results Info */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filteredAndSortedRows.length} of {rows.length} locations
        </span>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {columns.map((column) => (
                    <TableHead
                      key={column}
                      onClick={() => handleSort(column)}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span>{column}</span>
                        {sortBy === column && (
                          <span>
                            {sortOrder === "asc" ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </span>
                        )}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedRows.length > 0 ? (
                  filteredAndSortedRows.map((row, idx) => (
                    <TableRow key={`${row.id}-${idx}`}>
                      {columns.map((column) => (
                        <TableCell key={`${row.id}-${column}`}>
                          <div className="text-sm">
                            {column === "tableName" ? (
                              <span className="inline-block px-2 py-1 rounded-md bg-primary/10 text-primary font-medium text-xs">
                                {row[column]}
                              </span>
                            ) : (
                              row[column]
                            )}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="text-center py-8">
                      <p className="text-muted-foreground">
                        {searchQuery
                          ? "No locations found matching your search"
                          : "No locations available"}
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
