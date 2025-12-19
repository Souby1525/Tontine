import React, { useState } from 'react';
import { getTontineMembers, addTontineMember, IUser, INewMember } from '../utils/api';

interface GroupCardProps {
  group: {
    _id: string;
    name: string;
    members?: IUser[];
    cotisationAmount?: number;
    startDate?: string;
  };
}

const GroupCard: React.FC<GroupCardProps> = ({ group }) => {
  const [showMembers, setShowMembers] = useState(false);
  const [members, setMembers] = useState<IUser[]>(group.members || []);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleToggleMembers = async () => {
    if (!showMembers) {
      try {
        const data = await getTontineMembers(group._id);
        setMembers(data);
      } catch (err) {
        console.error("Erreur getTontineMembers:", err);
      }
    }
    setShowMembers(!showMembers);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName || !newMemberPhone) return;

    if (group.members && (group as any).maxMembers && group.members.length >= (group as any).maxMembers) {
      setMessage({ type: 'error', text: 'Le groupe a atteint le nombre maximum de membres.' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    try {
      setIsSubmitting(true);
      const newMember: INewMember = { name: newMemberName, phone: newMemberPhone };
      const addedMember = await addTontineMember(group._id, newMember);
      // Rafraîchir depuis le serveur pour garantir cohérence
      const refreshed = await getTontineMembers(group._id);
      setMembers(refreshed || [...members, addedMember]);
      setNewMemberName('');
      setNewMemberPhone('');
      setMessage({ type: 'success', text: 'Membre ajouté' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error("Erreur addTontineMember:", err);
      const errMsg = err?.response?.data?.message || err.message || "Erreur lors de l'ajout";
      setMessage({ type: 'error', text: errMsg });
      setTimeout(() => setMessage(null), 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{group.name}</h3>
          <p className="text-sm text-gray-600">{members.length} membres</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-gray-900">{group.cotisationAmount?.toLocaleString()} GNF</p>
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Actif
          </span>
        </div>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
        <div className="bg-green-500 h-2 rounded-full" style={{ width: `50%` }}></div>
      </div>
      <p className="text-xs text-gray-500">
        Début: {group.startDate ? new Date(group.startDate).toLocaleDateString('fr-FR') : '-'}
      </p>

      <button
        onClick={handleToggleMembers}
        className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
      >
        {showMembers ? 'Masquer les membres' : 'Voir les membres'}
      </button>

      {showMembers && (
        <div className="mt-4 border-t pt-3">
          <ul className="mb-3">
            {members.length === 0 ? (
              <li className="text-gray-500 text-sm">Aucun membre pour l'instant</li>
            ) : (
              members.map((member) => (
                <li key={member._id} className="text-gray-700 text-sm">{member.name}</li>
              ))
            )}
          </ul>

          <form onSubmit={handleAddMember} className="flex gap-2">
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="Nom du membre"
              className="border rounded-md px-2 py-1 flex-1 text-sm"
              required
            />
            <input
              type="tel"
              value={newMemberPhone}
              onChange={(e) => setNewMemberPhone(e.target.value)}
              placeholder="Téléphone"
              className="border rounded-md px-2 py-1 flex-1 text-sm"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Ajout...' : 'Ajouter'}
            </button>
          </form>
          {message && (
            <p className={`mt-2 text-sm ${message.type === 'error' ? 'text-red-600' : 'text-green-600'}`}>{message.text}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default GroupCard;
