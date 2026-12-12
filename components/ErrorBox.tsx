import Link from 'next/link';

export default function ErrorBox({ message }: { message: string }) {
  return (
    <div className="empty">
      <h2>Couldn&apos;t run the numbers.</h2>
      <p>{message}</p>
      <Link className="btn" href="/">
        Back
      </Link>
    </div>
  );
}
