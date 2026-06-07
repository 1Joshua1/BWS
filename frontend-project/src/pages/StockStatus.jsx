import { useEffect, useState } from 'react';
import api from '../api';

export default function StockStatus() {
  const [stock, setStock] = useState({ ProductID: '', AvailableQuantity: 0, SoldQuantity: 0, RemainingQuantity: 0 });
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState([]);
  const [message, setMessage] = useState('');

  const loadProducts = async () => {
    const response = await api.get('/products');
    setProducts(response.data);
  };

  const loadStock = async () => {
    const response = await api.get('/stock');
    setStatus(response.data);
  };

  useEffect(() => { loadProducts(); loadStock(); }, []);

  const handleSubmit = async () => {
    await api.post('/stock', stock);
    setMessage('Stock status saved');
    setStock({ ProductID: '', AvailableQuantity: 0, SoldQuantity: 0, RemainingQuantity: 0 });
    loadStock();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Stock Status</h2>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Update Stock</h3>
          {message && <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-700">{message}</div>}
          <div className="space-y-3">
            <label className="block">
              <span>Product</span>
              <select
                value={stock.ProductID}
                onChange={(e) => setStock({ ...stock, ProductID: e.target.value })}
                className="mt-1 w-full rounded border px-3 py-2"
              >
                <option value="">Select product</option>
                {products.map(product => (
                  <option key={product.ProductID} value={product.ProductID}>{product.ProductName}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span>Available Quantity</span>
              <input
                type="number"
                value={stock.AvailableQuantity}
                onChange={(e) => setStock({ ...stock, AvailableQuantity: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Sold Quantity</span>
              <input
                type="number"
                value={stock.SoldQuantity}
                onChange={(e) => setStock({ ...stock, SoldQuantity: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Remaining Quantity</span>
              <input
                type="number"
                value={stock.RemainingQuantity}
                onChange={(e) => setStock({ ...stock, RemainingQuantity: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <button
              onClick={handleSubmit}
              className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
            >
              Save Stock
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Stock Report</h3>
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
                {status.map(item => (
                  <tr key={item.StockStatusID} className="border-b last:border-none">
                    <td className="py-2">{item.ProductName}</td>
                    <td className="py-2">{item.StoredQuantity}</td>
                    <td className="py-2">{item.SoldQuantity}</td>
                    <td className="py-2">{item.RemainingQuantity}</td>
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
