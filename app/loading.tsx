export default function Loading() {
  return (
    <section className="wrap menu" role="status">
      <h3>Loading…</h3>
      <div className="grid skeleton" aria-hidden="true">
        <div /><div /><div />
      </div>
    </section>
  );
}
