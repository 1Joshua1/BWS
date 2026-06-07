import { useEffect, useState } from 'react';
import api from '../api';

export default function Reports() {
  const [sales, setSales] = useState([]);
  const [stock, setStock] = useState([]);

  const formatMoney = (value) => Number(value || 0).toFixed(2);

  useEffect(() => {
    const loadReports = async () => {
      const salesResponse = await api.get('/reports/sales');
      const stockResponse = await api.get('/reports/stock');
      setSales(salesResponse.data);
      setStock(stockResponse.data);
    };
    loadReports();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Reports</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Daily Sales Report</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Date</th>
                  <th className="py-2">Product</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(item => (
                  <tr key={item.SaleID} className="border-b last:border-none">
                    <td className="py-2">{item.SalesDate}</td>
                    <td className="py-2">{item.ProductName}</td>
                    <td className="py-2">{item.SoldQuantity}</td>
                    <td className="py-2">{Number(item.SoldTotalPrice || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Daily Stock Status Report</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Product</th>
                  <th className="py-2">Stored Qty</th>
                  <th className="py-2">Sold Qty</th>
                  <th className="py-2">Remaining</th>
                </tr>
              </thead>
              <tbody>
                {stock.map((item, idx) => (
                  <tr key={idx} className="border-b last:border-none">
                    <td className="py-2">{item.ProductName}</td>
                    <td className="py-2">{item.StoredQuantity}</td>
                    <td className="py-2">{item.SoldQuantity}</td>
                    <td className="py-2">{item.RemainingQuantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
