import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function DashboardPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {

        const response = await axios.get('http://localhost:5001/api/dashboard', {
          withCredentials: true
        });

        // Jika berhasil, JWT valid 
        setUser(response.data.user);
      } catch (err) {
        // Jika gagal (error 401), JWT tidak valid atau tidak ada
        setError('Anda harus login untuk mengakses halaman ini.');
        // Redirect kembali ke login
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      // Panggil endpoint logout 
      await axios.post('http://localhost:5001/api/logout', {}, {
        withCredentials: true
      });
      // Redirect ke login
      navigate('/login');
    } catch (err) {
      setError('Gagal logout. Coba lagi.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <h2 className="text-xl">Memuat...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <h2 className="text-xl text-red-500">{error}</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-4xl p-6 mx-auto bg-white rounded-lg shadow">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none"
          >
            Logout
          </button>
        </div>
        <div className="mt-6">
          <h2 className="text-2xl">
            Selamat Datang, <span className="font-semibold">{user?.username}</span>!
          </h2>
          <p className="mt-2 text-gray-600">Email Anda: {user?.email}</p>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;