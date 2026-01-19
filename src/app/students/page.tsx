"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/datepicker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { students, courses, type Student } from "@/lib/data";
import { UserPlus, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

export default function StudentsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.mobile.includes(searchQuery)
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-accent" />
            নতুন ছাত্র ভর্তি
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="student-name">নাম</Label>
                <Input id="student-name" placeholder="ছাত্রের নাম" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mobile">মোবাইল নম্বর</Label>
                <Input id="mobile" placeholder="017xxxxxxxx" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course">কোর্স সিলেক্ট করুন</Label>
                <Select>
                  <SelectTrigger id="course">
                    <SelectValue placeholder="কোর্স সিলেক্ট করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course} value={course}>
                        {course}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="course-fee">কোর্স ফি</Label>
                <Input id="course-fee" type="number" placeholder="5000" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paid-amount">পরিশোধ (টাকা)</Label>
                <Input id="paid-amount" type="number" placeholder="2000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admission-date">ভর্তির তারিখ</Label>
                <DatePicker date={date} setDate={setDate} />
              </div>
            </div>
            <Button>সেভ করুন</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ছাত্র তালিকা</CardTitle>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="আইডি, নাম, বা মোবাইল দিয়ে সার্চ করুন..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>আইডি</TableHead>
                <TableHead>নাম</TableHead>
                <TableHead>কোর্স</TableHead>
                <TableHead>মোট ফি</TableHead>
                <TableHead>পরিশোধ</TableHead>
                <TableHead>বাকি</TableHead>
                <TableHead>অবস্থা</TableHead>
                <TableHead>কার্যক্রম</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                     <Button variant="link" className="p-0 h-auto" onClick={() => setSelectedStudent(student)}>
                        {student.id}
                      </Button>
                  </TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.course}</TableCell>
                  <TableCell>৳{student.totalFee.toLocaleString('bn-BD')}</TableCell>
                  <TableCell>৳{student.paid.toLocaleString('bn-BD')}</TableCell>
                  <TableCell>৳{student.due.toLocaleString('bn-BD')}</TableCell>
                  <TableCell>
                    <Badge variant={student.status === 'Paid' ? 'default' : 'destructive'} className={student.status === 'Paid' ? 'bg-green-500' : ''}>
                      {student.status === 'Paid' ? 'পরিশোধিত' : 'বাকি আছে'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => setSelectedStudent(student)}>
                      ডিটেইলস দেখুন
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={!!selectedStudent} onOpenChange={(isOpen) => !isOpen && setSelectedStudent(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedStudent?.name}-এর বিবরণ</DialogTitle>
            <DialogDescription>
              এখানে ছাত্রের সকল তথ্য ও পেমেন্টের ইতিহাস দেখুন।
            </DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <div><strong>আইডি:</strong> {selectedStudent.id}</div>
                  <div><strong>মোবাইল:</strong> {selectedStudent.mobile}</div>
                  <div><strong>কোর্স:</strong> {selectedStudent.course}</div>
                  <div><strong>মোট ফি:</strong> ৳{selectedStudent.totalFee.toLocaleString('bn-BD')}</div>
                  <div><strong>পরিশোধিত:</strong> <span className="text-green-600 font-medium">৳{selectedStudent.paid.toLocaleString('bn-BD')}</span></div>
                  <div><strong>বাকি:</strong> <span className="text-destructive font-medium">৳{selectedStudent.due.toLocaleString('bn-BD')}</span></div>
                  <div className="flex items-center"><strong>অবস্থা:</strong> 
                    <Badge variant={selectedStudent.status === 'Paid' ? 'default' : 'destructive'} className={`ml-2 ${selectedStudent.status === 'Paid' ? 'bg-green-500' : ''}`}>
                      {selectedStudent.status === 'Paid' ? 'পরিশোধিত' : 'বাকি আছে'}
                    </Badge>
                  </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">নতুন পেমেন্ট যোগ করুন</h4>
                <div className="flex items-center gap-2">
                    <Input type="number" placeholder="টাকার পরিমাণ" className="flex-1" />
                    <Button>পেমেন্ট নিন</Button>
                </div>
              </div>
              
              <Separator />

              <div>
                <h4 className="font-semibold mb-4">পেমেন্টের ইতিহাস</h4>
                {selectedStudent.payments.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>তারিখ</TableHead>
                        <TableHead className="text-right">পরিমাণ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedStudent.payments.map((payment, index) => (
                        <TableRow key={index}>
                          <TableCell>{payment.date}</TableCell>
                          <TableCell className="text-right">৳{payment.amount.toLocaleString('bn-BD')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-muted-foreground text-sm">কোনো পেমেন্টের রেকর্ড নেই।</p>
                )}
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
