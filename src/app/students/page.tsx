
"use client";

import { useState, useMemo } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { courses, type Student, paymentMethods, enrollmentStatuses } from "@/lib/data";
import { UserPlus, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { useFirestore, useCollection } from "@/firebase";
import { collection, addDoc, updateDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const toEnglish = (s: string): string => {
  const bengaliNumerals = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const englishNumerals = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return s.split('').map(char => {
    const index = bengaliNumerals.indexOf(char);
    return index !== -1 ? englishNumerals[index] : char;
  }).join('');
};

export default function StudentsPage() {
  const firestore = useFirestore();
  
  const studentsQuery = useMemo(() => (
    firestore ? query(collection(firestore, "students"), orderBy('createdAt', 'desc')) : null
  ), [firestore]);

  const { data: students, loading } = useCollection<Student>(studentsQuery);
  const { toast } = useToast();

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentFatherName, setNewStudentFatherName] = useState('');
  const [newStudentMobile, setNewStudentMobile] = useState('');
  const [newStudentAge, setNewStudentAge] = useState('');
  const [newStudentEducation, setNewStudentEducation] = useState('');
  const [newStudentAddress, setNewStudentAddress] = useState('');
  const [newStudentCourse, setNewStudentCourse] = useState('');
  const [newStudentCourseFee, setNewStudentCourseFee] = useState('');
  const [newStudentPaidAmount, setNewStudentPaidAmount] = useState('');
  const [newStudentPaymentMethod, setNewStudentPaymentMethod] = useState<'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক'>();
  
  const [newPaymentAmount, setNewPaymentAmount] = useState('');
  const [newPaymentMethod, setNewPaymentMethod] = useState<'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক'>();

  const filteredStudents = useMemo(() => students?.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.id && student.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
      student.mobile.includes(searchQuery)
  ), [students, searchQuery]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;

    if (!newStudentName || !newStudentFatherName || !newStudentMobile || !newStudentCourse || !newStudentEducation || !newStudentAddress || !newStudentCourseFee || !newStudentAge) {
      toast({ variant: "destructive", title: "ফর্ম পূরণ হয়নি", description: "অনুগ্রহ করে সকল তথ্য পূরণ করুন।" });
      return;
    }

    const totalFee = Number(toEnglish(newStudentCourseFee));
    const paid = Number(toEnglish(newStudentPaidAmount)) || 0;
    const age = Number(toEnglish(newStudentAge));
    const due = totalFee - paid;
    const admissionDate = new Date();
    
    const studentsRef = collection(firestore, "students");
    const newStudentData = {
        id: `ST-${Date.now().toString().slice(-6)}`,
        name: newStudentName,
        fatherName: newStudentFatherName,
        mobile: newStudentMobile,
        age: age,
        education: newStudentEducation,
        address: newStudentAddress,
        course: newStudentCourse,
        totalFee: totalFee,
        paid: paid,
        due: due,
        status: due <= 0 ? 'Paid' : 'Due',
        enrollmentStatus: 'চলমান',
        payments: paid > 0 ? [{ date: format(admissionDate, "dd-MM-yyyy"), amount: paid }] : [],
        createdAt: serverTimestamp(),
    };

    addDoc(studentsRef, newStudentData)
      .then(() => {
        if (paid > 0 && newStudentPaymentMethod) {
            const transactionsRef = collection(firestore, "transactions");
            addDoc(transactionsRef, {
                type: 'income',
                source: 'ভর্তি ফি',
                amount: paid,
                method: newStudentPaymentMethod,
                description: `${newStudentName} - ${newStudentCourse}`,
                date: format(admissionDate, "dd-MM-yyyy"),
                createdAt: serverTimestamp(),
            }).catch(async () => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: 'transactions',
                    operation: 'create'
                }));
            });
        }
        
        toast({ title: "সফল!", description: `${newStudentName} কে যোগ করা হয়েছে।` });
        setNewStudentName(''); setNewStudentFatherName(''); setNewStudentMobile('');
        setNewStudentAge(''); setNewStudentEducation(''); setNewStudentAddress('');
        setNewStudentCourse(''); setNewStudentCourseFee(''); setNewStudentPaidAmount('');
        setNewStudentPaymentMethod(undefined);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'students',
          operation: 'create',
          requestResourceData: newStudentData
        }));
      });
  };

  const handleTakePayment = async () => {
    if (!selectedStudent || !newPaymentAmount || !selectedStudent.docId || !firestore) return;

    const paymentAmount = Number(toEnglish(newPaymentAmount));
    if (!newPaymentMethod) {
        toast({ variant: "destructive", title: "পেমেন্ট মেথড আবশ্যক", description: "অনুগ্রহ করে মেথড সিলেক্ট করুন।" });
        return;
    }

    const studentDocRef = doc(firestore, "students", selectedStudent.docId);
    const newPaid = (Number(selectedStudent.paid) || 0) + paymentAmount;
    const newDue = (Number(selectedStudent.totalFee) || 0) - newPaid;

    const updatedData = {
        paid: newPaid,
        due: newDue,
        status: newDue <= 0 ? 'Paid' : 'Due',
        payments: [...(selectedStudent.payments || []), { date: format(new Date(), "dd-MM-yyyy"), amount: paymentAmount }]
    };
    
    updateDoc(studentDocRef, updatedData)
      .then(() => {
        const transactionsRef = collection(firestore, "transactions");
        addDoc(transactionsRef, {
            type: 'income',
            source: 'বকেয়া ফি',
            amount: paymentAmount,
            method: newPaymentMethod,
            description: `${selectedStudent.name} - পেমেন্ট`,
            date: format(new Date(), "dd-MM-yyyy"),
            createdAt: serverTimestamp(),
        }).catch(async () => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'transactions', operation: 'create' }));
        });
        
        toast({ title: "সফল!", description: "পেমেন্ট যোগ করা হয়েছে।" });
        setNewPaymentAmount(''); setNewPaymentMethod(undefined);
        setSelectedStudent(prev => prev ? { ...prev, ...updatedData } : null);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `students/${selectedStudent.docId}`, operation: 'update' }));
      });
  };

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
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="student-name">শিক্ষার্থীর নাম</Label>
                <Input id="student-name" placeholder="নাম লিখুন" value={newStudentName} onChange={e => setNewStudentName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="father-name">পিতার নাম</Label>
                <Input id="father-name" placeholder="পিতার নাম" value={newStudentFatherName} onChange={e => setNewStudentFatherName(e.target.value)} required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mobile">মোবাইল নাম্বার</Label>
                <Input id="mobile" placeholder="017xxxxxxxx" value={newStudentMobile} onChange={e => setNewStudentMobile(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">বয়স</Label>
                <Input id="age" type="text" inputMode="numeric" placeholder="বয়স" value={newStudentAge} onChange={e => setNewStudentAge(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="education">শিক্ষাগত যোগ্যতা</Label>
                <Input id="education" placeholder="SSC / HSC" value={newStudentEducation} onChange={e => setNewStudentEducation(e.target.value)} required />
              </div>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="address">ঠিকানা</Label>
                <Textarea id="address" placeholder="ঠিকানা লিখুন" value={newStudentAddress} onChange={e => setNewStudentAddress(e.target.value)} required />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course">কোর্স সিলেক্ট করুন</Label>
                <Select value={newStudentCourse} onValueChange={setNewStudentCourse} required>
                  <SelectTrigger id="course">
                    <SelectValue placeholder="একটি কোর্স সিলেক্ট করুন" />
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
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course-fee">কোর্স ফি</Label>
                <Input id="course-fee" type="text" inputMode="numeric" placeholder="5000" value={newStudentCourseFee} onChange={e => setNewStudentCourseFee(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paid-amount">পরিশোধ</Label>
                <Input id="paid-amount" type="text" inputMode="numeric" placeholder="2000" value={newStudentPaidAmount} onChange={e => setNewStudentPaidAmount(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-student-payment-method">পেমেন্ট মেথড</Label>
                <Select value={newStudentPaymentMethod} onValueChange={setNewStudentPaymentMethod}>
                  <SelectTrigger id="new-student-payment-method">
                    <SelectValue placeholder="মেথড সিলেক্ট করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit">সেভ করুন</Button>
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
                <TableHead>ফি-এর অবস্থা</TableHead>
                <TableHead>ভর্তির অবস্থা</TableHead>
                <TableHead>কার্যক্রম</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={9}>লোড হচ্ছে...</TableCell></TableRow>}
              {filteredStudents?.map((student) => (
                <TableRow key={student.docId}>
                  <TableCell>
                     <Button variant="link" className="p-0 h-auto" onClick={() => setSelectedStudent(student)}>
                        {student.id}
                      </Button>
                  </TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.course}</TableCell>
                  <TableCell>৳{(student.totalFee || 0).toLocaleString('bn-BD')}</TableCell>
                  <TableCell>৳{(student.paid || 0).toLocaleString('bn-BD')}</TableCell>
                  <TableCell>৳{(student.due || 0).toLocaleString('bn-BD')}</TableCell>
                  <TableCell>
                    <Badge variant={student.status === 'Paid' ? 'default' : 'destructive'} className={student.status === 'Paid' ? 'bg-green-500' : ''}>
                      {student.status === 'Paid' ? 'পরিশোধিত' : 'বাকি আছে'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={(student.enrollmentStatus || 'চলমান') === 'সম্পন্ন' ? 'default' : 'secondary'}>
                        {student.enrollmentStatus || 'চলমান'}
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
          </DialogHeader>
          {selectedStudent && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>আইডি:</strong> {selectedStudent.id}</div>
                  <div><strong>মোবাইল:</strong> {selectedStudent.mobile}</div>
                  <div><strong>পিতার নাম:</strong> {selectedStudent.fatherName}</div>
                  <div><strong>কোর্স:</strong> {selectedStudent.course}</div>
                  <div className="col-span-2"><strong>ঠিকানা:</strong> {selectedStudent.address}</div>
                  <div><strong>মোট ফি:</strong> ৳{selectedStudent.totalFee}</div>
                  <div><strong>বাকি:</strong> ৳{selectedStudent.due}</div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">পেমেন্ট যোগ করুন</h4>
                 <div className="flex gap-4">
                    <Input type="text" inputMode="numeric" placeholder="টাকা" value={newPaymentAmount} onChange={e => setNewPaymentAmount(e.target.value)} />
                    <Select value={newPaymentMethod} onValueChange={setNewPaymentMethod}>
                      <SelectTrigger><SelectValue placeholder="মেথড" /></SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button onClick={handleTakePayment}>সেভ</Button>
                </div>
              </div>
              
              <Separator />

              <div>
                <h4 className="font-semibold mb-4">পেমেন্টের ইতিহাস</h4>
                <Table>
                  <TableBody>
                    {selectedStudent.payments?.map((p, i) => (
                      <TableRow key={i}>
                        <TableCell>{p.date}</TableCell>
                        <TableCell className="text-right">৳{p.amount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
