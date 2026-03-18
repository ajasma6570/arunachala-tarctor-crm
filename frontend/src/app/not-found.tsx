import Link from "next/link";
import "./globals.css";

export default function CRMNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center space-y-4">
      <h1 className="text-primary font-bold" style={{ fontSize: "80px" }}>
        {" "}
        404{" "}
      </h1>
      <p className="text-muted-foreground ">
        The page you are looking for does not exist in CRM.
      </p>
      <Link
        href="/dashboard"
        className="px-4  py-2 bg-primary text-white rounded"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
