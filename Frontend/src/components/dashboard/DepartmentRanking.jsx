import Card from "../common/Card";
import { departmentRanking } from "../../data/dashboardData";

const DepartmentRanking = () => {
  return (
    <Card>
      <h3 style={{ marginBottom: "20px" }}>Department Ranking</h3>

      {departmentRanking.map((dept, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "12px 0",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <span>{dept.department}</span>

          <strong>{dept.score}</strong>
        </div>
      ))}
    </Card>
  );
};

export default DepartmentRanking;