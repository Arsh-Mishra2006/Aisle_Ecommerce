import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Button from "../components/Button.jsx";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md flex-col items-center justify-center px-4 text-center">
      <Compass size={48} className="text-neutral-300 dark:text-neutral-700" />
      <h1 className="mt-4 text-3xl font-bold">404</h1>
      <p className="mt-2 text-neutral-500 dark:text-neutral-400">
        We couldn't find the page you're looking for.
      </p>
      <Link to="/">
        <Button className="mt-6">Back to home</Button>
      </Link>
    </div>
  );
}
