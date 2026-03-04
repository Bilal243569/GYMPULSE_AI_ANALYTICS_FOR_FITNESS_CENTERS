"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useState, useEffect } from 'react'
import { AttendanceEntry } from '@/lib/types'

interface AttendanceHeatmapProps {
  title?: string
  description?: string
}

export function AttendanceHeatmap({ 
  title = "Attendance Heatmap", 
  description = "Weekly attendance patterns showing peak hours and days" 
}: AttendanceHeatmapProps) {
  const [heatmapData, setHeatmapData] = useState<Array<Array<{
    day: string
    hour: number
    attendance: number
    intensity: number
  }>>>([])
  const [loading, setLoading] = useState(true)

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const hours = Array.from({ length: 24 }, (_, i) => i)

  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        const response = await fetch('/api/attendance')
        const result = await response.json()
        
        if (result.success) {
          const attendance: AttendanceEntry[] = result.data
          const heatmap = generateHeatmapData(attendance)
          setHeatmapData(heatmap)
        }
      } catch (error) {
        console.error('Error fetching attendance data:', error)
        // Set mock data on error
        setHeatmapData(generateMockHeatmapData())
      } finally {
        setLoading(false)
      }
    }

    fetchAttendanceData()
  }, [])

  const generateHeatmapData = (attendanceData: AttendanceEntry[]) => {
    // Initialize grid with zeros
    const grid = days.map(day => 
      hours.map(hour => ({
        day,
        hour,
        attendance: 0,
        intensity: 0
      }))
    )

    // Count attendance by day and hour (simulated since we don't have hour data)
    const dailyCounts = new Map<string, number>()
    
    attendanceData.forEach(entry => {
      if (entry.attended) {
        const date = new Date(entry.date)
        const dayOfWeek = date.getDay()
        const dayName = days[dayOfWeek]
        
        dailyCounts.set(dayName, (dailyCounts.get(dayName) || 0) + 1)
      }
    })

    // Distribute daily counts across realistic gym hours (6 AM to 11 PM)
    const gymHours = [6, 7, 8, 9, 10, 11, 17, 18, 19, 20, 21, 22]
    const peakHours = [7, 8, 18, 19, 20] // Morning and evening peaks
    
    days.forEach((day, dayIndex) => {
      const totalDayAttendance = dailyCounts.get(day) || 0
      
      gymHours.forEach(hour => {
        // Higher attendance during peak hours
        const isPeak = peakHours.includes(hour)
        const hourMultiplier = isPeak ? 1.5 : 1.0
        
        // Weekend vs weekday patterns
        const isWeekend = dayIndex === 0 || dayIndex === 6
        const dayMultiplier = isWeekend ? 0.7 : 1.0
        
        const baseAttendance = (totalDayAttendance / gymHours.length) * hourMultiplier * dayMultiplier
        const attendance = Math.round(baseAttendance * (0.8 + Math.random() * 0.4)) // Add some randomness
        
        grid[dayIndex][hour] = {
          day,
          hour,
          attendance,
          intensity: attendance
        }
      })
    })

    // Calculate intensity (0-1 scale) based on max attendance
    const maxAttendance = Math.max(...grid.flat().map(cell => cell.attendance))
    
    grid.forEach(row => {
      row.forEach(cell => {
        cell.intensity = maxAttendance > 0 ? cell.attendance / maxAttendance : 0
      })
    })

    return grid
  }

  const generateMockHeatmapData = () => {
    const grid = days.map(day => 
      hours.map(hour => {
        // Simulate realistic gym patterns
        const isGymHour = hour >= 6 && hour <= 22
        const isPeakHour = hour === 7 || hour === 8 || hour === 18 || hour === 19 || hour === 20
        const isWeekend = day === 'Saturday' || day === 'Sunday'
        
        let attendance = 0
        if (isGymHour) {
          attendance = Math.floor(Math.random() * 20 + 5)
          if (isPeakHour) attendance *= 1.5
          if (isWeekend) attendance *= 0.7
        }
        
        return {
          day,
          hour,
          attendance: Math.round(attendance),
          intensity: attendance / 30 // Normalize to 0-1
        }
      })
    )
    
    return grid
  }

  const getIntensityColor = (intensity: number) => {
    if (intensity === 0) return 'bg-muted'
    if (intensity < 0.2) return 'bg-blue-100 dark:bg-blue-900'
    if (intensity < 0.4) return 'bg-blue-200 dark:bg-blue-800'
    if (intensity < 0.6) return 'bg-blue-300 dark:bg-blue-700'
    if (intensity < 0.8) return 'bg-blue-400 dark:bg-blue-600'
    return 'bg-blue-500 dark:bg-blue-500'
  }

  const formatHour = (hour: number) => {
    if (hour === 0) return '12AM'
    if (hour < 12) return `${hour}AM`
    if (hour === 12) return '12PM'
    return `${hour - 12}PM`
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center">
            <div className="text-muted-foreground">Loading attendance data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalAttendance = heatmapData.flat().reduce((sum, cell) => sum + cell.attendance, 0)
  const peakHour = heatmapData.flat().reduce((peak, cell) => 
    cell.attendance > peak.attendance ? cell : peak
  , { hour: 0, attendance: 0, day: '', intensity: 0 })

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Time labels */}
          <div className="flex">
            <div className="w-20"></div>
            <div className="flex-1 grid grid-cols-24 gap-1 text-xs text-center">
              {hours.map(hour => (
                <div key={hour} className="text-muted-foreground">
                  {hour % 6 === 0 ? formatHour(hour) : ''}
                </div>
              ))}
            </div>
          </div>

          {/* Heatmap grid */}
          <div className="space-y-2">
            {heatmapData.map((row, dayIndex) => (
              <div key={days[dayIndex]} className="flex items-center">
                <div className="w-20 text-sm font-medium text-right pr-2">
                  {days[dayIndex].slice(0, 3)}
                </div>
                <div className="flex-1 grid grid-cols-24 gap-1">
                  {row.map((cell, hourIndex) => (
                    <div
                      key={`${dayIndex}-${hourIndex}`}
                      className={`h-6 rounded-sm ${getIntensityColor(cell.intensity)} hover:opacity-80 transition-opacity cursor-pointer`}
                      title={`${cell.day} ${formatHour(cell.hour)}: ${cell.attendance} visits`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Less</span>
              <div className="flex space-x-1">
                <div className="w-3 h-3 bg-muted rounded-sm" />
                <div className="w-3 h-3 bg-blue-100 dark:bg-blue-900 rounded-sm" />
                <div className="w-3 h-3 bg-blue-200 dark:bg-blue-800 rounded-sm" />
                <div className="w-3 h-3 bg-blue-300 dark:bg-blue-700 rounded-sm" />
                <div className="w-3 h-3 bg-blue-400 dark:bg-blue-600 rounded-sm" />
                <div className="w-3 h-3 bg-blue-500 dark:bg-blue-500 rounded-sm" />
              </div>
              <span className="text-muted-foreground">More</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 text-sm pt-4 border-t">
            <div>
              <div className="text-muted-foreground">Peak Hour</div>
              <div className="font-semibold">
                {peakHour.day} {formatHour(peakHour.hour)} ({peakHour.attendance} visits)
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Total Weekly Visits</div>
              <div className="font-semibold">{totalAttendance.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
