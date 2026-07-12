import Card from "../common/Card";
import { carbonSummary } from "../../data/environmentalData";

const CarbonReportCard = () => {
  return (
    <Card>
      <h3>Carbon Report Summary</h3>

      <h2>{carbonSummary.totalEmission} kg</h2>

      <p>
        Monthly Reduction :
        {carbonSummary.monthlyReduction}
      </p>

      <p>
        Target Achievement :
        {carbonSummary.targetAchievement}
      </p>
    </Card>
  );
};

export default CarbonReportCard;