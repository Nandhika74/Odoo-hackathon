const StatusBadge = ({ status }) => {

  const colors = {
    Active: "#22C55E",
    Pending: "#F59E0B",
    Completed: "#3B82F6",
    Rejected: "#EF4444",
    Draft: "#64748B",
  };

  return (
    <span
      style={{
        background: colors[status] || "#CBD5E1",
        color: "#fff",
        padding: "6px 14px",
        borderRadius: "25px",
        fontSize: "12px",
        fontWeight: "600",
      }}
    >
      {status}
    </span>
  );
};

export default StatusBadge;