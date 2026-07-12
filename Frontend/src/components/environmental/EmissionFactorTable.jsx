import Card from "../common/Card";
import { emissionFactors } from "../../data/environmentalData";

const EmissionFactorTable = () => {
  return (
    <Card>
      <h3>Emission Factors</h3>

      <table style={{ width: "100%", marginTop: "20px" }}>
        <thead>
          <tr>
            <th align="left">Source</th>
            <th align="left">Factor</th>
            <th align="left">Unit</th>
          </tr>
        </thead>

        <tbody>
          {emissionFactors.map((factor) => (
            <tr key={factor.id}>
              <td>{factor.source}</td>
              <td>{factor.factor}</td>
              <td>{factor.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};

export default EmissionFactorTable;