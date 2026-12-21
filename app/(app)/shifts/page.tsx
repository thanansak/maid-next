'use client';

import React, { useEffect, useState } from 'react';
import { shiftService } from '@/services/shiftService';
import { Shift } from '@/types/schedule';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { ShiftModal } from '@/components/shifts/shift-modal';

export default function ShiftsPage() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      const data = await shiftService.getShifts({ search });
      setShifts(data);
    } catch (error) {
      toast.error('ไม่สามารถโหลดข้อมูลกะการทำงานได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, [search]);

  const handleEdit = (shift: Shift) => {
    setSelectedShift(shift);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedShift(null);
    setIsModalOpen(true);
  };

  const handleSave = async (data: Partial<Shift>) => {
    try {
      if (selectedShift) {
        await shiftService.updateShift(selectedShift.id, data);
        toast.success('อัปเดตกะการทำงานสำเร็จ');
      } else {
        await shiftService.createShift(data);
        toast.success('สร้างกะการทำงานสำเร็จ');
      }
      setIsModalOpen(false);
      fetchShifts();
    } catch (error) {
      toast.error('ไม่สามารถบันทึกข้อมูลกะการทำงานได้');
    }
  };

  const handleToggleActive = async (id: number, is_active: boolean) => {
    try {
      await shiftService.publishShift(id, is_active);
      toast.success('อัปเดตสถานะสำเร็จ');
      fetchShifts();
    } catch (error) {
      toast.error('ไม่สามารถอัปเดตสถานะได้');
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">จัดการกะ</h1>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="ค้นหา รหัส, ชื่อกะ..."
              className="pl-9 w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={handleAddNew} className="gap-2">
            <Plus className="h-4 w-4" /> เพิ่ม
          </Button>
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ลำดับ</TableHead>
              <TableHead>รหัสกะ</TableHead>
              <TableHead>ชื่อกะ</TableHead>
              <TableHead>เข้างาน</TableHead>
              <TableHead>ออกงาน</TableHead>
              <TableHead>เริ่มพัก</TableHead>
              <TableHead>เสร็จพัก</TableHead>
              <TableHead>วันทำงาน</TableHead>
              <TableHead>เวลาที่ยอมให้สาย</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead className="text-right">จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-10">กำลังโหลด...</TableCell>
              </TableRow>
            ) : shifts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-10">ไม่มีข้อมูลกะการทำงาน</TableCell>
              </TableRow>
            ) : (
              shifts.map((shift, index) => (
                <TableRow key={shift.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium text-blue-600">{shift.code}</TableCell>
                  <TableCell className="text-blue-600">{shift.name}</TableCell>
                  <TableCell>{shift.start_time.substring(0, 5)}</TableCell>
                  <TableCell>{shift.end_time.substring(0, 5)}</TableCell>
                  <TableCell>{shift.break_start ? shift.break_start.substring(0, 5) : '-'}</TableCell>
                  <TableCell>{shift.break_end ? shift.break_end.substring(0, 5) : '-'}</TableCell>
                  <TableCell>{shift.work_days?.join(', ') || '-'}</TableCell>
                  <TableCell>{shift.grace_period_late}</TableCell>
                  <TableCell>
                    <Switch
                      checked={shift.is_active}
                      onCheckedChange={(val) => handleToggleActive(shift.id, val)}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(shift)}>
                      <Edit className="h-4 w-4 text-blue-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {isModalOpen && (
        <ShiftModal
          shift={selectedShift}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
