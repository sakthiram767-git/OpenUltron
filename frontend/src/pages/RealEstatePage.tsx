import { useMemo, useState, type FormEvent } from 'react';
import { Search, MapPin, BedDouble, Bath, Maximize2, Plus, Home, SlidersHorizontal, X } from 'lucide-react';

type Listing = {
  id: number; title: string; type: 'Buy' | 'Rent' | 'Sell'; location: string;
  price: number; beds: number; baths: number; area: number; image: string;
};

const initialListings: Listing[] = [
  { id: 1, title: 'Modern family villa', type: 'Buy', location: 'Nagercoil, Tamil Nadu', price: 8500000, beds: 3, baths: 3, area: 1850, image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&q=80' },
  { id: 2, title: 'Bright city apartment', type: 'Rent', location: 'Marthandam, Tamil Nadu', price: 18000, beds: 2, baths: 2, area: 1100, image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=80' },
  { id: 3, title: 'Peaceful independent house', type: 'Buy', location: 'Kuzhithurai, Tamil Nadu', price: 5200000, beds: 2, baths: 2, area: 1400, image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900&q=80' },
];

const money = (amount: number, type: Listing['type']) => {
  if (type === 'Rent') return `₹${amount.toLocaleString('en-IN')}/month`;
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  return `₹${(amount / 100000).toFixed(0)} Lakhs`;
};

export function RealEstatePage() {
  const [listings, setListings] = useState(initialListings);
  const [tab, setTab] = useState<'All' | 'Buy' | 'Rent' | 'Sell'>('All');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', location: '', price: '', type: 'Sell' as Listing['type'], beds: '2', baths: '2', area: '' });

  const visible = useMemo(() => listings.filter((item) => {
    const matchesTab = tab === 'All' || item.type === tab;
    const search = query.trim().toLowerCase();
    const matchesQuery = !search || item.title.toLowerCase().includes(search) || item.location.toLowerCase().includes(search);
    return matchesTab && matchesQuery;
  }), [listings, tab, query]);

  const addListing = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.location.trim() || !form.price || !form.area) return;
    setListings((current) => [{
      id: Date.now(), title: form.title.trim(), location: form.location.trim(), type: form.type,
      price: Number(form.price), beds: Number(form.beds), baths: Number(form.baths), area: Number(form.area),
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80',
    }, ...current]);
    setForm({ title: '', location: '', price: '', type: 'Sell', beds: '2', baths: '2', area: '' });
    setShowForm(false);
    setTab('All');
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 py-6 md:px-8" style={{ color: 'var(--color-text)' }}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              <Home size={15} /> Property workspace
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Real Estate</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>Find, manage and showcase property listings.</p>
          </div>
          <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium" style={{ background: 'var(--color-accent)', color: '#fff' }}>
            <Plus size={17} /> Add property
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Available listings', value: listings.length.toString() },
            { label: 'For sale', value: listings.filter((x) => x.type === 'Buy' || x.type === 'Sell').length.toString() },
            { label: 'For rent', value: listings.filter((x) => x.type === 'Rent').length.toString() },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl p-4 border" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{stat.label}</p>
              <p className="text-2xl font-semibold mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex items-center gap-2 rounded-xl border px-3 py-2.5 flex-1" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
            <Search size={17} style={{ color: 'var(--color-text-tertiary)' }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by property or location..." className="bg-transparent outline-none w-full text-sm" />
          </div>
          <div className="flex items-center gap-1 rounded-xl p-1 border" style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-secondary)' }}>
            {(['All', 'Buy', 'Rent', 'Sell'] as const).map((item) => (
              <button key={item} onClick={() => setTab(item)} className="rounded-lg px-4 py-2 text-sm" style={{ background: tab === item ? 'var(--color-accent-subtle)' : 'transparent', color: tab === item ? 'var(--color-text)' : 'var(--color-text-secondary)' }}>{item}</button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Property listings <span className="text-sm font-normal" style={{ color: 'var(--color-text-tertiary)' }}>({visible.length})</span></h2>
          <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}><SlidersHorizontal size={14} /> Recent listings</span>
        </div>

        {visible.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visible.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-secondary)' }}>
                <div className="relative h-48">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-medium bg-black/65 text-white">{item.type === 'Buy' ? 'For sale' : item.type === 'Rent' ? 'For rent' : 'New listing'}</span>
                </div>
                <div className="p-4">
                  <p className="text-lg font-semibold">{money(item.price, item.type)}</p>
                  <h3 className="font-medium mt-1">{item.title}</h3>
                  <p className="flex items-center gap-1 text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}><MapPin size={14} /> {item.location}</p>
                  <div className="flex items-center gap-4 border-t mt-4 pt-3 text-xs" style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }}>
                    <span className="inline-flex items-center gap-1"><BedDouble size={14} /> {item.beds} beds</span>
                    <span className="inline-flex items-center gap-1"><Bath size={14} /> {item.baths} baths</span>
                    <span className="inline-flex items-center gap-1"><Maximize2 size={13} /> {item.area} sq.ft</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border p-10 text-center" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>No properties match your search.</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowForm(false)}>
          <form onSubmit={addListing} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border p-5 space-y-4 max-h-[90vh] overflow-y-auto" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Add a property</h2>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X size={19} /></button>
            </div>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Property title" className="w-full rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }} />
            <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location / address" className="w-full rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }} />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Listing['type'] })} className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}><option>Sell</option><option>Buy</option><option>Rent</option></select>
              <input required type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price (₹)" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }} />
              <input required type="number" min="0" value={form.beds} onChange={(e) => setForm({ ...form, beds: e.target.value })} placeholder="Bedrooms" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }} />
              <input required type="number" min="0" value={form.baths} onChange={(e) => setForm({ ...form, baths: e.target.value })} placeholder="Bathrooms" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }} />
              <input required type="number" min="1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="Area (sq.ft)" className="col-span-2 rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }} />
            </div>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>This first version stores new listings in the current app session only.</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-lg px-4 py-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Cancel</button>
              <button type="submit" className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: 'var(--color-accent)' }}>Save property</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
