import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';

interface FishPrice {
  id: number;
  species: string;
  size: string;
  price: number;
  region: string;
}

const Market: React.FC = () => {
  const [prices, setPrices] = useState<FishPrice[]>([]);

  useEffect(() => {
    API.get('/prices')
      .then((res) => {
        setPrices(res.data);
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

  return (
    <div>
      <Navbar />
      <div className="p-4">
        <h2 className="text-2xl font-bold">Fish Market Prices</h2>
        {prices.map((fish) => (
          <div key={fish.id}>
            {fish.species} - ₹{fish.price}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Market;
