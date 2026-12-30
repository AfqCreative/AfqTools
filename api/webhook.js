// api/webhook.js - penerima webhook Lynk.id (tahap awal: terima + catat saja)
// BELUM cek tanda tangan Lynk. Jangan dipakai buat kasih kuota / lisensi dulu.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ message: 'Webhook AfqTools aktif' });
  }

  try {
    let body = req.body || {};
    if (typeof body === 'string') body = JSON.parse(body);

    const data = body.data || {};
    const order = data.message_data || {};
    const items = Array.isArray(order.items) ? order.items : [];

    console.log('[LYNK ORDER]', JSON.stringify({
      event: body.event || null,
      order_id: order.refId || null,
      nama: order.customer?.name || null,
      paket: items.map((i) => ({ nama: i.title, harga: i.price, qty: i.qty })),
      total: order.totals?.grandTotal ?? null,
      // nama field kode promo belum pasti, dicek lewat daftar field di bawah
      kode_promo: order.voucherCode || order.promoCode || order.couponCode || null,
    }));

    // Cuma nama field, tanpa isinya, supaya email / nomor HP tidak masuk log
    console.log('[LYNK FIELD]', daftarField(body).join(', '));
  } catch (err) {
    console.error('[LYNK ERROR] data tidak terbaca:', err.message);
    return res.status(400).json({ received: false });
  }

  return res.status(200).json({ received: true });
}

function daftarField(obj, awalan = '') {
  if (!obj || typeof obj !== 'object') return [];
  if (Array.isArray(obj)) return daftarField(obj[0], awalan + '[]');
  return Object.keys(obj).flatMap((k) => {
    const nama = awalan ? `${awalan}.${k}` : k;
    const isi = daftarField(obj[k], nama);
    return isi.length ? isi : [nama];
  });
}
