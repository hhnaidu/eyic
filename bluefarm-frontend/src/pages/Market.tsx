import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from "../services/api";
import { useAuth } from '../context/AuthContext';

interface FishPrice {
  id: number;
  species: string;
  size: string;
  price: number;
  region: string;
}

const Market: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prices, setPrices] = useState<FishPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;
    API.get(`/prices?region=${encodeURIComponent(user.region)}`)
      .then((res) => {
        setPrices(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to load prices");
        setLoading(false);
      });
  }, [user]);

  if (loading) return <h2>Loading prices...</h2>;
  if (error) return <h2>{error}</h2>;

  return (
    <div style={{ padding: "20px" }}>
      <Navbar />
      <h2>Fish Market Prices{user ? ` (${user.region})` : ''}</h2>

      {prices.map((fish) => (
        <div
          key={fish.id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            margin: "10px 0",
            borderRadius: "8px",
          }}
        >
          <strong>{fish.species}</strong>
          <p>Size: {fish.size}</p>
          <p>Price: ₹{fish.price}</p>
          <p>Region: {fish.region}</p>
        </div>
      ))}
    </div>
  );
};

export default Market;
