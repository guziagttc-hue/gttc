"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OnlineApplication } from "@/lib/data";
import { FileText } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { format } from "date-fns";

export default function OnlineApplicationsPage() {
  const firestore = useFirestore();

  const applicationsQuery = useMemo(() => (
    firestore ? query(collection(firestore, "onlineApplications"), orderBy('createdAt', 'desc')) : null
  ), [firestore]);

  const { data: applications, loading } = useCollection<OnlineApplication>(applicationsQuery);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            অনলাইন আবেদনসমূহ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>আবেদনের তারিখ</TableHead>
                <TableHead>নাম</TableHead>
                <TableHead>পিতার নাম</TableHead>
                <TableHead>মোবাইল</TableHead>
                <TableHead>কোর্স</TableHead>
                <TableHead>ঠিকানা</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={6} className="text-center">লোড হচ্ছে...</TableCell></TableRow>}
              {!loading && applications?.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center">কোনো আবেদন পাওয়া যায়নি।</TableCell></TableRow>
              )}
              {applications?.map((app) => (
                <TableRow key={app.docId}>
                  <TableCell>{app.createdAt ? format(app.createdAt.toDate(), "dd-MM-yyyy") : 'N/A'}</TableCell>
                  <TableCell className="font-medium">{app.name}</TableCell>
                  <TableCell>{app.fatherName}</TableCell>
                  <TableCell>{app.mobile}</TableCell>
                  <TableCell>{app.course}</TableCell>
                  <TableCell>{app.address}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
