import { NextRequest, NextResponse } from 'next/server'
import { analyticsCache, warmCache } from '@/lib/cache/analytics-cache'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    
    switch (action) {
      case 'stats':
        const stats = await analyticsCache.getStats()
        return NextResponse.json({
          success: true,
          stats,
          timestamp: new Date().toISOString()
        })
      
      case 'warm':
        await warmCache()
        return NextResponse.json({
          success: true,
          message: 'Cache warming initiated',
          timestamp: new Date().toISOString()
        })
      
      case 'clear':
        const target = searchParams.get('target')
        if (target && ['salesAnalysis', 'enhancedAnalysis', 'optimizedAnalysis', 'predictions', 'dataset'].includes(target)) {
          await analyticsCache.invalidate(target as any)
          return NextResponse.json({
            success: true,
            message: `Cleared cache for ${target}`,
            timestamp: new Date().toISOString()
          })
        } else {
          await analyticsCache.invalidateAll()
          return NextResponse.json({
            success: true,
            message: 'Cleared all cache',
            timestamp: new Date().toISOString()
          })
        }
      
      default:
        return NextResponse.json({
          success: true,
          message: 'Cache management API',
          actions: ['stats', 'warm', 'clear'],
          timestamp: new Date().toISOString()
        })
    }
  } catch (error) {
    console.error('Cache Management Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: `Cache management failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      },
      { status: 500 }
    )
  }
}
