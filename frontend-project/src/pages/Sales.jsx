import { useEffect, useState } from 'react';
import api from '../api';

export default function Sales() {
  const [sale, setSale] = useState({ ProductID: '', SoldQuantity: 0, SoldUnitPrice: 0, SalesDate: '' });
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [message, setMessage] = useState('');

  const loadProducts = async () => {
    const response = await api.get('/products');
    setProducts(response.data);
  };

  const loadSales = async () => {
    const response = await api.get('/sales');
    setSales(response.data);
  };

  useEffect(() => { loadProducts(); loadSales(); }, []);

  const handleSubmit = async () => {
    try {
      await api.post('/sales', sale);
      setMessage('Sale recorded successfully');
      setSale({ ProductID: '', SoldQuantity: 0, SoldUnitPrice: 0, SalesDate: '' });
      loadSales();
      loadProducts();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to record sale');
    }
  };

  const formatMoney = (value) => Number(value || 0).toFixed(2);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Sales</h2>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Record Sale</h3>
          {message && <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-700">{message}</div>}
          <div className="space-y-3">
            <label className="block">
              <span>Product</span>
              <select
                value={sale.ProductID}
                onChange={(e) => setSale({ ...sale, ProductID: e.target.value })}
                className="mt-1 w-full rounded border px-3 py-2"
              >
                <option value="">Select product</option>
                {products.map(product => (
                  <option key={product.ProductID} value={product.ProductID}>{product.ProductName}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span>Sold Quantity</span>
              <input
                type="number"
                value={sale.SoldQuantity}
                onChange={(e) => setSale({ ...sale, SoldQuantity: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Sold Unit Price</span>
              <input
                type="number"
                step="0.01"
                value={sale.SoldUnitPrice}
                onChange={(e) => setSale({ ...sale, SoldUnitPrice: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Sales Date</span>
              <input
                type="date"
                value={sale.SalesDate}
                onChange={(e) => setSale({ ...sale, SalesDate: e.target.value })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <button
              onClick={handleSubmit}
              className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
            >
              Save Sale
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Sales History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Product</th>
                  <th className="py-2">Quantity</th>
                  <th className="py-2">Unit Price</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(item => (
                  <tr key={item.SaleID} className="border-b last:border-none">
                    <td className="py-2">{item.ProductName}</td>
                    <td className="py-2">{item.SoldQuantity}</td>
                    <td className="py-2">{formatMoney(item.SoldUnitPrice)}</td>
                    <td className="py-2">{formatMoney(item.SoldTotalPrice)}</td>
                    <td className="py-2">{item.SalesDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
