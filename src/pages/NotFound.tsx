import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center space-y-3">
        <h1 className="text-5xl font-semibold">404</h1>
        <p className="text-muted-foreground">
          The page you’re looking for doesn’t exist.
        </p>
        <Link
          to="/"
          className="text-primary hover:underline"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
