import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Trash2, X, Check, Phone, Mail, User } from "lucide-react";
import { getTontineDetail, addTontineMember, removeTontineMember } from "../utils/api";

const Members: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: ""
  });

  // Récupérer les détails du groupe et ses membres
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (!groupId) {
          throw new Error("ID du groupe non trouvé");
        }
        const data = await getTontineDetail(groupId) as { members: any[] };
        setMembers(data.members || []);
      } catch (err) {
        console.error("Erreur chargement membres:", err);
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [groupId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddMember = async () => {
    try {
      if (!formData.name.trim() || !formData.phone.trim()) {
        alert("Veuillez remplir tous les champs");
        return;
      }

      if (!groupId) {
        throw new Error("ID du groupe non trouvé");
      }
      await addTontineMember(groupId, formData);
      
      // Rafraîchir la liste
      const data = await getTontineDetail(groupId) as { members: any[] };
      setMembers(data.members || []);
      
      setFormData({ name: "", phone: "" });
      setShowForm(false);
    } catch (err) {
      console.error("Erreur ajout membre:", err);
      alert("Erreur lors de l'ajout du membre");
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce membre ?")) {
      return;
    }

    try {
      if (!groupId) {
        throw new Error("ID du groupe non trouvé");
      }
      await removeTontineMember(groupId, memberId);
      
      // Rafraîchir la liste
      const data = await getTontineDetail(groupId) as { members: any[] };
      setMembers(data.members || []);
    } catch (err) {
      console.error("Erreur suppression membre:", err);
      alert("Erreur lors de la suppression du membre");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setFormData({ name: "", phone: "" });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des membres...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Membres</h1>
          <p className="text-gray-600">
            {members.length} membre{members.length > 1 ? "s" : ""} dans ce groupe
          </p>
        </div>
        
        {/* Bouton Ajouter (toujours visible) */}
        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-6 py-3 rounded-xl font-medium flex items-center transition-all ${
            showForm
              ? 'bg-red-100 text-red-700 hover:bg-red-200'
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          {showForm ? (
            <>
              <X className="w-5 h-5 mr-2" />
              Fermer
            </>
          ) : (
            <>
              <Plus className="w-5 h-5 mr-2" />
              + Ajouter un membre
            </>
          )}
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl shadow-md border border-green-200 p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">✨ Ajouter un nouveau membre</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du membre *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="Ex: Jean Dupont"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de téléphone *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="Ex: +229 97 45 67 89"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleAddMember}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center hover:shadow-lg transform hover:scale-105"
              >
                <Check className="w-5 h-5 mr-2" />
                ✓ Ajouter le membre
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium flex items-center justify-center"
              >
                <X className="w-5 h-5 mr-2" />
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Liste des membres */}
      {members.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Aucun membre dans ce groupe</p>
          <p className="text-gray-500 text-sm mt-2">Commencez par ajouter vos premiers membres</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {members.map((member, index) => (
            <div
              key={member._id || index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center flex-1">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-700 font-semibold text-lg mr-4">
                    {index + 1}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center text-gray-600 text-sm">
                        <Phone className="w-4 h-4 mr-2" />
                        {member.phone}
                      </div>
                      {member.email && (
                        <div className="flex items-center text-gray-600 text-sm">
                          <Mail className="w-4 h-4 mr-2" />
                          {member.email}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRemoveMember(member._id)}
                  className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Supprimer le membre"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Members;
