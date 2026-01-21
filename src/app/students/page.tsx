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

  // States for new student form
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
  
  // State for new payment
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
    const studentsRef = firestore ? collection(firestore, "students") : null;
    if (!firestore) {
      toast({
        variant: "destructive",
        title: "ত্রুটি",
        description: "ডাটাবেস সংযোগ স্থাপন করা যায়নি।",
      });
      return;
    }

    // Validation with specific messages
    if (!newStudentName || !newStudentFatherName || !newStudentMobile || !newStudentCourse || !newStudentEducation || !newStudentAddress || !newStudentCourseFee || !newStudentAge) {
      toast({ variant: "destructive", title: "ফর্ম পূরণ হয়নি", description: "অনুগ্রহ করে সকল আবশ্যক তথ্য পূরণ করুন।" });
      return;
    }

    const totalFee = Number(toEnglish(newStudentCourseFee));
    const paid = Number(toEnglish(newStudentPaidAmount)) || 0;
    const age = Number(toEnglish(newStudentAge));

    if (isNaN(totalFee) || isNaN(paid) || isNaN(age)) {
        toast({ variant: "destructive", title: "ভুল ইনপুট", description: "অনুগ্রহ করে ফি, পরিশোধ এবং বয়সের পরিমাণে সঠিক সংখ্যা লিখুন।" });
        return;
    }

    if (age < 18) {
        toast({ variant: "destructive", title: "ভুল বয়স", description: "ছাত্রের বয়স অবশ্যই ১৮ বা তার বেশি হতে হবে।" });
        return;
    }
    
    if (totalFee <= 0) {
        toast({ variant: "destructive", title: "ভুল কোর্স ফি", description: "কোর্স ফি অবশ্যই একটি ধনাত্মক সংখ্যা হতে হবে।" });
        return;
    }
    
    if (paid > totalFee) {
        toast({ variant: "destructive", title: "ভুল পরিশোধ", description: "পরিশোধিত পরিমাণ কোর্স ফি-এর চেয়ে বেশি হতে পারে না।" });
        return;
    }

    if (paid > 0 && !newStudentPaymentMethod) {
        toast({ variant: "destructive", title: "পেমেন্ট মেথড আবশ্যক", description: "টাকা পরিশোধ করা হলে পেমেন্ট মেথড সিলেক্ট করুন।" });
        return;
    }

    const due = totalFee - paid;
    const admissionDate = new Date();
    
    try {
        if (!studentsRef) throw new Error("Student collection reference not available.");

        const newStudentData: Omit<Student, 'docId' | 'createdAt'> = {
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
        };

        await addDoc(studentsRef, {
            ...newStudentData,
            createdAt: serverTimestamp(),
        });

        // Add transaction if payment was made
        if (paid > 0 && newStudentPaymentMethod) {
            const transactionsRef = collection(firestore, "transactions");
            await addDoc(transactionsRef, {
                type: 'income',
                source: 'ভর্তি ফি',
                amount: paid,
                method: newStudentPaymentMethod,
                description: `${newStudentName} - ${newStudentCourse}`,
                date: format(admissionDate, "dd-MM-yyyy"),
                createdAt: serverTimestamp(),
            });
        }
        
        toast({
            title: "সফল!",
            description: `${newStudentName} কে ছাত্র হিসেবে সফলভাবে যোগ করা হয়েছে।`,
        });

        // Reset form fields
        setNewStudentName('');
        setNewStudentFatherName('');
        setNewStudentMobile('');
        setNewStudentAge('');
        setNewStudentEducation('');
        setNewStudentAddress('');
        setNewStudentCourse('');
        setNewStudentCourseFee('');
        setNewStudentPaidAmount('');
        setNewStudentPaymentMethod(undefined);

    } catch (error) {
        console.error("Error adding student: ", error);
        toast({
            variant: "destructive",
            title: "ত্রুটি",
            description: "ছাত্র যোগ করতে একটি সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        });
    }
  };

  const handleTakePayment = async () => {
    if (!selectedStudent || !newPaymentAmount || !selectedStudent.docId || !firestore) return;

    const paymentAmount = Number(toEnglish(newPaymentAmount));
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
        toast({ variant: "destructive", title: "ভুল ইনপুট", description: "অনুগ্রহ করে সঠিক পরিমাণ লিখুন।" });
        return;
    }
    
    if (!newPaymentMethod) {
        toast({ variant: "destructive", title: "পেমেন্ট মেথড আবশ্যক", description: "অনুগ্রহ করে পেমেন্ট মেথড সিলেক্ট করুন।" });
        return;
    }

    const studentDocRef = doc(firestore, "students", selectedStudent.docId);

    const newPaid = (Number(selectedStudent.paid) || 0) + paymentAmount;
    const newDue = (Number(selectedStudent.totalFee) || 0) - newPaid;

    const updatedStudentData: Partial<Student> = {
        paid: newPaid,
        due: newDue,
        status: newDue <= 0 ? 'Paid' : 'Due',
        payments: [
            ...(selectedStudent.payments || []),
            { date: format(new Date(), "dd-MM-yyyy"), amount: paymentAmount }
        ]
    };
    
    await updateDoc(studentDocRef, updatedStudentData);

    // Add transaction for this payment
    const transactionsRef = collection(firestore, "transactions");
    await addDoc(transactionsRef, {
        type: 'income',
        source: 'মাসিক ফি',
        amount: paymentAmount,
        method: newPaymentMethod,
        description: `${selectedStudent.name} - ${selectedStudent.course}`,
        date: format(new Date(), "dd-MM-yyyy"),
        createdAt: serverTimestamp(),
    });
    
    toast({
        title: "সফল!",
        description: `৳${paymentAmount.toLocaleString('bn-BD')} পেমেন্ট সফলভাবে যোগ করা হয়েছে।`,
    });

    // Update the view in the dialog
    setSelectedStudent({ 
      ...selectedStudent, 
      ...updatedStudentData
    } as Student);

    setNewPaymentAmount('');
    setNewPaymentMethod(undefined);
  };
  
  const handleEnrollmentStatusChange = async (newStatus: Student['enrollmentStatus']) => {
    if (!selectedStudent || !selectedStudent.docId || !firestore) return;

    const studentDocRef = doc(firestore, "students", selectedStudent.docId);
    
    await updateDoc(studentDocRef, { enrollmentStatus: newStatus });

    setSelectedStudent(prev => prev ? { ...prev, enrollmentStatus: newStatus } : null);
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
                <Label htmlFor="age">বয়স (নূন্যতম ১৮)</Label>
                <Input id="age" type="text" inputMode="numeric" placeholder="বয়স লিখুন" value={newStudentAge} onChange={e => setNewStudentAge(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="education">শিক্ষাগত যোগ্যতা (নূন্যতম ৮ম শ্রেণি)</Label>
                <Input id="education" placeholder="SSC / HSC / Class 8" value={newStudentEducation} onChange={e => setNewStudentEducation(e.target.value)} required />
              </div>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="address">ঠিকানা</Label>
                <Textarea id="address" placeholder="গ্রাম, ডাকঘর, উপজেলা, জেলা" value={newStudentAddress} onChange={e => setNewStudentAddress(e.target.value)} required />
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
                <Label htmlFor="paid-amount">পরিশোধ (টাকা)</Label>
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
                    <Badge
                        variant={
                            student.enrollmentStatus === 'ড্রপ আউট' ? 'destructive' :
                            student.enrollmentStatus === 'সম্পন্ন' ? 'default' :
                            'secondary'
                        }
                        className={
                            student.enrollmentStatus === 'সম্পন্ন' ? 'bg-green-500' : 
                            (student.enrollmentStatus === 'চলমান' || !student.enrollmentStatus) ? 'bg-accent' : ''
                        }
                    >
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
            <DialogDescription>
              এখানে ছাত্রের সকল তথ্য ও পেমেন্টের ইতিহাস দেখুন।
            </DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <div><strong>আইডি:</strong> {selectedStudent.id}</div>
                  <div><strong>মোবাইল:</strong> {selectedStudent.mobile}</div>
                  <div><strong>পিতার নাম:</strong> {selectedStudent.fatherName}</div>
                  <div><strong>বয়স:</strong> {(selectedStudent.age || 0).toLocaleString('bn-BD')} বছর</div>
                  <div><strong>শিক্ষাগত যোগ্যতা:</strong> {selectedStudent.education}</div>
                  <div><strong>কোর্স:</strong> {selectedStudent.course}</div>
                  <div className="md:col-span-2"><strong>ঠিকানা:</strong> {selectedStudent.address}</div>

                  <div className="md:col-span-2 my-2"><Separator /></div>

                  <div><strong>মোট ফি:</strong> ৳{(selectedStudent.totalFee || 0).toLocaleString('bn-BD')}</div>
                  <div><strong>পরিশোধিত:</strong> <span className="text-green-600 font-medium">৳{(selectedStudent.paid || 0).toLocaleString('bn-BD')}</span></div>
                  <div><strong>বাকি:</strong> <span className="text-destructive font-medium">৳{(selectedStudent.due || 0).toLocaleString('bn-BD')}</span></div>
                  <div className="flex items-center"><strong>ফি-এর অবস্থা:</strong> 
                    <Badge variant={selectedStudent.status === 'Paid' ? 'default' : 'destructive'} className={`ml-2 ${selectedStudent.status === 'Paid' ? 'bg-green-500' : ''}`}>
                      {selectedStudent.status === 'Paid' ? 'পরিশোধিত' : 'বাকি আছে'}
                    </Badge>
                  </div>
                  <div className="flex items-center"><strong>ভর্তির অবস্থা:</strong> 
                    <Badge 
                        variant={
                            (selectedStudent.enrollmentStatus || 'চলমান') === 'ড্রপ আউট' ? 'destructive' :
                            (selectedStudent.enrollmentStatus || 'চলমান') === 'সম্পন্ন' ? 'default' :
                            'secondary'
                        }
                        className={`ml-2 ${
                            (selectedStudent.enrollmentStatus || 'চলমান') === 'সম্পন্ন' ? 'bg-green-500' : 
                            (selectedStudent.enrollmentStatus || 'চলমান') === 'চলমান' ? 'bg-accent' : ''
                        }`}
                    >
                        {selectedStudent.enrollmentStatus || 'চলমান'}
                    </Badge>
                  </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">ভর্তির অবস্থা পরিবর্তন করুন</h4>
                <Select 
                    value={selectedStudent.enrollmentStatus || 'চলমান'}
                    onValueChange={handleEnrollmentStatusChange}
                >
                    <SelectTrigger className="w-full md:w-1/2">
                        <SelectValue placeholder="অবস্থা সিলেক্ট করুন" />
                    </SelectTrigger>
                    <SelectContent>
                        {enrollmentStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                                {status}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">নতুন পেমেন্ট যোগ করুন</h4>
                 <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="new-payment-amount">টাকার পরিমাণ</Label>
                            <Input id="new-payment-amount" type="text" inputMode="numeric" placeholder="টাকার পরিমাণ" value={newPaymentAmount} onChange={e => setNewPaymentAmount(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new-payment-method">পেমেন্ট মেথড</Label>
                            <Select value={newPaymentMethod} onValueChange={setNewPaymentMethod}>
                              <SelectTrigger id="new-payment-method">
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
                    <Button onClick={handleTakePayment}>পেমেন্ট সেভ করুন</Button>
                </div>
              </div>
              
              <Separator />

              <div>
                <h4 className="font-semibold mb-4">পেমেন্টের ইতিহাস</h4>
                {selectedStudent.payments?.length > 0 ? (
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
                          <TableCell className="text-right">৳{(payment.amount || 0).toLocaleString('bn-BD')}</TableCell>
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
