export type Payment = {
  date: string;
  amount: number;
};

export type Student = {
  id: string;
  name: string;
  mobile: string;
  course: string;
  totalFee: number;
  paid: number;
  due: number;
  status: 'Paid' | 'Due';
  payments: Payment[];
};

export const students: Student[] = [];

export type Transaction = {
    date: string;
    source: string;
    description: string;
    amount: number;
    method?: 'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক';
}

export const incomeData: Transaction[] = [];

export const expenseData: Transaction[] = [];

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
export const paymentMethods = ["ক্যাশ", "বিকাশ/নগদ", "ব্যাংক"];

export const monthlyReportText = ``;
