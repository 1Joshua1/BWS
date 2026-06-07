export default function Navigation({ current, setCurrent, onLogout }) {
  const menu = ['Products', 'Sales', 'StockStatus', 'Reports'];

  return (
    <nav className="bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="font-bold text-lg">BWS Dashboard</div>
      <div className="flex flex-wrap gap-2">
        {menu.map(item => (
          <button
            key={item}
            onClick={() => setCurrent(item)}
            className={`rounded px-3 py-2 text-sm ${current === item ? 'bg-slate-100 text-slate-900' : 'bg-slate-700 hover:bg-slate-600'}`}
          >
            {item}
          </button>
        ))}
        <button
          onClick={onLogout}
          className="rounded bg-rose-500 px-3 py-2 text-sm hover:bg-rose-400"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
