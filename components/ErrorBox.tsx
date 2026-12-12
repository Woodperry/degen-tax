import Link from 'next/link';

export default function ErrorBox({ message }: { message: string }) {
  return (
    <div className="empty">
      <h1>Couldn&apos;t run the numbers</h1>
      <p>{message}</p>
      <Link className="pill-btn" href="/">
        Back to the start
      </Link>
    </div>
  );
}
