import { useEffect, useState } from 'react';
import api from '../api';

export default function Products() {
  const [product, setProduct] = useState({ ProductName: '', Category: '', Quantity: 0, UnitPrice: 0 });
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');

  const loadProducts = async () => {
    const response = await api.get('/products');
    setProducts(response.data);
  };

  useEffect(() => { loadProducts(); }, []);

  const handleSubmit = async () => {
    try {
      await api.post('/products', product);
      setMessage('Product inserted successfully');
      setProduct({ ProductName: '', Category: '', Quantity: 0, UnitPrice: 0 });
      loadProducts();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to insert product');
    }
  };

  const formatMoney = (value) => Number(value || 0).toFixed(2);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Products</h2>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Add Product</h3>
          {message && <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-700">{message}</div>}
          <div className="space-y-3">
            <label className="block">
              <span>Product Name</span>
              <input
                value={product.ProductName}
                onChange={(e) => setProduct({ ...product, ProductName: e.target.value })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Category</span>
              <input
                value={product.Category}
                onChange={(e) => setProduct({ ...product, Category: e.target.value })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Quantity</span>
              <input
                type="number"
                value={product.Quantity}
                onChange={(e) => setProduct({ ...product, Quantity: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <label className="block">
              <span>Unit Price</span>
              <input
                type="number"
                step="0.01"
                value={product.UnitPrice}
                onChange={(e) => setProduct({ ...product, UnitPrice: Number(e.target.value) })}
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>
            <button onClick={handleSubmit} className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Save Product</button>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-3">Product List</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Name</th>
                  <th className="py-2">Category</th>
                  <th className="py-2">Quantity</th>
                  <th className="py-2">Unit Price</th>
                  <th className="py-2">Total Price</th>
                </tr>
              </thead>
              <tbody>
                {products.map(item => (
                  <tr key={item.ProductID} className="border-b last:border-none">
                    <td className="py-2">{item.ProductName}</td>
                    <td className="py-2">{item.Category}</td>
                    <td className="py-2">{item.Quantity}</td>
                    <td className="py-2">{formatMoney(item.UnitPrice)}</td>
                    <td className="py-2">{formatMoney(item.TotalPrice)}</td>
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
