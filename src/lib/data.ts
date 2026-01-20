import { Timestamp } from "firebase/firestore";

export type Payment = {
  date: string;
  amount: number;
};

export type Student = {
  docId?: string; // Firestore document ID
  id: string;
  name: string;
  fatherName: string;
  mobile: string;
  age: number;
  education: string;
  address: string;
  course: string;
  totalFee: number;
  paid: number;
  due: number;
  status: 'Paid' | 'Due';
  enrollmentStatus: 'চলমান' | 'সম্পন্ন' | 'ড্রপ আউট';
  payments: Payment[];
  createdAt: Timestamp;
};

export type Transaction = {
    docId?: string; // Firestore document ID
    type: 'income' | 'expense';
    createdAt: Timestamp;
    source: string;
    description: string;
    amount: number;
    method: 'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক';
    date: string; // The original date string from user input
}

export type OnlineApplication = {
  docId?: string;
  name: string;
  fatherName: string;
  mobile: string;
  age: number;
  education: string;
  address: string;
  course: string;
  createdAt: Timestamp;
};

export const courses = [
  "কম্পিউটার অফিস এপ্লিকেশন",
  "মোটর ড্রাইভিং কাম অটোমেকানিক্স",
  "ইলেকট্রিক্যাল হাউজওয়ারিং",
  "প্লাম্বিং এন্ড পাইপ ফিটিং",
  "মেশিনারিজ এন্ড রড বাইন্ডিং",
  "মোটর ড্রাইভিং (হালকা)",
  "বুটিক",
  "বেসিক গ্রাফিক্স ডিজাইন",
  "ওয়েব ডেভেলপমেন্ট",
  "ডিজিটাল মার্কেটিং",
];

export const incomeSources = ["ভর্তি ফি", "মাসিক ফি", "সার্টিফিকেট ফি", "অন্যান্য"];
export const expenseCategories = ["অফিস ভাড়া", "শিক্ষক/স্টাফ বেতন", "বিদ্যুৎ বিল", "ইন্টারনেট বিল", "প্রিন্টিং ও ফটোকপি", "নাস্তা ও আপ্যায়ন", "মার্কেটিং"];
export const paymentMethods: Array<'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক'> = ["ক্যাশ", "বিকাশ/নগদ", "ব্যাংক"];
export const enrollmentStatuses: Array<Student['enrollmentStatus']> = ['চলমান', 'সম্পন্ন', 'ড্রপ আউট'];


export const monthlyReportText = ``;

// These arrays are no longer used as the source of truth.
// Components will now fetch data from Firestore.
export const students: Student[] = [];
export const incomeData: any[] = [];
export const expenseData: any[] = [];
