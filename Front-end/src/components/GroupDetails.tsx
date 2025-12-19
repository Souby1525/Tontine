import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, DollarSign, Calendar, Plus, Trash2, Phone, X, Check } from "lucide-react";
import {
  getTontineDetail,
  addTontineMember,
  removeTontineMember
} from "../utils/api";

interface Member {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  userId?: string;
}

interface GroupData {
  id: string;
  name: string;
  description?: string;
  cotisationAmount: number;
  frequency: string;
  members: Member[];
  maxMembers?: number;
  status: string;
  progress: number;
  transactions: any[];
  createdAt: string;
  startDate: string;
}

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", phone: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Récupérer les détails dynamiques du groupe
  useEffect(() => {
    async function fetchGroup() {
      try {
        setLoading(true);
        console.log("Fetching group details for ID:", id); // Debug
        const data = await getTontineDetail(id as string);
        console.log("Received group data:", data); // Debug
        setGroup(data as GroupData);
        setError("");
      } catch (e: any) {
        console.error("Full error object:", e); // Debug
        const errorMsg = e.response?.data?.message || e.message || "Erreur lors du chargement";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchGroup();
  }, [id]);

  // Ajouter un membre
  const handleAddMember = async () => {
    if (!newMember.name.trim() || !newMember.phone.trim()) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    if (group?.maxMembers && group.members.length >= group.maxMembers) {
      setError("Le groupe a atteint le nombre maximum de membres.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(""); // Nettoyer les erreurs précédentes
      console.log("Adding member:", newMember); // Debug
      
      await addTontineMember(id as string, newMember);
      console.log("Member added successfully"); // Debug
      
      setNewMember({ name: "", phone: "" });
      setShowAddMember(false);
      setSuccessMessage("Membre ajouté avec succès");
      setTimeout(() => setSuccessMessage(""), 3500);
      
      // Rafraîchir la liste
      const data = await getTontineDetail(id as string);
      setGroup(data as GroupData);
      setError("");
    } catch (e: any) {
      console.error("Error adding member:", e); // Debug
      const errorMsg = e.response?.data?.message || e.message || "Erreur ajout membre";
      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Supprimer un membre
  const handleRemoveMember = async (memberId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce membre ?")) {
      return;
    }

    try {
      console.log("Removing member:", memberId); // Debug
      await removeTontineMember(id as string, memberId);
      console.log("Member removed successfully"); // Debug
      
      // Rafraîchir la liste
      const data = await getTontineDetail(id as string);
      setGroup(data as GroupData);
      setError("");
    } catch (e: any) {
      console.error("Error removing member:", e); // Debug
      const errorMsg = e.response?.data?.message || e.message || "Erreur suppression membre";
      setError(errorMsg);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du groupe...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </button>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-700 font-medium">Groupe introuvable</p>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour au tableau de bord
        </button>
        <h1 className="text-3xl font-bold text-gray-900">{group.name}</h1>
        <p className="mt-2 text-gray-600">{group.description || "Aucune description"}</p>
      </div>

      {/* Messages d'erreur */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-xl p-3">
            <p className="text-green-700 text-sm">{successMessage}</p>
          </div>
        )}

      {/* Informations du groupe */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-2">
            <DollarSign className="w-5 h-5 text-green-600 mr-2" />
            <p className="text-gray-600 text-sm">Montant de cotisation</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{group.cotisationAmount} GNF</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-2">
            <Calendar className="w-5 h-5 text-blue-600 mr-2" />
            <p className="text-gray-600 text-sm">Fréquence</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {group.frequency === "weekly" ? "Hebdomadaire" : 
             group.frequency === "monthly" ? "Mensuelle" : 
             group.frequency === "daily" ? "Quotidienne" : group.frequency}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-2">
            <Users className="w-5 h-5 text-purple-600 mr-2" />
            <p className="text-gray-600 text-sm">Membres</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {group.members.length}{group.maxMembers ? `/${group.maxMembers}` : ""}
          </p>
        </div>
      </div>

      {/* Section Membres */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Membres du groupe</h2>
          <button
            onClick={() => setShowAddMember(!showAddMember)}
            className={`px-6 py-3 rounded-xl font-medium flex items-center transition-all ${
              showAddMember
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {showAddMember ? (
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
        {showAddMember && (
          <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 mb-6 border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-4">✨ Ajouter un nouveau membre</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                <input
                  type="text"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: Jean Dupont"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone *</label>
                <input
                  type="tel"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: +229 97 45 67 89"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleAddMember}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 transition-colors font-medium flex items-center justify-center hover:shadow-lg"
                >
                  <Check className="w-5 h-5 mr-2" />
                  {isSubmitting ? "Ajout en cours..." : "✓ Ajouter"}
                </button>
                <button
                  onClick={() => {
                    setShowAddMember(false);
                    setNewMember({ name: "", phone: "" });
                  }}
                  className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium flex items-center justify-center"
                >
                  <X className="w-5 h-5 mr-2" />
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Liste des membres */}
        {group.members.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Aucun membre dans ce groupe</p>
            <p className="text-gray-500 text-sm mt-1">Commencez par ajouter vos premiers membres</p>
          </div>
        ) : (
          <div className="space-y-3">
            {group.members.map((member, index) => (
              <div
                key={member._id}
                className="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center flex-1">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 text-green-700 font-semibold text-sm mr-4">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{member.name}</p>
                    <div className="flex items-center text-gray-600 text-sm mt-1">
                      <Phone className="w-4 h-4 mr-1" />
                      {member.phone}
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}