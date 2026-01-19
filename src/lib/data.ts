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

export const students: Student[] = [
  { id: "ST-101", name: "রহিম উদ্দিন", mobile: "01700000001", course: "Office App", totalFee: 3000, paid: 3000, due: 0, status: 'Paid', payments: [
    { date: '10-11-2025', amount: 3000 }
  ] },
  { id: "ST-102", name: "করিম মিয়া", mobile: "01700000002", course: "Web Design", totalFee: 10000, paid: 5000, due: 5000, status: 'Due', payments: [
    { date: '15-11-2025', amount: 2500 },
    { date: '05-12-2025', amount: 2500 },
  ] },
  { id: "ST-103", name: "সেলিনা আক্তার", mobile: "01700000003", course: "Graphics Design", totalFee: 8000, paid: 8000, due: 0, status: 'Paid', payments: [
    { date: '20-11-2025', amount: 4000 },
    { date: '10-12-2025', amount: 4000 },
  ] },
  { id: "ST-104", name: "জামাল হোসেন", mobile: "01700000004", course: "Digital Marketing", totalFee: 12000, paid: 6000, due: 6000, status: 'Due', payments: [
    { date: '25-11-2025', amount: 6000 }
  ] },
];

export type Transaction = {
    date: string;
    source: string;
    description: string;
    amount: number;
    method?: 'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক';
}

export const incomeData: Transaction[] = [
    { date: "14-12-2025", source: "ভর্তি ফি", description: "নতুন ছাত্র (রাতুল)", amount: 500 },
    { date: "14-12-2025", source: "কোর্স ফি", description: "ব্যাচ ১০২", amount: 2000 },
    { date: "15-12-2025", source: "সার্টিফিকেট ফি", description: "ব্যাচ ৯৯", amount: 300 },
];

export const expenseData: Transaction[] = [
    { date: "14-12-2025", source: "ইন্টারনেট বিল", description: "", amount: 1000, method: 'বিকাশ/নগদ' },
    { date: "13-12-2025", source: "মার্কার ও কলম", description: "", amount: 200, method: 'ক্যাশ' },
    { date: "12-12-2025", source: "শিক্ষক/স্টাফ বেতন", description: "নভেম্বর মাস", amount: 15000, method: 'ব্যাংক' },
];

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

export const monthlyReportText = `
Monthly Financial Report for December 2025

Income:
- Admission Fees: BDT 15,000 (5 new students)
- Monthly Course Fees: BDT 55,000 (from various batches)
- Certificate Fees: BDT 2,000
- Other Project Work: BDT 8,000
Total Income: BDT 80,000

Expenses:
- Office Rent: BDT 10,000
- Staff Salaries (2 teachers, 1 admin): BDT 30,000
- Electricity Bill: BDT 2,500
- Internet Bill: BDT 1,000
- Printing & Photocopy: BDT 800
- Snacks & Refreshments: BDT 1,200
- Marketing (Facebook Ads): BDT 3,000
Total Expenses: BDT 48,500

Summary:
- Total Income: BDT 80,000
- Total Expenses: BDT 48,500
- Net Profit: BDT 31,500

Notes:
- Student enrollment increased by 5% this month compared to last month.
- Marketing expenses resulted in a higher number of inquiries.
- Salaries were slightly higher due to a one-time bonus.
`;
