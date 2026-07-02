import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FolderKanban, MailCheck } from "lucide-react";

export default function VerifyEmail() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-2 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-primary/20">
          <FolderKanban className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">ActionBoard</h1>
      </div>
      <Card className="bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl text-center">
        <CardHeader className="space-y-4 pt-8">
          <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 flex items-center justify-center rounded-full mb-2">
            <MailCheck className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl">Verify your email</CardTitle>
          <CardDescription className="text-base pb-4">
            We've sent a verification link to your email address. Please click the link to activate your account.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center pb-8">
          <Link href="/sign-in">
            <Button variant="outline">Return to Sign In</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
