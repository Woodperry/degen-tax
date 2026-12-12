import Link from 'next/link';

export default function ErrorBox({ message }: { message: string }) {
  return (
    <div className="sheet">
      <div className="empty">
        <h2>Return could not be processed</h2>
        <p>{message}</p>
        <Link className="file" href="/">
          Back to the form
        </Link>
      </div>
    </div>
  );
}
