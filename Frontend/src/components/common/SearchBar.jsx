import { FaSearch } from "react-icons/fa";

const SearchBar = ({
  placeholder = "Search...",
  value,
  onChange,
}) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        width: "320px",
        background: "#fff",
        border: "1px solid #E2E8F0",
        borderRadius: "10px",
        padding: "10px 15px",
      }}
    >
      <FaSearch color="#64748B" />

      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          marginLeft: "10px",
          fontSize: "15px",
        }}
      />
    </div>
  );
};

export default SearchBar;