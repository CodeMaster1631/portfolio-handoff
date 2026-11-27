import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="frame inner-page">
      <h1>Page not found.</h1>
      <p className="page-intro">The page you’re looking for may have moved.</p>
      <p className="mt-8"><Link href="/work" className="button primary">Browse projects</Link></p>
    </div>
  );
}
