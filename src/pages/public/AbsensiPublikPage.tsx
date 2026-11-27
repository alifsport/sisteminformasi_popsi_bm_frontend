import { useState, useEffect, useCallback } from 'react';
import apiClient from '../../api/client';

interface Lokasi { id: string; nama: string; kota?: string; }
interface Jadwal { id: string; judul_materi: string; hari?: string; jam_mulai: string; jam_selesai: string; tipe_latihan: string; }
interface Sesi {
  tanggal: string; total: number; hadir: number; izin?: number; sakit: number; alpa: number; terlambat: number;
}
interface Absen {
  id_anggota: string; nama_lengkap: string; sabuk: string; status: string; keterangan?: string;
}

const STATUS_COLORS: Record<string, string> = {
  Hadir: 'bg-green-500', Izin: 'bg-yellow-500', Sakit: 'bg-purple-500', Alpa: 'bg-red-500', Terlambat: 'bg-orange-500',
};

function formatTanggal(tgl: string): string {
  return new Date(tgl + 'T00:00:00').toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function AbsensiPublikPage() {
  const [lokasiList, setLokasiList] = useState<Lokasi[]>([]);
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [sesiList, setSesiList] = useState<Sesi[]>([]);
  const [absenList, setAbsenList] = useState<Absen[]>([]);

  const [lokasiId, setLokasiId] = useState('');
  const [jadwalId, setJadwalId] = useState('');
  const [tanggal, setTanggal] = useState('');

  const [loadingJadwal, setLoadingJadwal] = useState(false);
  const [loadingSesi, setLoadingSesi] = useState(false);
  const [loadingAbsen, setLoadingAbsen] = useState(false);

  // Lokasi
  useEffect(() => {
    apiClient.get('/public/lokasi')
      .then(res => setLokasiList(res.data?.data || []))
      .catch(() => {});
  }, []);

  // Jadwal saat lokasi berubah
  useEffect(() => {
    setJadwalList([]); setJadwalId(''); setSesiList([]); setTanggal(''); setAbsenList([]);
    if (!lokasiId) return;
    setLoadingJadwal(true);
    apiClient.get('/public/jadwal', { params: { lokasi_id: lokasiId } })
      .then(res => setJadwalList(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoadingJadwal(false));
  }, [lokasiId]);

  // Sesi tanggal saat jadwal berubah
  useEffect(() => {
    setSesiList([]); setTanggal(''); setAbsenList([]);
    if (!jadwalId) return;
    setLoadingSesi(true);
    apiClient.get('/public/tanggal', { params: { jadwal_id: jadwalId } })
      .then(res => setSesiList(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoadingSesi(false));
  }, [jadwalId]);

  // Data absensi saat tanggal dipilih
  const loadAbsensi = useCallback(() => {
    setAbsenList([]);
    if (!jadwalId || !tanggal) return;
    setLoadingAbsen(true);
    apiClient.get('/public/absensi', { params: { jadwal_id: jadwalId, tanggal } })
      .then(res => setAbsenList(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoadingAbsen(false));
  }, [jadwalId, tanggal]);

  useEffect(() => { loadAbsensi(); }, [loadAbsensi]);

  const selectedJadwal = jadwalList.find(j => j.id === jadwalId) || null;
  const selectedSesi = sesiList.find(s => s.tanggal.slice(0, 10) === tanggal) || null;

  const selectClass = 'h-11 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50/50 px-3.5 pr-10 text-[14px] text-gray-800 transition-all duration-150 hover:border-gray-300 hover:bg-white focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/15';
  const chevron = <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3"><svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-4 py-8 text-white">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-bold tracking-tight">📋 Data Absensi Publik</h1>
          <p className="mt-1 text-cyan-100">Informasi kehadiran latihan Pencak Silat POPSI Bhayu Manunggal</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-5 px-4 py-6">
        {/* Filter */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-gray-800">Pilih Lokasi, Jadwal & Tanggal</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-gray-600">Lokasi Tempat Latihan</label>
              <div className="relative">
                <select value={lokasiId} onChange={e => setLokasiId(e.target.value)} className={selectClass}>
                  <option value="">Pilih Lokasi</option>
                  {lokasiList.map(l => <option key={l.id} value={l.id}>{l.nama}{l.kota ? ` — ${l.kota}` : ''}</option>)}
                </select>
                {chevron}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-gray-600">Jadwal Latihan</label>
              <div className="relative">
                <select value={jadwalId} onChange={e => setJadwalId(e.target.value)} disabled={!lokasiId || loadingJadwal} className={selectClass + ' disabled:opacity-50'}>
                  <option value="">{loadingJadwal ? 'Memuat...' : 'Pilih Jadwal'}</option>
                  {jadwalList.map(j => (
                    <option key={j.id} value={j.id}>{j.judul_materi}{j.hari ? ` — ${j.hari}` : ''}</option>
                  ))}
                </select>
                {chevron}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-gray-600">Tanggal Latihan</label>
              <div className="relative">
                <select value={tanggal} onChange={e => setTanggal(e.target.value)} disabled={!jadwalId || loadingSesi} className={selectClass + ' disabled:opacity-50'}>
                  <option value="">{loadingSesi ? 'Memuat...' : sesiList.length === 0 && jadwalId ? 'Belum ada absensi' : 'Pilih Tanggal'}</option>
                  {sesiList.map(s => (
                    <option key={s.tanggal} value={s.tanggal.slice(0, 10)}>{formatTanggal(s.tanggal.slice(0, 10))}</option>
                  ))}
                </select>
                {chevron}
              </div>
            </div>
          </div>

          {/* Info jadwal */}
          {selectedJadwal && (
            <div className="mt-4 rounded-lg bg-cyan-50 px-3 py-2 text-sm text-cyan-800">
              📌 <span className="font-medium">{selectedJadwal.judul_materi}</span>
              {selectedJadwal.hari && <span> — {selectedJadwal.hari}</span>}
              <span className="text-cyan-600"> — {new Date(selectedJadwal.jam_mulai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} s/d {new Date(selectedJadwal.jam_selesai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
        </div>

        {/* Ringkasan sesi */}
        {selectedSesi && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            {[
              { label: 'Total', value: selectedSesi.total, color: 'text-gray-800' },
              { label: 'Hadir', value: selectedSesi.hadir, color: 'text-green-600' },
              { label: 'Izin', value: selectedSesi.izin ?? 0, color: 'text-yellow-600' },
              { label: 'Sakit', value: selectedSesi.sakit, color: 'text-purple-600' },
              { label: 'Alpa', value: selectedSesi.alpa, color: 'text-red-600' },
              { label: 'Terlambat', value: selectedSesi.terlambat, color: 'text-orange-600' },
            ].map(s => (
              <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabel absensi */}
        {tanggal && (
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-5 py-3">
              <h3 className="text-base font-semibold text-gray-800">📅 {formatTanggal(tanggal)}</h3>
            </div>
            <div className="overflow-x-auto">
              {loadingAbsen ? (
                <div className="py-8 text-center text-gray-400">Memuat data absensi...</div>
              ) : absenList.length === 0 ? (
                <div className="py-8 text-center text-gray-400">
                  <div className="text-lg mb-1">📋</div>
                  Belum ada data absensi pada tanggal ini
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">No</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">ID Anggota</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">Nama Anggota</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">Sabuk</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {absenList.map((a, idx) => (
                      <tr key={a.id_anggota} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-4 py-3 text-gray-400 text-[13px]">{idx + 1}</td>
                        <td className="px-4 py-3 text-[13px] text-gray-500 font-mono">{a.id_anggota}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{a.nama_lengkap}</td>
                        <td className="px-4 py-3 text-[13px] text-gray-600">{(a.sabuk || '').replace(/_/g, ' ')}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-[12px] font-medium text-white ${STATUS_COLORS[a.status] || 'bg-gray-400'}`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[13px] text-gray-600">{a.keterangan || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {!tanggal && (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="text-3xl mb-2">🏟️</div>
            <p className="text-gray-400">Pilih lokasi, jadwal, dan tanggal untuk melihat data absensi</p>
          </div>
        )}

        {/* Footer */}
        <p className="pb-6 text-center text-xs text-gray-400">
          SIPBM — Sistem Informasi Pencak Silat POPSI Bhayu Manunggal
        </p>
      </div>
    </div>
  );
}
