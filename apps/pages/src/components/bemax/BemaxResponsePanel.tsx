interface BemaxResponsePanelProps {
  response: string;
  loading?: boolean;
}

export function BemaxResponsePanel({
  response,
  loading = false,
}: BemaxResponsePanelProps) {
  return (
    <section
      className="bemax-response-panel"
      style={{
        marginTop: "1rem",
        padding: "1rem",
        border: "1px solid #333",
        borderRadius: "8px",
        minHeight: "200px",
        background: "#111",
        color: "#fff",
      }}
    >
      <div
        style={{
          marginBottom: "0.5rem",
          fontWeight: 600,
        }}
      >
        BEEMAX Response
      </div>

      {loading ? (
        <div>Processing...</div>
      ) : (
        <pre
          style={{
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            margin: 0,
            fontFamily: "inherit",
          }}
        >
          {response || "Awaiting input..."}
        </pre>
      )}
    </section>
  );
}
