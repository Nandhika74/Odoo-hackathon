import Card from "../common/Card";
import { sustainabilityGoals } from "../../data/environmentalData";

const EnvironmentalGoals = () => {
  return (
    <Card>
      <h3>Sustainability Goals</h3>

      {sustainabilityGoals.map((goal) => (
        <div
          key={goal.id}
          style={{ marginTop: "20px" }}
        >
          <strong>{goal.title}</strong>

          <p>Target : {goal.target}</p>

          <progress
            value={goal.progress}
            max="100"
            style={{
              width: "100%",
              height: "10px",
            }}
          />

          <p>{goal.progress}% Completed</p>
        </div>
      ))}
    </Card>
  );
};

export default EnvironmentalGoals;