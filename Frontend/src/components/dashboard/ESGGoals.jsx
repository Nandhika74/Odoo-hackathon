import Card from "../common/Card";
import { esgGoals } from "../../data/dashboardData";

const ESGGoals = () => {
  return (
    <Card>
      <h3 style={{ marginBottom: "20px" }}>ESG Goals</h3>

      {esgGoals.map((goal, index) => (
        <div key={index} style={{ marginBottom: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
            }}
          >
            <span>{goal.goal}</span>
            <strong>{goal.progress}%</strong>
          </div>

          <div
            style={{
              width: "100%",
              height: "8px",
              background: "#E5E7EB",
              borderRadius: "5px",
            }}
          >
            <div
              style={{
                width: `${goal.progress}%`,
                height: "100%",
                background: "#16A34A",
                borderRadius: "5px",
              }}
            />
          </div>
        </div>
      ))}
    </Card>
  );
};

export default ESGGoals;