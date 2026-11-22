export default function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="alert alert-error" role="alert">
      <strong>Something went wrong.</strong> {message}
    </div>
  );
}
