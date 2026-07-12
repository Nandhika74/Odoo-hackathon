import Card from "../common/Card";

const ScoreCard = ({ title, value, color }) => {
  return (
    <Card>
      <h4 style={{ color: "#64748B", marginBottom: "10px" }}>
        {title}
      </h4>

      <h2 style={{ color }}>
        {value}
      </h2>
    </Card>
  );
};

export default ScoreCard;