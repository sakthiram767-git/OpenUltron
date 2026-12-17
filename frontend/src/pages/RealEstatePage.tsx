import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ArrowLeft, Search, MapPin, BedDouble, Bath, Maximize2, Plus, Home, SlidersHorizontal, X, Pencil, Trash2, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router';
import { auth, db } from '../lib/firebase';

type Listing = {
  id: string; title: string; type: 'Buy' | 'Rent' | 'Sell'; location: string;
  price: number; beds: number; baths: number; area: number; image: string;
  createdBy?: string;
};
type ListingForm = { title: string; location: string; price: string; type: Listing['type']; beds: string; baths: string; area: string; image: string };
const blankForm: ListingForm = { title: '', location: '', price: '', type: 'Sell', beds: '2', baths: '2', area: '', image: '' };
const fallbackImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80';
const money = (amount: number, type: Listing['type']) => {
  if (type === 'Rent') return `₹${amount.toLocaleString('en-IN')}/month`;
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  return `₹${(amount / 100000).toFixed(0)} Lakhs`;
};

export function RealEstatePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [tab, setTab] = useState<'All' | 'Buy' | 'Rent' | 'Sell'>('All');
  const [queryText, setQueryText] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ListingForm>(blankForm);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const q = query(collection(db, 'properties'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setListings(snapshot.docs.map((item) => {
        const data = item.data();
        return {
          id: item.id, title: String(data.title ?? 'Untitled property'),
          type: (['Buy', 'Rent', 'Sell'].includes(data.type) ? data.type : 'Sell') as Listing['type'],
          location: String(data.location ?? data.city ?? 'Location not specified'),
          price: Number(data.price ?? 0), beds: Number(data.beds ?? 0), baths: Number(data.baths ?? 0),
          area: Number(data.area ?? 0), image: String(data.image ?? fallbackImage), createdBy: data.createdBy,
        };
      }));
      setLoading(false); setError('');
    }, (reason) => { setError(reason.message); setLoading(false); });
  }, []);

  const visible = useMemo(() => listings.filter((item) => {
    const matchesTab = tab === 'All' || item.type === tab;
    const search = queryText.trim().toLowerCase();
    return matchesTab && (!search || item.title.toLowerCase().includes(search) || item.location.toLowerCase().includes(search));
  }), [listings, tab, queryText]);

  const authenticate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (register) await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Authentication failed'); }
    finally { setBusy(false); }
  };
  const openNew = () => { setEditingId(null); setForm(blankForm); setError(''); setShowForm(true); };
  const openEdit = (item: Listing) => {
    setEditingId(item.id);
    setForm({ title: item.title, location: item.location, price: String(item.price), type: item.type, beds: String(item.beds), baths: String(item.baths), area: String(item.area), image: item.image });
    setError(''); setShowForm(true);
  };
  const saveListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !form.title.trim() || !form.location.trim() || Number(form.price) <= 0 || Number(form.area) <= 0) return;
    setBusy(true); setError('');
    const data = {
      title: form.title.trim(), location: form.location.trim(), type: form.type,
      price: Number(form.price), beds: Number(form.beds), baths: Number(form.baths),
      area: Number(form.area), image: form.image.trim() || fallbackImage, createdBy: user.uid,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editingId) await updateDoc(doc(db, 'properties', editingId), data);
      else await addDoc(collection(db, 'properties'), { ...data, createdAt: serverTimestamp() });
      setShowForm(false); setForm(blankForm); setEditingId(null); setTab('All');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save property'); }
    finally { setBusy(false); }
  };
  const removeListing = async (item: Listing) => {
    if (!user || item.createdBy !== user.uid || !window.confirm('Delete this property listing?')) return;
    setError('');
    try { await deleteDoc(doc(db, 'properties', item.id)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not delete property'); }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 py-6 md:px-8" style={{ color: 'var(--color-text)' }}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><div className="flex items-center gap-2 text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}><Home size={15}/> Property workspace</div><h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Real Estate</h1><p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>Find, manage and showcase property listings.</p></div>
          <div className="flex items-center gap-2">
            {user && <span className="text-xs max-w-36 truncate" style={{ color: 'var(--color-text-secondary)' }}>{user.email}</span>}
            {user ? <button onClick={() => void signOut(auth)} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm"><LogOut size={16}/> Sign out</button> : <button onClick={() => document.getElementById('property-login')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-xl border px-3 py-2.5 text-sm">Sign in</button>}
            <button onClick={openNew} disabled={!user} title={!user ? 'Sign in to add a property' : 'Add property'} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-40" style={{ background: 'var(--color-accent)', color: '#fff' }}><Plus size={17}/> Add property</button>
          </div>
        </div>

        {!user && <form id="property-login" onSubmit={authenticate} className="rounded-2xl border p-4 md:p-5 grid grid-cols-1 md:grid-cols-4 gap-3" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
          <div className="md:col-span-4 flex items-center justify-between gap-2"><div><h2 className="font-semibold">{register ? 'Create an account' : 'Sign in to manage listings'}</h2><p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Anyone can browse adverts. Sign in is required to add or manage your own listings.</p></div><button type="button" className="text-sm underline" onClick={() => setRegister((v) => !v)}>{register ? 'I have an account' : 'Create account'}</button></div>
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
          <input required minLength={6} type="password" autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (6+ characters)" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
          <button disabled={busy} type="submit" className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50" style={{ background: 'var(--color-accent)' }}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
          <div className="md:col-span-4 text-xs" style={{ color: 'var(--color-text-secondary)' }}>Use an email account you control. Never share your password.</div>
        </form>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[{ label: 'Available listings', value: listings.length.toString() }, { label: 'For sale', value: listings.filter((x) => x.type === 'Buy' || x.type === 'Sell').length.toString() }, { label: 'For rent', value: listings.filter((x) => x.type === 'Rent').length.toString() }].map((stat) => <div key={stat.label} className="rounded-2xl p-4 border" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}><p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{stat.label}</p><p className="text-2xl font-semibold mt-1">{stat.value}</p></div>)}
        </div>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex items-center gap-2 rounded-xl border px-3 py-2.5 flex-1" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}><Search size={17} style={{ color: 'var(--color-text-tertiary)'}/><input value={queryText} onChange={(e) => setQueryText(e.target.value)} placeholder="Search by property or location..." className="bg-transparent outline-none w-full text-sm"/></div>
          <div className="flex items-center gap-1 rounded-xl p-1 border overflow-x-auto" style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-secondary)' }}>{(['All', 'Buy', 'Rent', 'Sell'] as const).map((item) => <button key={item} onClick={() => setTab(item)} className="rounded-lg px-4 py-2 text-sm" style={{ background: tab === item ? 'var(--color-accent-subtle)' : 'transparent', color: tab === item ? 'var(--color-text)' : 'var(--color-text-secondary)' }}>{item}</button>)}</div>
        </div>
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Property listings <span className="text-sm font-normal" style={{ color: 'var(--color-text-tertiary)' }}>({visible.length})</span></h2><span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}><SlidersHorizontal size={14}/> Recent listings</span></div>
        {error && <p role="alert" className="rounded-lg border border-red-500/40 p-3 text-sm text-red-500">{error}</p>}
        {loading ? <p className="py-8 text-center text-sm">Loading properties…</p> : visible.length ? <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visible.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-secondary)' }}>
            <div className="relative h-48"><img src={item.image} alt={item.title} loading="lazy" className="w-full h-full object-cover"/><span className="absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-medium bg-black/65 text-white">{item.type === 'Rent' ? 'For rent' : 'For sale'}</span></div>
            <div className="p-4"><p className="text-lg font-semibold">{money(item.price, item.type)}</p><h3 className="font-medium mt-1">{item.title}</h3><p className="flex items-center gap-1 text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}><MapPin size={14}/>{item.location}</p>
              <div className="flex flex-wrap items-center gap-4 border-t mt-4 pt-3 text-xs" style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }}><span className="inline-flex items-center gap-1"><BedDouble size={14}/>{item.beds} beds</span><span className="inline-flex items-center gap-1"><Bath size={14}/>{item.baths} baths</span><span className="inline-flex items-center gap-1"><Maximize2 size={13}/>{item.area} sq.ft</span></div>
              {user && item.createdBy === user.uid && <div className="flex justify-end gap-2 mt-4"><button onClick={() => openEdit(item)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs"><Pencil size={13}/> Edit</button><button onClick={() => void removeListing(item)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs text-red-500"><Trash2 size={13}/> Delete</button></div>}
            </div>
          </article>)}
        </div> : <div className="rounded-2xl border p-10 text-center text-sm" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>No properties yet. Sign in and add the first listing.</div>}
      </div>
      {showForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowForm(false)}>
        <form onSubmit={saveListing} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border p-5 space-y-3 max-h-[90vh] overflow-y-auto" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editingId ? 'Edit property' : 'Add a property'}</h2><button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X size={19}/></button></div>
          <input required maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Property title" className="w-full rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
          <input required maxLength={200} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location / area" className="w-full rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
          <div className="grid grid-cols-2 gap-3"><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Listing['type'] })} className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}><option>Sell</option><option>Buy</option><option>Rent</option></select>
            <input required type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price (₹)" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
            <input required type="number" min="0" value={form.beds} onChange={(e) => setForm({ ...form, beds: e.target.value })} placeholder="Bedrooms" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
            <input required type="number" min="0" value={form.baths} onChange={(e) => setForm({ ...form, baths: e.target.value })} placeholder="Bathrooms" className="rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
            <input required type="number" min="1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="Area (sq.ft)" className="col-span-2 rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/></div>
          <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Property photo URL (optional)" className="w-full rounded-lg border px-3 py-2 bg-transparent" style={{ borderColor: 'var(--color-border)' }}/>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Photos use an image URL for now; Firebase Storage is not enabled.</p>
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg px-4 py-2 text-sm">Cancel</button><button disabled={busy} type="submit" className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50" style={{ background: 'var(--color-accent)' }}>{busy ? 'Saving…' : editingId ? 'Update property' : 'Save property'}</button></div>
        </form>
      </div>}
      {onPhoneBackButton(navigate)}
    </div>
  );
}
function onPhoneBackButton(navigate: ReturnType<typeof useNavigate>) {
  return <button onClick={() => navigate('/')} className="md:hidden fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full border px-4 py-3 shadow-lg" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}><ArrowLeft size={16}/> Ultron</button>;
}
