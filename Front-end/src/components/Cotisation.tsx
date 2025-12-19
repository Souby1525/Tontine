import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCotisations, addCotisation } from '../utils/api';

const Cotisation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [cotisations, setCotisations] = useState<any[]>([]);
  const [amount, setAmount] = useState<number | ''>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!id) return setLoading(false);
      setLoading(true);
      try {
        const data = await getCotisations(id);
        setCotisations(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Erreur getCotisations:', err);
        setCotisations([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !amount) return;
    try {
      await addCotisation(id, Number(amount));
      const data = await getCotisations(id);
      setCotisations(Array.isArray(data) ? data : []);
      setAmount('');
      alert('Cotisation ajoutée');
    } catch (err) {
      console.error('Erreur addCotisation:', err);
      alert('Erreur lors de l\'ajout');
    }
  };

  if (loading) return <div>Chargement des cotisations...</div>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">Cotisations</h2>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
          placeholder="Montant"
          className="px-3 py-2 border rounded"
        />
        <button type="submit" className="px-3 py-2 bg-green-600 text-white rounded">Ajouter</button>
      </form>

      <ul className="space-y-2">
        {cotisations.length === 0 ? (
          <li className="text-gray-500">Aucune cotisation pour l'instant</li>
        ) : (
          cotisations.map((c) => (
            <li key={c._id || c.id} className="p-3 border rounded">
              <div className="flex justify-between">
                <div>
                  <div className="font-medium">{c.user?.name || 'Utilisateur'}</div>
                  <div className="text-sm text-gray-600">{new Date(c.createdAt || c.date).toLocaleString()}</div>
                </div>
                <div className="font-semibold">{c.amount?.toLocaleString()} GNF</div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default Cotisation;
