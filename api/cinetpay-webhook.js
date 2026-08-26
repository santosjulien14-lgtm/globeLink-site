// CinetPay appelle cette URL directement quand un paiement est confirmé.
// C'est ici que la commande devient officiellement "payée".

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const { cpm_trans_id, cpm_result } = req.body;

    if (cpm_result === '00') {
      console.log('✅ Paiement confirmé — transaction', cpm_trans_id);

      // À FAIRE ICI selon tes besoins, par exemple :
      // - enregistrer la commande comme payée dans Supabase
      // - notifier le client
    } else {
      console.log('❌ Paiement échoué ou annulé — transaction', cpm_trans_id);
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error('Erreur webhook CinetPay:', err);
    res.status(500).json({ error: err.message });
  }
}
