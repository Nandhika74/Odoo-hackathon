import Card from "../common/Card";
import { carbonTransactions } from "../../data/environmentalData";

const CarbonTransactionTable = () => {
  return (
    <Card>
      <h3>Carbon Transactions</h3>

      <table style={{ width: "100%", marginTop: "20px" }}>
        <thead>
          <tr>
            <th>Department</th>
            <th>Activity</th>
            <th>Emission</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {carbonTransactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>{transaction.department}</td>
              <td>{transaction.activity}</td>
              <td>{transaction.emission} kg</td>
              <td>{transaction.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};

export default CarbonTransactionTable;