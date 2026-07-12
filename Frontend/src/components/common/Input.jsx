const Input = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        marginBottom: "18px",
      }}
    >
      <label>{label}</label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #CBD5E1",
          fontSize: "14px",
        }}
      />
    </div>
  );
};

export default Input;