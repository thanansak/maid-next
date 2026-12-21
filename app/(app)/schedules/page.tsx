'use client';

import React, { useState, useEffect } from 'react';
import { scheduleService } from '@/services/scheduleService';
import { shiftService } from '@/services/shiftService';
import { EmployeeScheduleMatrix, Shift } from '@/types/schedule';
import { format, addDays, startOfMonth, endOfMonth, getDaysInMonth } from 'date-fns';
import { th } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Loader2, Search, Save } from 'lucide-react';

export default function SchedulesPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [employees, setEmployees] = useState<EmployeeScheduleMatrix[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filters
  const [search, setSearch] = useState('');
  const [showOnlyHolidays, setShowOnlyHolidays] = useState(false);
  
  // Pending Updates state
  const [pendingUpdates, setPendingUpdates] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchShifts();
    fetchSchedules();
  }, [currentDate, search]);

  const fetchShifts = async () => {
    try {
      const data = await shiftService.getShifts({ is_active: true });
      setShifts(data);
    } catch (e) {
      toast.error('Failed to load shifts');
    }
  };

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentDate), 'yyyy-MM-dd');
      
      const data = await scheduleService.getSchedules({
        start_date: start,
        end_date: end,
        search,
      });
      setEmployees(data);
      setPendingUpdates({}); // clear unsaved
    } catch (e) {
      toast.error('Failed to load schedules');
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const monthStart = startOfMonth(currentDate);
  
  const dates = Array.from({ length: daysInMonth }).map((_, i) => addDays(monthStart, i));

  const handleCellChange = (employeeId: string, dateStr: string, field: string, value: any) => {
    const updateKey = `${employeeId}_${dateStr}`;
    setPendingUpdates(prev => {
      const currentUpdate = prev[updateKey] || { employee_id: employeeId, date: dateStr };
      
      // If changing shift, find it
      if (field === 'shift_id') {
        const s = shifts.find(x => x.id === value);
        currentUpdate['shift_code'] = s ? s.code : null;
      }

      return {
        ...prev,
        [updateKey]: {
          ...currentUpdate,
          [field]: value
        }
      };
    });
  };

  const handleSaveAll = async () => {
    const updatesArray = Object.values(pendingUpdates);
    if (updatesArray.length === 0) {
      toast.info('ไม่มีการเปลี่ยนแปลง');
      return;
    }

    try {
      setLoading(true);
      await scheduleService.bulkUpdateSchedules(updatesArray);
      toast.success('บันทึกข้อมูลเรียบร้อยแล้ว');
      fetchSchedules(); // refresh
    } catch (e) {
      toast.error('Failed to save schedules');
      setLoading(false);
    }
  };

  // Helper to get effective cell data (merging DB state with pending updates)
  const getCellData = (emp: EmployeeScheduleMatrix, dateStr: string) => {
    const dbData = emp.schedules[dateStr] || { shift_id: null, is_weekly_off: false, is_holiday: false, shift_code: null };
    const pending = pendingUpdates[`${emp.employee_id}_${dateStr}`];
    
    return pending ? { ...dbData, ...pending } : dbData;
  };

  return (
    <div className="p-6 h-[calc(100vh-64px)] flex flex-col">
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <h1 className="text-2xl font-bold bg-[#1B2A4E] text-white px-4 py-2 rounded-t-md w-full">ตารางการทำงาน</h1>
      </div>

      <div className="bg-white border p-4 mb-4 rounded-md shadow-sm flex-shrink-0">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="space-y-2">
            <Label>เดือน</Label>
            <Input 
              type="month" 
              value={format(currentDate, 'yyyy-MM')} 
              onChange={(e) => {
                if (e.target.value) setCurrentDate(new Date(e.target.value));
              }}
            />
          </div>
          <div className="space-y-2">
            <Label>ค้นหาพนักงาน</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="รหัสพนักงาน, ชื่อ..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center space-x-2 pt-8">
            <Checkbox id="showHolidays" checked={showOnlyHolidays} onCheckedChange={(c) => setShowOnlyHolidays(!!c)} />
            <Label htmlFor="showHolidays">แสดงเฉพาะวันหยุด</Label>
          </div>
          <div className="flex justify-end items-end">
            <Button onClick={handleSaveAll} disabled={loading || Object.keys(pendingUpdates).length === 0} className="gap-2 bg-green-600 hover:bg-green-700">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} บันทึกการเปลี่ยนแปลง
            </Button>
          </div>
        </div>

        <div className="flex gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-400"></div> วันหยุดนักขัตฤกษ์</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-orange-400"></div> วันหยุดประจำสัปดาห์</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-400"></div> วันทำงาน</div>
        </div>
      </div>

      <div className="border rounded-md flex-1 overflow-auto bg-white">
        <table className="w-full min-w-max border-collapse">
          <thead className="sticky top-0 bg-gray-100 z-10 shadow-sm text-xs">
            <tr>
              <th className="border p-2 min-w-[200px] text-left sticky left-0 bg-gray-100 z-20">พนักงาน</th>
              {dates.map(date => {
                const dayName = format(date, 'EEEE', { locale: th }).substring(0, 1);
                const dayNum = format(date, 'd');
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                return (
                  <th key={date.toString()} className={`border p-1 w-10 text-center ${isWeekend ? 'text-red-500 bg-red-50' : ''}`}>
                    <div className="font-bold text-sm">{dayNum}</div>
                    <div className="font-normal">{dayName}.</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr>
                <td colSpan={dates.length + 1} className="text-center py-20 text-gray-500">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" /> กำลังโหลดข้อมูล...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan={dates.length + 1} className="text-center py-20 text-gray-500">
                  ไม่พบข้อมูลพนักงาน
                </td>
              </tr>
            ) : (
              employees.map(emp => (
                <tr key={emp.employee_id} className="hover:bg-gray-50">
                  <td className="border p-2 sticky left-0 bg-white z-10">
                    <div className="font-medium text-xs text-gray-500">{emp.code}</div>
                    <div>{emp.first_name} {emp.last_name}</div>
                  </td>
                  {dates.map(date => {
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const cellData = getCellData(emp, dateStr);
                    
                    let bgColor = 'bg-white';
                    let textVal = cellData.shift_code || '-';
                    
                    if (cellData.is_holiday) bgColor = 'bg-red-400 text-white';
                    else if (cellData.is_weekly_off) bgColor = 'bg-orange-400 text-white';
                    else if (cellData.shift_id) bgColor = 'bg-green-400 text-white';

                    return (
                      <td key={dateStr} className={`border p-0 text-center align-middle relative group`}>
                        <Popover>
                          <PopoverTrigger asChild>
                            <button className={`w-full h-full min-h-[40px] px-1 py-2 font-medium focus:outline-none transition-colors ${bgColor}`}>
                              {textVal}
                            </button>
                          </PopoverTrigger>
                          <PopoverContent className="w-56 p-3" side="top">
                            <div className="space-y-3">
                              <p className="font-semibold text-sm border-b pb-2">{format(date, 'dd MMM yyyy', { locale: th })}</p>
                              
                              <div className="space-y-2">
                                <Label>กะการทำงาน</Label>
                                <Select 
                                  value={cellData.shift_id?.toString() || 'none'} 
                                  onValueChange={(val) => handleCellChange(emp.employee_id, dateStr, 'shift_id', val === 'none' ? null : Number(val))}
                                >
                                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="เลือกกะ" /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="none">ไม่มีกะ (วันหยุด)</SelectItem>
                                    {shifts.map(s => (
                                      <SelectItem key={s.id} value={s.id.toString()}>{s.code} - {s.name}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`wo-${emp.employee_id}-${dateStr}`} 
                                  checked={cellData.is_weekly_off}
                                  onCheckedChange={(c) => handleCellChange(emp.employee_id, dateStr, 'is_weekly_off', !!c)}
                                />
                                <Label htmlFor={`wo-${emp.employee_id}-${dateStr}`} className="text-xs">วันหยุดประจำสัปดาห์</Label>
                              </div>

                              <div className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`hol-${emp.employee_id}-${dateStr}`} 
                                  checked={cellData.is_holiday}
                                  onCheckedChange={(c) => handleCellChange(emp.employee_id, dateStr, 'is_holiday', !!c)}
                                />
                                <Label htmlFor={`hol-${emp.employee_id}-${dateStr}`} className="text-xs">วันหยุดนักขัตฤกษ์</Label>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
