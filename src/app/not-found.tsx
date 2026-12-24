import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page-narrow">
      <h1 className="mb-3">This page doesn&apos;t exist</h1>
      <p className="mb-6">The link may be old or mistyped.</p>
      <Link href="/board" className="btn btn-main">Find a cab</Link>
    </div>
  );
}
