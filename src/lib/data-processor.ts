import Papa from 'papaparse';
import { SalesRecord, Member, AttendanceEntry } from './types';

/**
 * Data processing utilities for converting gym dataset to application format
 */

// Add simple in-memory cache
let dataCache: {
  sales: SalesRecord[];
  members: Member[];
  attendance: AttendanceEntry[];
  timestamp: number;
} | null = null;

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function processGymDataset(csvData: string): {
  sales: SalesRecord[];
  members: Member[];
  attendance: AttendanceEntry[];
} {
  // Check cache first
  if (dataCache && (Date.now() - dataCache.timestamp) < CACHE_DURATION) {
    return { 
      sales: dataCache.sales, 
      members: dataCache.members, 
      attendance: dataCache.attendance 
    };
  }

  const parsed = Papa.parse(csvData, { header: true, skipEmptyLines: true });
  const rawData = parsed.data as any[];
  
  // Limit processing for better performance - process only recent data
  const recentData = rawData.slice(-5000); // Process last 5000 records for better performance
  
  const sales: SalesRecord[] = [];
  const membersMap = new Map<string, Member>();
  const attendance: AttendanceEntry[] = [];
  
  recentData.forEach((row, index) => {
    try {
      // Process sales data
      const salesRecord = processSalesRecord(row, index);
      if (salesRecord) {
        sales.push(salesRecord);
        
        // Extract member information
        const member = extractMemberFromSales(salesRecord);
        if (member) {
          const existingMember = membersMap.get(member.id);
          if (existingMember) {
            // Update existing member
            existingMember.totalSpent += salesRecord.totalAmount;
            if (new Date(salesRecord.date) > new Date(existingMember.lastVisit)) {
              existingMember.lastVisit = salesRecord.date;
            }
          } else {
            membersMap.set(member.id, member);
          }
          
          // Reduce attendance generation for performance
          if (index % 10 === 0) { // Generate attendance for every 10th record
            const attendanceEntry = generateAttendanceEntry(member, salesRecord);
            if (attendanceEntry) {
              attendance.push(attendanceEntry);
            }
          }
        }
      }
    } catch (error) {
      console.warn(`Error processing row ${index}:`, error);
    }
  });
  
  // Convert members map to array and calculate risk levels
  const members = Array.from(membersMap.values()).map(member => ({
    ...member,
    riskLevel: calculateInitialRiskLevel(member, attendance.filter(a => a.memberId === member.id))
  }));
  
  const result = { sales, members, attendance };
  
  // Cache the result
  dataCache = {
    ...result,
    timestamp: Date.now()
  };
  
  return result;
}

function processSalesRecord(row: any, index: number): SalesRecord | null {
  try {
    const dateStr = row['DATE'] || row['date'];
    if (!dateStr || !row['NAME']) return null;
    
    // Parse date - handle different formats
    const date = parseDate(dateStr);
    if (!date) return null;
    
    const totalAmount = parseFloat(row['total amount'] || row['TOTAL'] || '0') || 0;
    if (totalAmount <= 0) return null;
    
    return {
      id: `sales_${index}`,
      date: date.toISOString().split('T')[0],
      memberType: row['NEW EXT'] || 'NEW',
      membershipMonth: parseInt(row['Membership MONTH'] || '1') || 1,
      mcName: row['MC.NAME'] || '',
      memberName: (row['NAME'] || '').trim(),
      totalAmount,
      membershipFee: parseFloat(row['membership fee'] || '0') || 0,
      registrationFee: parseFloat(row['Reg. fee'] || '0') || 0,
      tax: parseFloat(row['5 % TAX'] || '0') || 0,
      paymentMethod: row['Payment Method'] || 'Cash',
      package: row['Membership PACKAGE'] || '',
      remarks: row['REMARKS'] || ''
    };
  } catch (error) {
    console.warn('Error processing sales record:', error);
    return null;
  }
}

function extractMemberFromSales(salesRecord: SalesRecord): Member | null {
  if (!salesRecord.memberName) return null;
  
  // Generate member ID from name (simple hash)
  const memberId = generateMemberId(salesRecord.memberName);
  
  return {
    id: memberId,
    name: salesRecord.memberName,
    email: generateEmail(salesRecord.memberName),
    membershipType: salesRecord.package || 'GYM',
    status: 'Active',
    attendanceCount: 0, // Will be calculated later
    lastVisit: salesRecord.date,
    joinDate: salesRecord.date,
    riskLevel: 'Low', // Will be calculated later
    totalSpent: salesRecord.totalAmount
  };
}

function generateAttendanceEntry(member: Member, salesRecord: SalesRecord): AttendanceEntry | null {
  // Generate simulated attendance based on membership type and payment
  const visitFrequency = getVisitFrequency(salesRecord.package);
  const membershipDays = salesRecord.membershipMonth * 30;
  
  // Generate attendance for the membership period
  const startDate = new Date(salesRecord.date);
  const visits: AttendanceEntry[] = [];
  
  for (let day = 0; day < membershipDays; day += visitFrequency) {
    const visitDate = new Date(startDate);
    visitDate.setDate(startDate.getDate() + day);
    
    // Simulate attendance (80% attendance rate with some randomness)
    const attended = Math.random() > 0.2;
    
    visits.push({
      memberId: member.id,
      date: visitDate.toISOString().split('T')[0],
      attended,
      memberName: member.name
    });
  }
  
  return visits[0]; // Return first visit for now
}

function parseDate(dateStr: string): Date | null {
  try {
    // Handle different date formats
    const formats = [
      /^(\d{1,2})-(\w{3})-(\d{2})$/, // 1-Jan-23
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, // 1/1/2023
      /^(\d{4})-(\d{2})-(\d{2})$/ // 2023-01-01
    ];
    
    for (const format of formats) {
      const match = dateStr.match(format);
      if (match) {
        if (format === formats[0]) {
          // Handle 1-Jan-23 format
          const day = parseInt(match[1]);
          const month = getMonthNumber(match[2]);
          const year = 2000 + parseInt(match[3]);
          return new Date(year, month - 1, day);
        } else if (format === formats[1]) {
          // Handle 1/1/2023 format
          return new Date(parseInt(match[3]), parseInt(match[1]) - 1, parseInt(match[2]));
        } else {
          // Handle 2023-01-01 format
          return new Date(dateStr);
        }
      }
    }
    
    // Fallback to Date constructor
    return new Date(dateStr);
  } catch {
    return null;
  }
}

function getMonthNumber(monthName: string): number {
  const months = {
    'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'May': 5, 'Jun': 6,
    'Jul': 7, 'Aug': 8, 'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12
  };
  return months[monthName as keyof typeof months] || 1;
}

function generateMemberId(name: string): string {
  // Simple hash function for member ID
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return `member_${Math.abs(hash)}`;
}

function generateEmail(name: string): string {
  return `${name.toLowerCase().replace(/\s+/g, '.')}@email.com`;
}

function getVisitFrequency(packageType: string): number {
  // Days between visits based on package type
  const frequencies: Record<string, number> = {
    'GYM': 2, // Every 2 days
    'PT': 3, // Every 3 days
    'GYM + POOL': 2,
    'D/W': 1 // Daily
  };
  return frequencies[packageType] || 3;
}

function calculateInitialRiskLevel(member: Member, attendance: AttendanceEntry[]): 'Low' | 'Medium' | 'High' {
  const daysSinceLastVisit = Math.floor(
    (Date.now() - new Date(member.lastVisit).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  // More realistic risk assessment for gym members
  if (daysSinceLastVisit > 45) return 'High';  // Over 6 weeks
  if (daysSinceLastVisit > 21) return 'Medium'; // Over 3 weeks
  return 'Low';
}

/**
 * Generate mock data when CSV is not available
 */
export function generateMockData(): {
  sales: SalesRecord[];
  members: Member[];
  attendance: AttendanceEntry[];
} {
  const sales: SalesRecord[] = [];
  const members: Member[] = [];
  const attendance: AttendanceEntry[] = [];
  
  // Generate sample data for the last 90 days
  const today = new Date();
  const memberNames = [
    'John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown',
    'Emily Davis', 'Chris Miller', 'Lisa Anderson', 'Tom Taylor', 'Anna Garcia'
  ];
  
  for (let i = 0; i < 90; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Generate 2-5 sales per day
    const dailySales = Math.floor(Math.random() * 4) + 2;
    
    for (let j = 0; j < dailySales; j++) {
      const memberName = memberNames[Math.floor(Math.random() * memberNames.length)];
      const packages = ['GYM', 'PT', 'GYM + POOL', 'D/W'];
      const package_ = packages[Math.floor(Math.random() * packages.length)];
      
      const baseAmounts: Record<string, number> = {
        'GYM': 12000,
        'PT': 25000,
        'GYM + POOL': 20000,
        'D/W': 1500
      };
      
      const amount = baseAmounts[package_] + (Math.random() - 0.5) * 2000;
      
      sales.push({
        id: `mock_sales_${i}_${j}`,
        date: dateStr,
        memberType: Math.random() > 0.7 ? 'NEW' : 'EXT',
        membershipMonth: Math.floor(Math.random() * 12) + 1,
        mcName: 'STAFF',
        memberName,
        totalAmount: amount,
        membershipFee: amount * 0.9,
        registrationFee: Math.random() > 0.5 ? 1000 : 0,
        tax: amount * 0.05,
        paymentMethod: Math.random() > 0.5 ? 'Cash' : 'Card',
        package: package_,
        remarks: `Mock ${package_} membership`
      });
    }
  }
  
  // Generate members from sales with more realistic distribution
  const memberMap = new Map<string, Member>();
  sales.forEach(sale => {
    const memberId = generateMemberId(sale.memberName);
    if (!memberMap.has(memberId)) {
      // Create more realistic last visit dates with current data
      const today = new Date();
      const lastVisitDate = new Date(today);
      
      // Realistic distribution: 75% active, 20% at-risk, 5% inactive
      const random = Math.random();
      let daysAgo: number;
      
      if (random < 0.75) {
        // 75% active members (visited in last 7-21 days)
        daysAgo = Math.floor(Math.random() * 14) + 1;
      } else if (random < 0.95) {
        // 20% at-risk members (visited 22-45 days ago)
        daysAgo = Math.floor(Math.random() * 24) + 22;
      } else {
        // 5% inactive members (visited 46+ days ago)
        daysAgo = Math.floor(Math.random() * 60) + 46;
      }
      
      lastVisitDate.setDate(today.getDate() - daysAgo);
      
      // Calculate risk based on days since last visit
      let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
      if (daysAgo > 45) riskLevel = 'High';
      else if (daysAgo > 21) riskLevel = 'Medium';
      
      memberMap.set(memberId, {
        id: memberId,
        name: sale.memberName,
        email: generateEmail(sale.memberName),
        membershipType: sale.package,
        status: 'Active', // Will be calculated properly in API
        attendanceCount: Math.floor(Math.random() * 30) + 10,
        lastVisit: lastVisitDate.toISOString().split('T')[0],
        joinDate: sale.date,
        riskLevel,
        totalSpent: sale.totalAmount
      });
    }
  });
  
  members.push(...memberMap.values());
  
  // Generate attendance
  members.forEach(member => {
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      attendance.push({
        memberId: member.id,
        date: date.toISOString().split('T')[0],
        attended: Math.random() > 0.3,
        memberName: member.name
      });
    }
  });
  
  return { sales, members, attendance };
}
