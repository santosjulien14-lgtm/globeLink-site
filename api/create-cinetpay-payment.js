// Cette fonction tourne sur le serveur Vercel, jamais dans le navigateur.
// La clé API CinetPay (CINETPAY_API_KEY) reste donc invisible pour les visiteurs.
//
// ⚠️ CE FICHIER NE FONCTIONNERA PAS TANT QUE :
// 1. Un compte marchand CinetPay n'a pas été créé (par un adulte, avec son
//    numéro MTN Money et sa pièce d'identité)
// 2. Les variables CINETPAY_API_KEY et CINETPAY_SITE_ID n'ont pas été
//    ajoutées dans les paramètres Vercel (Settings > Environment Variables)
//
// Documentation CinetPay : https://docs.cinetpay.com

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const { amount, description, customerName, customerPhone } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Montant invalide' });
    }

    const apiKey = process.env.CINETPAY_API_KEY;
    const siteId = process.env.CINETPAY_SITE_ID;

    if (!apiKey || !siteId) {
      return res.status(500).json({
        error: "Le paiement n'est pas encore configuré. Il manque les identifiants CinetPay côté serveur (CINETPAY_API_KEY et CINETPAY_SITE_ID à ajouter dans Vercel une fois le compte marchand créé)."
      });
    }

    const transactionId = 'GLOBELINK-' + Date.now();

    const cinetpayResponse = await fetch('https://api-checkout.cinetpay.com/v2/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apikey: apiKey,
        site_id: siteId,
        transaction_id: transactionId,
        amount: amount,
        currency: 'XOF',
        description: description || 'Réservation GlobeLink',
        customer_name: customerName || 'Client',
        customer_phone_number: customerPhone || '',
        notify_url: `${req.headers.origin}/api/cinetpay-webhook`,
        return_url: `${req.headers.origin}/?paiement=confirme`,
        channels: 'MOBILE_MONEY',
      }),
    });

    const data = await cinetpayResponse.json();

    if (data.code !== '201') {
      return res.status(400).json({ error: data.message || 'Erreur CinetPay' });
    }

    res.status(200).json({ paymentUrl: data.data.payment_url });
  } catch (err) {
    console.error('Erreur paiement CinetPay:', err);
    res.status(500).json({ error: err.message });
  }
}
