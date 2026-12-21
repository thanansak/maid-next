'use client';

import React, { useState, useEffect } from 'react';
import { Shift } from '@/types/schedule';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { TimePicker } from '@/components/shared/time-picker';
import { FormDialog } from '@/components/shared/form-dialog';

interface ShiftModalProps {
  shift: Shift | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Shift>) => void;
}

const DAYS = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];

export function ShiftModal({ shift, isOpen, onClose, onSave }: ShiftModalProps) {
  const [formData, setFormData] = useState<Partial<Shift>>({
    code: '',
    name: '',
    start_time: '',
    end_time: '',
    has_break: false,
    break_start: '',
    break_end: '',
    work_hours: 8,
    grace_period_late: 0,
    work_days: ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์'],
    is_active: true,
    half_day_leave_type: 'ALWAYS_HALF_DAY',
    full_shift_leave_deduct: 'ONE_DAY',
    daily_worker_rules: {
      pay_holiday_no_work: false,
      pay_holiday_work_1x: false,
      pay_holiday_work_2x: false,
      pay_weekly_off_no_work: false,
      pay_weekly_off_work_1x: false,
      pay_weekly_off_work_2x: false,
      pay_paid_leave: false,
    }
  });

  useEffect(() => {
    if (shift) {
      setFormData({
        ...shift,
        start_time: shift.start_time.substring(0, 5),
        end_time: shift.end_time.substring(0, 5),
        break_start: shift.break_start ? shift.break_start.substring(0, 5) : '',
        break_end: shift.break_end ? shift.break_end.substring(0, 5) : '',
        daily_worker_rules: shift.daily_worker_rules || {
          pay_holiday_no_work: false,
          pay_holiday_work_1x: false,
          pay_holiday_work_2x: false,
          pay_weekly_off_no_work: false,
          pay_weekly_off_work_1x: false,
          pay_weekly_off_work_2x: false,
          pay_paid_leave: false,
        }
      });
    }
  }, [shift]);

  const handleChange = (field: keyof Shift, value: string | number | boolean | string[] | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRuleChange = (field: string, value: boolean) => {
    setFormData((prev) => ({
      ...prev,
      daily_worker_rules: {
        ...(prev.daily_worker_rules || {}),
        [field]: value
      }
    }));
  };

  const toggleDay = (day: string) => {
    const currentDays = formData.work_days || [];
    if (currentDays.includes(day)) {
      handleChange('work_days', currentDays.filter((d) => d !== day));
    } else {
      handleChange('work_days', [...currentDays, day]);
    }
  };

  const handleSubmit = () => {
    // Basic validation
    if (!formData.code || !formData.name || !formData.start_time || !formData.end_time) {
      alert('กรุณากรอกข้อมูลสำคัญให้ครบถ้วน');
      return;
    }
    
    // Cleanup empty strings
    const payload = { ...formData };
    if (!payload.has_break) {
      payload.break_start = null;
      payload.break_end = null;
    }

    onSave(payload);
  };

  return (
    <FormDialog
      open={isOpen}
      onOpenChange={(open: boolean) => !open && onClose()}
      title={shift ? 'แก้ไขกะการทำงาน' : 'เพิ่มกะการทำงาน'}
      size="xl"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>รหัสกะ</Label>
          <Input value={formData.code || ''} onChange={(e) => handleChange('code', e.target.value)} placeholder="เช่น A, B, C" />
        </div>
        <div className="space-y-2">
          <Label>ชื่อกะ</Label>
          <Input value={formData.name || ''} onChange={(e) => handleChange('name', e.target.value)} placeholder="เช่น ออฟฟิศ" />
        </div>

        <div className="space-y-2">
          <Label>เวลาเข้างาน</Label>
          <TimePicker value={formData.start_time || ''} onChange={(val) => handleChange('start_time', val)} />
        </div>
        <div className="space-y-2">
          <Label>เวลาออกงาน</Label>
          <TimePicker value={formData.end_time || ''} onChange={(val) => handleChange('end_time', val)} />
        </div>

        <div className="space-y-2 flex flex-col justify-center pt-6">
          <div className="flex items-center space-x-2">
            <Switch checked={formData.has_break || false} onCheckedChange={(c: boolean) => handleChange('has_break', c)} />
            <Label>มีการพัก</Label>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label>ชั่วโมงทำงาน (ชม.)</Label>
          <Input type="number" step="0.5" value={formData.work_hours || 0} onChange={(e) => handleChange('work_hours', Number(e.target.value))} />
        </div>

        {formData.has_break && (
          <>
            <div className="space-y-2">
              <Label>เวลาเริ่มพัก</Label>
              <TimePicker value={formData.break_start || ''} onChange={(val) => handleChange('break_start', val)} />
            </div>
            <div className="space-y-2">
              <Label>เวลาสิ้นสุดพัก</Label>
              <TimePicker value={formData.break_end || ''} onChange={(val) => handleChange('break_end', val)} />
            </div>
          </>
        )}

        <div className="space-y-2">
          <Label>เวลาที่ยอมให้สาย (นาที)</Label>
          <Input type="number" value={formData.grace_period_late || 0} onChange={(e) => handleChange('grace_period_late', Number(e.target.value))} />
        </div>
        
        <div className="space-y-2 flex flex-col justify-center pt-6">
          <div className="flex items-center space-x-2">
            <Switch checked={formData.is_active || false} onCheckedChange={(c: boolean) => handleChange('is_active', c)} />
            <Label>เปิดใช้งาน</Label>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Label className="mb-2 block">วันทำงาน</Label>
        <div className="flex flex-wrap gap-4">
          {DAYS.map(day => (
            <div key={day} className="flex items-center space-x-2">
              <Checkbox 
                id={`day-${day}`} 
                checked={(formData.work_days || []).includes(day)}
                onCheckedChange={() => toggleDay(day)}
              />
              <Label htmlFor={`day-${day}`} className="font-normal">{day}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 border-t pt-4">
        <h3 className="font-semibold mb-4 text-lg">เงื่อนไขการลา & สวัสดิการพนักงานรายวัน</h3>
        
        <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
            <div>
              <Label>กรณีลาครึ่งวัน</Label>
              <Select value={formData.half_day_leave_type} onValueChange={(val: string) => handleChange('half_day_leave_type', val)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALWAYS_HALF_DAY">หัก 0.5 วันเสมอ</SelectItem>
                  <SelectItem value="SHOW_BREAK_TIME">ตามเวลาพัก</SelectItem>
                  <SelectItem value="DEDUCT_ACTUAL">หักตามจริง</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>กรณีลาเต็มกะ</Label>
              <Select value={formData.full_shift_leave_deduct} onValueChange={(val: string) => handleChange('full_shift_leave_deduct', val)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ONE_DAY">หัก 1 วัน</SelectItem>
                  <SelectItem value="HALF_DAY_FOR_HALF_SHIFT">หัก 0.5 วัน (กรณีกะสั้น)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 bg-gray-50 p-4 rounded-md">
            <Label className="font-semibold text-gray-700 block mb-2">พนักงานรายวัน</Label>
            <div className="flex items-center space-x-2">
              <Checkbox id="r1" checked={formData.daily_worker_rules?.pay_holiday_no_work || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_holiday_no_work', !!c)} />
              <Label htmlFor="r1" className="font-normal">จ่าย 1 แรงวันหยุดนักขัตฤกษ์โดยไม่ต้องทำงาน</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="r2" checked={formData.daily_worker_rules?.pay_holiday_work_1x || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_holiday_work_1x', !!c)} />
              <Label htmlFor="r2" className="font-normal">จ่าย 1 แรงวันหยุดนักขัตฤกษ์ถ้ามาทำงาน</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="r3" checked={formData.daily_worker_rules?.pay_holiday_work_2x || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_holiday_work_2x', !!c)} />
              <Label htmlFor="r3" className="font-normal">จ่าย 2 แรงวันหยุดนักขัตฤกษ์ถ้ามาทำงาน</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="r4" checked={formData.daily_worker_rules?.pay_weekly_off_no_work || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_weekly_off_no_work', !!c)} />
              <Label htmlFor="r4" className="font-normal">จ่าย 1 แรงวันหยุดประจำสัปดาห์โดยไม่ต้องทำงาน</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="r5" checked={formData.daily_worker_rules?.pay_weekly_off_work_1x || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_weekly_off_work_1x', !!c)} />
              <Label htmlFor="r5" className="font-normal">จ่าย 1 แรงวันหยุดประจำสัปดาห์ถ้ามาทำงาน</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="r6" checked={formData.daily_worker_rules?.pay_weekly_off_work_2x || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_weekly_off_work_2x', !!c)} />
              <Label htmlFor="r6" className="font-normal">จ่าย 2 แรงวันหยุดประจำสัปดาห์ถ้ามาทำงาน</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="r7" checked={formData.daily_worker_rules?.pay_paid_leave || false} onCheckedChange={(c: boolean) => handleRuleChange('pay_paid_leave', !!c)} />
              <Label htmlFor="r7" className="font-normal">จ่ายค่าแรงในวันลาเฉพาะลาไม่หักเงิน</Label>
            </div>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-background border-t pt-3 pb-1 flex justify-end gap-2 mt-6 -mx-1 px-1">
        <Button variant="outline" onClick={onClose}>ยกเลิก</Button>
        <Button onClick={handleSubmit}>บันทึกข้อมูล</Button>
      </div>
    </FormDialog>
  );
}
