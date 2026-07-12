const Select = ({
  label,
  options = [],
  value,
  onChange,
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

      <select
        value={value}
        onChange={onChange}
        style={{
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #CBD5E1",
        }}
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;