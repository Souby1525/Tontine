import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginUser, registerUser } from "../utils/api";
import { useNavigate } from "react-router-dom";
import Logo from "../assets/logo.jpg"; // Vérifie que le chemin est correct

interface LoginPageProps {
  onLogin: (userData: any) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    phone: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      if (isSignUp) {
        if (formData.password !== formData.confirmPassword) {
          setErrorMessage("Les mots de passe ne correspondent pas.");
          setLoading(false);
          return;
        }

        await registerUser({
          name: formData.firstName + (formData.lastName ? " " + formData.lastName : ""),
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
        });

        setSuccessMessage("Inscription validée ! Connectez-vous.");
        setIsSignUp(false);
        setFormData({
          email: "",
          password: "",
          confirmPassword: "",
          firstName: "",
          lastName: "",
          phone: "",
        });
      } else {
        const response = await loginUser({
          email: formData.email,
          password: formData.password,
        });

        const token = response.token ?? "";
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(response));
        onLogin(response);
        navigate("/dashboard");
      }
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || "Erreur lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
<div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-orange-50 flex items-center justify-center px-4">
  <div className="w-full max-w-md sm:max-w-lg lg:max-w-xl bg-white p-8 rounded-2xl shadow-xl">
    {/* Logo + titre */}
    <div className="text-center mb-8">
      <div className="flex justify-center mb-4">
        <img
          src={Logo}
          alt="Logo TontineManager"
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover shadow-lg"
        />
      </div>
      <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
        {isSignUp ? "Créer un compte" : "Connexion"}
      </h2>
      <p className="text-gray-600 text-sm sm:text-base">
        {isSignUp
          ? "Rejoignez la communauté TontineManager"
          : "Accédez à votre espace personnel"}
      </p>
    </div>

    {/* Messages d'erreur et succès */}
    {errorMessage && (
      <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm sm:text-base">
        {errorMessage}
      </div>
    )}
    {successMessage && (
      <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg mb-4 text-sm sm:text-base">
        {successMessage}
      </div>
    )}

    {/* Formulaire */}
    <form onSubmit={handleSubmit} className="space-y-6">
      {isSignUp && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            name="firstName"
            placeholder="Prénom"
            value={formData.firstName}
            onChange={handleChange}
            required
            className="px-4 py-3 border rounded-xl w-full"
          />
          <input
            type="text"
            name="lastName"
            placeholder="Nom"
            value={formData.lastName}
            onChange={handleChange}
            required
            className="px-4 py-3 border rounded-xl w-full"
          />
        </div>
      )}

      <input
        type="email"
        name="email"
        placeholder="Adresse email"
        value={formData.email}
        onChange={handleChange}
        required
        className="px-4 py-3 border rounded-xl w-full"
      />

      {isSignUp && (
        <input
          type="tel"
          name="phone"
          placeholder="Téléphone"
          value={formData.phone}
          onChange={handleChange}
          required
          className="px-4 py-3 border rounded-xl w-full"
        />
      )}

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          name="password"
          placeholder="Mot de passe"
          value={formData.password}
          onChange={handleChange}
          required
          className="px-4 py-3 border rounded-xl w-full pr-12"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
        >
          {showPassword ? <EyeOff /> : <Eye />}
        </button>
      </div>

      {isSignUp && (
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirmer mot de passe"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          className="px-4 py-3 border rounded-xl w-full"
        />
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 transition-all"
      >
        {loading ? "Chargement..." : isSignUp ? "Créer un compte" : "Se connecter"}
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => setIsSignUp(!isSignUp)}
          className="text-green-600 hover:underline text-sm sm:text-base"
        >
          {isSignUp
            ? "Déjà un compte ? Se connecter"
            : "Pas encore de compte ? S’inscrire"}
        </button>
      </div>
    </form>
  </div>
</div>
  );
};
export default LoginPage;
